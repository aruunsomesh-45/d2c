import { fetchRazorpayOrder, fetchRazorpayPayment, type RazorpayCredentials, type RazorpayOrderEntity, type RazorpayPaymentEntity } from "@/lib/razorpay/api";
import { fetchCartForOrder, type CartForOrder } from "@/lib/shopify/cart";

import { createPaidShopifyOrder, type CreatedOrder, type PaidOrderInput } from "@/lib/shopify/orders";
import { refundPaymentInFull } from "@/lib/razorpay/refunds";
import { claimDiscountCode, releaseDiscountCode } from "./discountLedger";
import { depositPaise, hasPreorder } from "./preorder";
import { isPublicCode } from "./publicOffers";
import { decodeCheckoutNotes } from "./notes";
import { shippingFromRazorpayOrder } from "./razorpayCustomer";
import { matchingOrders, readLedger } from "./paymentLedger";

/**
 * The delivery charge Razorpay added to the order: the shipping fee, plus the COD fee for cash-on-delivery payments.
 * Only whole, positive paise amounts count. Anything missing or odd is treated as zero.
 */
export function deliveryChargePaise(
  order: { shipping_fee?: unknown; cod_fee?: unknown },
  method?: string
): number {
  const whole = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v > 0 ? v : 0);
  return whole(order.shipping_fee) + (method === "cod" ? whole(order.cod_fee) : 0);
}

export type FulfilFailure =
  | "gateway_error"
  | "order_notes_invalid"
  | "shipping_missing"
  | "payment_not_for_order"
  | "payment_not_captured"
  | "amount_mismatch"
  | "cart_missing"
  | "discount_already_used"
  | "shopify_error";

export type FulfilResult =
  | { ok: true; order: CreatedOrder; alreadyCreated: boolean }
  | { ok: false; reason: FulfilFailure; retryable: boolean; message: string; refunded?: boolean };

export interface FulfilDeps {
  ledger?: { read: typeof readLedger; find: typeof matchingOrders };
  fetchOrder(orderId: string): Promise<RazorpayOrderEntity>;
  fetchPayment(paymentId: string): Promise<RazorpayPaymentEntity>;
  fetchCart(cartId: string): Promise<CartForOrder | null>;
  createOrder(input: PaidOrderInput): Promise<CreatedOrder>;
  /** Refunds a captured payment in full. Optional: when absent, no automatic refund is attempted. */
  refund?(paymentId: string, reason: string): Promise<{ refunded: boolean; message: string }>;
  /** Claims a one-time discount code for this payment. Optional: without it, codes are not enforced. */
  claimDiscount?(code: string, paymentId: string): Promise<{ ok: boolean; reason?: "already_used" | "error"; message: string }>;
  /** True for public offers (reusable). Public offers are not claimed. Optional: without it, every code is claimed. */
  isPublic?(code: string): Promise<boolean>;
  /** Frees a discount claimed by this payment, when the order could not be created for good. */
  releaseDiscount?(code: string, paymentId: string): Promise<boolean>;
}

const fail = (reason: FulfilFailure, retryable: boolean, message: string): FulfilResult => ({ ok: false, reason, retryable, message });

/**
 * Turns a Razorpay payment into a Shopify order, but only after every check passes:
 *  1. The Razorpay order carries valid delivery details and a Shopify cart ID (written by us at creation).
 *  2. The payment belongs to that order and is captured in INR.
 *  3. The payment amount equals the order amount, and the Shopify cart total equals it too.
 * If any check fails, no order is created. Amount mismatches are not retryable: they need a person to look.
 */
