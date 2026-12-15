import { shopifyStorage } from "./shopifyStorage";
import { invoiceTransaction } from "./database";
import { Invoice, InvoiceLineItem, CreditNote, Address } from "@/types/invoice";
import { JUZTMIRRORS_SELLER_INFO, DEFAULT_MIRROR_HSN, DEFAULT_ACRYLIC_HSN } from "./constants";
import {
  getInvoiceByShopifyOrderId,
  saveNewInvoice,
  getNextInvoiceNumber,
  attachCreditNoteToInvoice,
  getNextCreditNoteNumber,
  getInvoiceById,
} from "./invoiceRepository";
import { resolveStateCode, isInterStateSupply, computeLineTax } from "./taxCalculator";
import { generateInvoiceAccessToken } from "./security";
import { ShopifyAdminOrder } from "./shopifyAdmin";

export interface InvoiceGenerationResult {
  invoice: Invoice;
  isExisting: boolean;
}

/**
 * Generate or retrieve an authoritative customer invoice from a Shopify order payload.
 * Fully idempotent: calling multiple times for the same order returns the existing invoice.
 */
export async function generateInvoiceFromShopifyOrder(
  order: ShopifyAdminOrder
): Promise<InvoiceGenerationResult> {
  return invoiceTransaction(() => generateInvoice(order));
}

async function generateInvoice(order: ShopifyAdminOrder): Promise<InvoiceGenerationResult> {
  const shopifyOrderId = String(order.id);

  // 1. Idempotency check: Return existing invoice if already issued
  const existing = await getInvoiceByShopifyOrderId(shopifyOrderId);
  if (existing) {
    return { invoice: existing, isExisting: true };
  }

  // 2. Resolve destination address and GST applicability
  const shipAddr = order.shipping_address || order.billing_address;
  const stateCode = resolveStateCode(shipAddr?.province || shipAddr?.province_code);
  const interState = isInterStateSupply(stateCode);

  const shippingAddress: Address = {
    name: `${shipAddr?.first_name || ""} ${shipAddr?.last_name || ""}`.trim() || "Customer",
    company: shipAddr?.company || undefined,
    addressLine1: shipAddr?.address1 || "Address provided at checkout",
    addressLine2: shipAddr?.address2 || undefined,
    city: shipAddr?.city || "Bengaluru",
    state: shipAddr?.province || "Karnataka",
    stateCode,
    pincode: shipAddr?.zip || "560001",
    country: shipAddr?.country || "India",
    phone: shipAddr?.phone || order.phone || undefined,
  };

  const billAddr = order.billing_address || shipAddr;
  const billingAddress: Address = {
    name: `${billAddr?.first_name || ""} ${billAddr?.last_name || ""}`.trim() || shippingAddress.name,
    company: billAddr?.company || undefined,
    addressLine1: billAddr?.address1 || shippingAddress.addressLine1,
    addressLine2: billAddr?.address2 || shippingAddress.addressLine2,
    city: billAddr?.city || shippingAddress.city,
    state: billAddr?.province || shippingAddress.state,
    stateCode: resolveStateCode(billAddr?.province || billAddr?.province_code),
    pincode: billAddr?.zip || shippingAddress.pincode,
    country: billAddr?.country || shippingAddress.country,
    phone: billAddr?.phone || shippingAddress.phone,
  };

  // 3. Process line items and compute GST
  let grossSubtotal = 0;
  let totalDiscount = 0;
  let taxableTotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  const invoiceLineItems: InvoiceLineItem[] = (order.line_items || []).map((item, idx) => {
    const unitPrice = parseFloat(item.price) || 0;
    const qty = item.quantity || 1;
    const discount = parseFloat(item.total_discount) || 0;
    const gross = unitPrice * qty;

    grossSubtotal += gross;
    totalDiscount += discount;

    const isArt = (item.title || "").toLowerCase().includes("silhouette");
    const hsn = isArt ? DEFAULT_ACRYLIC_HSN : DEFAULT_MIRROR_HSN;

    const taxResult = computeLineTax(unitPrice, qty, discount, interState, 0.18);

    taxableTotal += taxResult.taxableAmount;
    if (interState) {
      igstTotal += taxResult.igst;
    } else {
      cgstTotal += taxResult.cgst;
      sgstTotal += taxResult.sgst;
    }

    return {
      id: `li_${idx + 1}`,
      shopifyLineItemId: String(item.id),
      title: item.title,
      variantTitle: item.variant_title || undefined,
      sku: item.sku || `JZM-${String(item.id).slice(-4)}`,
      hsn,
      quantity: qty,
      unitPrice,
      discount,
      taxableAmount: taxResult.taxableAmount,
      taxRate: taxResult.taxRate,
      cgst: taxResult.cgst,
      sgst: taxResult.sgst,
      igst: taxResult.igst,
      total: taxResult.lineTotal,
    };
  });

  const shippingCharges =
    parseFloat(order.total_shipping_price_set?.shop_money?.amount || "0") || 0;
  const grandTotal = parseFloat(order.total_price) || taxableTotal + cgstTotal + sgstTotal + igstTotal + shippingCharges;
  const amountPaid = order.financial_status === "paid" ? grandTotal : 0;
  const outstandingAmount = Math.max(0, grandTotal - amountPaid);

  // 4. Extract Razorpay & gateway transaction references
  let paymentMethod = "Online Payment";
  let transactionReference: string | undefined = undefined;

  if (order.transactions && order.transactions.length > 0) {
    const tx = order.transactions[0];
    paymentMethod = tx.gateway || "Razorpay (Shopify Payments)";
    transactionReference =
      tx.receipt?.razorpay_payment_id || tx.authorization || `pay_${tx.id}`;
  } else if (order.payment_gateway_names && order.payment_gateway_names.length > 0) {
    paymentMethod = order.payment_gateway_names[0];
  }

  // 5. Generate sequential invoice number and unique ID
  const invoiceNumber = shopifyStorage() ? "JM-" + order.order_number : await getNextInvoiceNumber();
  const invoiceId = shopifyStorage() ? "inv_jm_" + shopifyOrderId : `inv_jm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  // 6. Generate cryptographically signed, expiring access token (30 days validity)
  const { token, expiresAt } = generateInvoiceAccessToken(invoiceId, shopifyOrderId, 30);

  const customerName =
    `${order.customer?.first_name || ""} ${order.customer?.last_name || ""}`.trim() ||
    shippingAddress.name;

  const newInvoice: Invoice = {
    id: invoiceId,
    invoiceNumber,
    invoiceType: "TAX_INVOICE",
    shopifyOrderId,
    shopifyOrderNumber: order.name || `#${order.order_number}`,
    financialStatus: order.financial_status,
    fulfillmentStatus: (order.fulfillment_status as any) || "unfulfilled",
    issueDate: new Date().toISOString(),
    orderDate: order.created_at || new Date().toISOString(),
    seller: JUZTMIRRORS_SELLER_INFO,
    customer: {
      name: customerName,
      email: order.email || order.customer?.email || "customer@juztmirrors.in",
      phone: order.phone || order.customer?.phone || shippingAddress.phone,
    },
    billingAddress,
    shippingAddress,
    lineItems: invoiceLineItems,
    pricing: {
      subtotal: grossSubtotal,
      discountTotal: totalDiscount,
      shippingTotal: shippingCharges,
      taxableTotal,
      isInterState: interState,
      cgstTotal: interState ? 0 : cgstTotal,
      sgstTotal: interState ? 0 : sgstTotal,
      igstTotal: interState ? igstTotal : 0,
      taxTotal: interState ? igstTotal : cgstTotal + sgstTotal,
      grandTotal,
      amountPaid,
      outstandingAmount,
      currency: "INR",
    },
    payment: {
      gateway: paymentMethod,
      method: paymentMethod,
      transactionReference,
      paidAt: order.processed_at || order.created_at,
    },
    securityToken: token,
    tokenExpiresAt: expiresAt,
    notes: "Shipped with 100% Free Transit Guarantee in industrial 5-layer crating.",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // 7. Persist to repository
  await saveNewInvoice(newInvoice);

  // 8. Trigger customer email dispatch (stub / log)
  dispatchInvoiceEmail(newInvoice);

  return { invoice: newInvoice, isExisting: false };
}

