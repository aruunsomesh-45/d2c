/**
 * Typed Data Architecture for JuztMirrors Customer Invoices
 * In compliance with Indian GST laws, E-Commerce rules, and Shopify Headless architecture.
 */

export type InvoiceFinancialStatus =
  | "paid"
  | "pending"
  | "authorized"
  | "partially_refunded"
  | "refunded"
  | "voided";

export type InvoiceFulfillmentStatus =
  | "unfulfilled"
  | "in_production"
  | "fulfilled"
  | "partially_fulfilled";

export interface Address {
  name: string;
  company?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  stateCode: string; // e.g., "29" for Karnataka, "27" for Maharashtra
  pincode: string;
  country: string;
  phone?: string;
}

export interface SellerInfo {
  registeredName: string;
  brandName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  stateCode: string;
  pincode: string;
  country: string;
  gstin: string;
  cin?: string;
  pan?: string;
  email: string;
  phone: string;
  placeOfSupply: string;
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone?: string;
  gstin?: string; // Optional B2B customer GSTIN
}

export interface InvoiceLineItem {
  id: string;
  shopifyLineItemId: string;
  title: string;
  variantTitle?: string;
  sku: string;
  hsn: string; // Harmonized System Nomenclature (e.g. 70099200 for mirrors)
  quantity: number;
  unitPrice: number; // Pre-discount unit price in INR
  discount: number; // Promotional or coupon discount attributed to this item
  taxableAmount: number; // (unitPrice * quantity) - discount
  taxRate: number; // e.g. 0.18 for 18% GST
  cgst?: number; // Central GST (9% for intra-state Karnataka)
  sgst?: number; // State GST (9% for intra-state Karnataka)
  igst?: number; // Integrated GST (18% for inter-state Pan-India)
  total: number; // Taxable amount + applicable taxes
  imageUrl?: string;
}

export interface InvoicePricing {
  subtotal: number; // Gross items total before discount
  discountTotal: number; // Total promotional deductions
  shippingTotal: number; // Shipping fee (₹0 if >= ₹1,999)
  taxableTotal: number; // Net taxable amount
  isInterState: boolean; // True if customer is outside Karnataka
  cgstTotal?: number; // Intra-state Central GST
  sgstTotal?: number; // Intra-state State GST
  igstTotal?: number; // Inter-state Integrated GST
  taxTotal: number; // Total GST collected
  grandTotal: number; // Final payable amount in INR
  amountPaid: number; // Total amount captured
  outstandingAmount: number; // Balance due (0.00 for paid orders)
  currency: "INR" | string;
}

export interface PaymentDetails {
  gateway: string; // e.g. "Razorpay (Shopify Payments)"
  method: string; // e.g. "UPI (Google Pay)", "Credit Card", "NetBanking"
  transactionReference?: string; // e.g. "pay_P1rZ8x0aBCdEfG"
  paidAt?: string; // ISO date string
}

export interface CreditNote {
  id: string;
  creditNoteNumber: string; // e.g. "CN-2026-0001"
  issuedAt: string;
  originalInvoiceNumber: string;
  reason: string;
  refundAmount: number;
  taxAdjustment: number;
  shopifyRefundId?: string;
  pdfUrl?: string;
}

export interface Invoice {
  id: string; // Internal UUID
  invoiceNumber: string; // Sequential identifier e.g. "JM-2026-001048"
  invoiceType: "TAX_INVOICE" | "BILL_OF_SUPPLY";
  shopifyOrderId: string;
  shopifyOrderNumber: string; // e.g. "#1048"
  checkoutToken?: string;
  financialStatus: InvoiceFinancialStatus;
  fulfillmentStatus: InvoiceFulfillmentStatus;
  issueDate: string; // ISO timestamp
  orderDate: string; // ISO timestamp
  seller: SellerInfo;
  customer: CustomerInfo;
  billingAddress: Address;
  shippingAddress: Address;
  lineItems: InvoiceLineItem[];
  pricing: InvoicePricing;
  payment: PaymentDetails;
  creditNotes?: CreditNote[];
  securityToken: string; // Scoped HMAC access token
  tokenExpiresAt: string; // ISO timestamp (e.g. 30 days validity)
  pdfStorageRef?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  timestamp: string;
  action: "INVOICE_GENERATED" | "INVOICE_VIEWED" | "CREDIT_NOTE_ISSUED" | "EMAIL_DISPATCHED";
  invoiceId: string;
  invoiceNumber: string;
  details: string;
  performedBy: string;
}