async function fulfilCore(
  input: { razorpayOrderId: string; razorpayPaymentId: string },
  deps: FulfilDeps
): Promise<FulfilResult> {
  // Reads from Razorpay and Shopify can fail for reasons outside our control. Those are retryable, not server crashes.
  let order: RazorpayOrderEntity;
  let payment: RazorpayPaymentEntity;
  try {
    order = await deps.fetchOrder(input.razorpayOrderId);
    payment = await deps.fetchPayment(input.razorpayPaymentId);
  } catch (error) {
    return fail("gateway_error", true, error instanceof Error ? error.message : "Could not reach Razorpay");
  }

  if (payment.order_id !== input.razorpayOrderId) {
    return fail("payment_not_for_order", false, "This payment does not belong to this order.");
  }
  if (payment.status !== "captured" || payment.amount_refunded || payment.refund_status) {
    return fail("payment_not_captured", true, "Payment requires confirmation.");
  }
  const notes = decodeCheckoutNotes(order.notes);
  if (!notes) return fail("order_notes_invalid", false, "This order is missing its Shopify cart reference.");
  const shipping = shippingFromRazorpayOrder(order);
  if (!shipping) return fail("shipping_missing", false, "The delivery address for this order is missing or invalid.");

  if (payment.currency !== "INR" || order.currency !== "INR") {
    return fail("amount_mismatch", false, "Unexpected currency.");
  }
  if (payment.amount !== order.amount) {
    return fail("amount_mismatch", false, "The paid amount does not match the order.");
  }

  let cart: CartForOrder | null;
  try {
    cart = await deps.fetchCart(notes.cartId);
  } catch (error) {
    return fail("gateway_error", true, error instanceof Error ? error.message : "Could not reach Shopify");
  }
  if (!cart || cart.lines.length === 0) {
    return fail("cart_missing", false, "The cart for this order is no longer available.");
  }
  // Razorpay adds any delivery fee (and, for COD, the COD fee) to the order amount. Those fees come from the Razorpay
  // order itself, so the expected total is the cart plus exactly those fees. Anything else is still a mismatch.
  const deliveryPaise = deliveryChargePaise(order, payment.method);
  // Pre-orders are charged a deposit (40% of each pre-order item) now; everything else is charged in full.
  const preorder = hasPreorder(cart.lines);
  const expectedBase = preorder ? depositPaise(cart.lines) : cart.totalPaise;
  if (cart.currency !== "INR" || expectedBase + deliveryPaise !== order.amount) {
    return fail("amount_mismatch", false, "The cart total does not match the paid amount.");
  }

  // A discount code is claimed for this payment before the order is created, so two payments cannot both use it.
  const discountCode = notes.discountCode;
  const discountPaise = discountCode ? Math.max(0, (cart.subtotalPaise ?? cart.totalPaise) - cart.totalPaise) : 0;
  // Public offers are reusable (Shopify limits them per customer), so they are not claimed. Other codes are one-time.
  let reusable = false;
  try {
    if (discountCode && deps.isPublic) reusable = await deps.isPublic(discountCode);
  } catch {
    return fail("gateway_error", true, "Discount verification unavailable");
  }
  if (discountCode && !reusable && deps.claimDiscount) {
    let claim: Awaited<ReturnType<NonNullable<FulfilDeps["claimDiscount"]>>>;
    try {
      claim = await deps.claimDiscount(discountCode, input.razorpayPaymentId);
    } catch (error) {
      return fail("gateway_error", true, error instanceof Error ? error.message : "Could not record the discount");
    }
    if (!claim.ok) {
      if (claim.reason === "already_used") return fail("discount_already_used", false, "This discount code has already been used.");
      return fail("gateway_error", true, claim.message);
    }
  }

  try {
    const created = await deps.createOrder({
      razorpayPaymentId: input.razorpayPaymentId,
      razorpayOrderId: input.razorpayOrderId,
      email: shipping.email,
      discount: discountCode && discountPaise > 0 ? { code: discountCode, amountPaise: discountPaise } : undefined,
      shipping: {
        name: shipping.name,
        phone: shipping.phone,
        address1: shipping.address1,
        address2: shipping.address2,
        city: shipping.city,
        state: shipping.state,
        pincode: shipping.pincode,
      },
      lines: cart.lines.map((l) => ({
        variantId: l.variantId,
        unitPaise: l.unitPaise,
        quantity: l.quantity,
        ...(l.attributes?.length
          ? { properties: l.attributes.map((a) => ({ name: a.key, value: a.value })) }
          : {}),
      })),
      deliveryPaise,
      preorder,
      amountPaise: order.amount,
      currency: "INR",
    });
    return { ok: true, order: created, alreadyCreated: false };
  } catch (error) {
    // A timeout can mean Shopify committed the order. Preserve the live payment's claim.
    if (!deps.ledger && discountCode && !reusable && deps.releaseDiscount) {
      await deps.releaseDiscount(discountCode, input.razorpayPaymentId).catch(() => false);
    }
    return fail("shopify_error", true, error instanceof Error ? error.message : "Shopify order failed");
  }
}