/**
 * Issue an audited credit note for refunds, preserving the original invoice.
 */
export async function issueCreditNoteForRefund(
  invoiceId: string,
  refundAmount: number,
  reason: string,
  shopifyRefundId?: string
): Promise<CreditNote | null> {
  return invoiceTransaction(() => issueCredit(invoiceId, refundAmount, reason, shopifyRefundId));
}

async function issueCredit(invoiceId: string, refundAmount: number, reason: string, shopifyRefundId?: string) {
  if (!(refundAmount > 0)) throw new Error("Refund amount must be positive");
  const invoice = await getInvoiceById(invoiceId);
  if (!invoice) return null;

  // Idempotency: a repeated webhook for the same Shopify refund must not create a second credit note.
  const existing = invoice.creditNotes || [];
  if (shopifyRefundId) {
    const duplicate = existing.find((n) => n.shopifyRefundId === shopifyRefundId);
    if (duplicate) return duplicate;
  }

  // Credit notes can never add up to more than the invoice total.
  const alreadyCredited = existing.reduce((sum, n) => sum + n.refundAmount, 0);
  if (alreadyCredited + refundAmount > invoice.pricing.grandTotal + 0.005) {
    throw new Error("Refund exceeds the amount still refundable on this invoice");
  }

  const creditNoteNumber = shopifyStorage() ? "CN-" + (shopifyRefundId || Date.now()) : await getNextCreditNoteNumber();
  const creditNoteId = `cn_${Date.now()}`;

  // 18% GST reversal proportion: refundAmount * (0.18 / 1.18)
  const taxAdjustment = Math.round(refundAmount * (18 / 118) * 100) / 100;

  const creditNote: CreditNote = {
    id: creditNoteId,
    creditNoteNumber,
    issuedAt: new Date().toISOString(),
    originalInvoiceNumber: invoiceId,
    reason,
    refundAmount,
    taxAdjustment,
    shopifyRefundId,
  };

  const updated = await attachCreditNoteToInvoice(invoiceId, creditNote);
  if (!updated) return null;

  return creditNote;
}

/**
 * Never log bearer links or customer contact details.
 */
export function dispatchInvoiceEmail(invoice: Invoice): void {
  console.log("[Invoice] Generated " + invoice.invoiceNumber + ". Email delivery is not configured.");
}