/** The real dependencies: Razorpay and Shopify, both called from the server. */
export function liveFulfilDeps(creds: RazorpayCredentials): FulfilDeps {
  return {
    ledger: { read: readLedger, find: matchingOrders },
    fetchOrder: (id) => fetchRazorpayOrder(id, creds),
    fetchPayment: (id) => fetchRazorpayPayment(id, creds),
    fetchCart: (id) => fetchCartForOrder(id),
    createOrder: (input) => createPaidShopifyOrder(input),
    refund: async (paymentId, reason) => {
      const payment = await fetchRazorpayPayment(paymentId, creds);
      if (payment.id !== paymentId || payment.status !== "captured" || payment.amount_refunded ||
          payment.refund_status || (await matchingOrders(paymentId)).length) {
        return {refunded:false,message:"Refund requires review"};
      }
      return refundPaymentInFull(payment, reason, creds);
    },
    claimDiscount: async (code, paymentId) => {
      const r = await claimDiscountCode(code, paymentId);
      return r.ok ? { ok: true, message: "claimed" } : { ok: false, reason: r.reason, message: r.message };
    },
    releaseDiscount: (code, paymentId) => releaseDiscountCode(code, paymentId),
    isPublic: (code) => isPublicCode(code),
  };
}

/** Reasons where the order cannot be created and the money should go back to the customer. */
const REFUND_REASONS: FulfilFailure[] = ["order_notes_invalid", "shipping_missing", "amount_mismatch", "cart_missing", "discount_already_used"];

/** Both live callbacks require durable ownership before any money or order mutation. */
export async function fulfilPaidPayment(
  input: { razorpayOrderId: string; razorpayPaymentId: string },
  deps: FulfilDeps
): Promise<FulfilResult> {
  if (deps.ledger) {
    try {
      return await guardedPayment(input, deps, deps.ledger);
    } catch {
      console.error("Checkout reconciliation required", input.razorpayPaymentId);
      return fail("gateway_error", true, "Payment confirmation pending. Do not pay again.");
    }
  }
  if (process.env.NODE_ENV === "production") return fail("gateway_error",true,"Payment storage unavailable.");
  return settle(input, deps);
}

async function guardedPayment(
  input: {razorpayOrderId:string; razorpayPaymentId:string},
  deps: FulfilDeps,
  ledger: NonNullable<FulfilDeps["ledger"]>
): Promise<FulfilResult> {
  const {razorpayOrderId:orderId, razorpayPaymentId:paymentId} = input;
  const [payment, entry] = await Promise.all([deps.fetchPayment(paymentId), ledger.read(paymentId,orderId)]);
  const {record,snapshot,save} = entry;
  const pending = () => fail("shopify_error",true,"Payment pending reconciliation. Do not pay again.");
  const review = async (reason:string) => {
    console.error("Checkout review required",paymentId,reason);
    if (!record) await save({orderId,state:"review",reason,at:Date.now()},null);
    return fail("shopify_error",false,"Please contact support with your payment reference.");
  };
  if (payment.id !== paymentId || payment.order_id !== orderId || (record && record.orderId !== orderId))
    return fail("payment_not_for_order",false,"Payment reference mismatch.");
  if (record?.state === "refunded")
    return {ok:false,reason:"shopify_error",retryable:false,message:"Refund already requested.",refunded:true};
  if (payment.status === "refunded" || payment.amount_refunded || payment.refund_status)
    return review("refund_in_progress");
  if (payment.status !== "captured") return fail("payment_not_captured",true,"Awaiting capture.");
  if (record?.state === "complete" && record.order)
    return {ok:true,order:record.order,alreadyCreated:true};
  if (record?.state === "review" || record?.state === "refunding") return review(record.state);
  const matches = await ledger.find(paymentId);
  if (matches.length > 1) return review("duplicate_orders");
  if (matches.length === 1) {
    await save({orderId,state:"complete",order:matches[0],at:Date.now()},entry.digest);
    return {ok:true,order:matches[0],alreadyCreated:true};
  }
  if (record) return pending();
  const order = await deps.fetchOrder(orderId);
  const notes = decodeCheckoutNotes(order.notes);
  if (order.id !== orderId || !notes || payment.currency !== "INR" || order.currency !== "INR" ||
      !Number.isSafeInteger(payment.amount) || payment.amount <= 0 || payment.amount !== order.amount ||
      payment.method === "cod" || order.amount_paid !== payment.amount ||
      [order.shipping_fee,order.cod_fee].some(f=>f!==undefined && f!==null && (!Number.isSafeInteger(f)||f<0)))
    return review("payment_mismatch");
  if (order.notes.snapshot === "v1" && !snapshot) return pending();
  // An old payment without a saved cart must never buy the current cart on replay.
  if (!snapshot) return review("legacy_missing_snapshot");
  if (snapshot.code !== notes.discountCode ||
      snapshot.amount + deliveryChargePaise(order,payment.method) !== payment.amount)
    return review("snapshot_mismatch");
  const intent = snapshot.intent;
  let submitted = false;
  const result = await fulfilCore(input,{
    ...deps, fetchPayment: async()=>payment, fetchOrder:async()=>order,
    fetchCart: async()=>snapshot.cart,
    createOrder: async data => {
      submitted = true;
      let digest: string;
      try {
        digest = await save({orderId,state:"submitted",at:Date.now()},null,intent);
      } catch (error) {
        const current = await ledger.read(paymentId,orderId);
        if (current.record?.state === "complete" && current.record.order) return current.record.order;
        if (!current.record) console.error("Checkout intent collision or claim failure",paymentId);
        throw error;
      }
      const created = await deps.createOrder(data);
      await save({orderId,state:"complete",order:created,at:Date.now()},digest);
      return created;
    },
  });
  if (result.ok || submitted || result.retryable) return result;
  // Missing shipping can be a delayed Magic Checkout update. Never refund from stale cart data.
  if (result.reason === "shipping_missing") return pending();
  if (result.reason !== "discount_already_used" || !deps.refund) return review(result.reason);
  const digest = await save({orderId,state:"refunding",at:Date.now()},null,intent);
  const refund = await deps.refund(paymentId,"Discount already redeemed");
  await save({orderId,state:refund.refunded?"refunded":"review",at:Date.now()},digest);
  return {...result,refunded:refund.refunded,message:refund.refunded?"Payment refunded.":"Refund requires review."};
}

async function settle(input: {razorpayOrderId:string;razorpayPaymentId:string},deps:FulfilDeps): Promise<FulfilResult> {
  const result = await fulfilCore(input, deps);
  if (result.ok || result.retryable || !REFUND_REASONS.includes(result.reason) || !deps.refund) return result;

  try {
    const outcome = await deps.refund(input.razorpayPaymentId, `Order could not be created: ${result.reason}`);
    if (outcome.refunded) {
      return { ...result, refunded: true, message: "Your payment could not be completed, so it has been refunded in full. Refunds usually take 5 to 7 working days." };
    }
    return { ...result, refunded: false, message: `${result.message} The refund could not be created automatically (${outcome.message}). Our team will refund you manually.` };
  } catch (error) {
    console.error("Automatic refund failed:", error instanceof Error ? error.message : error);
    return { ...result, refunded: false, message: `${result.message} Our team will refund you manually.` };
  }
}
