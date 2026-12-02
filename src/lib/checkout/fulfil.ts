import { fetchRazorpayOrder, fetchRazorpayPayment, type RazorpayCredentials, type RazorpayOrderEntity, type RazorpayPaymentEntity } from "@/lib/razorpay/api";
import { fetchCartForOrder, type CartForOrder } from "@/lib/shopify/cart";

import { createPaidShopifyOrder, type CreatedOrder, type PaidOrderInput } from "@/lib/shopify/orders";
import { decodeCheckoutNotes } from "./notes";
import { shippingFromRazorpayOrder } from "./razorpayCustomer";

export type FulfilFailure =
  | "gateway_error"
  | "order_notes_invalid"
  | "shipping_missing"
  | "payment_not_for_order"
  | "payment_not_captured"
  | "amount_mismatch"
  | "cart_missing"
  | "shopify_error";

export type FulfilResult =
  | { ok: true; order: CreatedOrder; alreadyCreated: boolean }
  | { ok: false; reason: FulfilFailure; retryable: boolean; message: string };

export interface FulfilDeps {
  fetchOrder(orderId: string): Promise<RazorpayOrderEntity>;
  fetchPayment(paymentId: string): Promise<RazorpayPaymentEntity>;
  fetchCart(cartId: string): Promise<CartForOrder | null>;
  createOrder(input: PaidOrderInput): Promise<CreatedOrder>;
}

const fail = (reason: FulfilFailure, retryable: boolean, message: string): FulfilResult => ({ ok: false, reason, retryable, message });

/**
 * Turns a Razorpay payment into a Shopify order, but only after every check passes:
 *  1. The Razorpay order carries valid delivery details and a Shopify cart ID (written by us at creation).
 *  2. The payment belongs to that order and is captured in INR.
 *  3. The payment amount equals the order amount, and the Shopify cart total equals it too.
 * If any check fails, no order is created. Amount mismatches are not retryable: they need a person to look.
 */
export async function fulfilPaidPayment(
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

  const notes = decodeCheckoutNotes(order.notes);
  if (!notes) return fail("order_notes_invalid", false, "This order is missing its Shopify cart reference.");
  const shipping = shippingFromRazorpayOrder(order);
  if (!shipping) return fail("shipping_missing", false, "The delivery address for this order is missing or invalid.");

  if (payment.order_id !== input.razorpayOrderId) {
    return fail("payment_not_for_order", false, "This payment does not belong to this order.");
  }
  if (payment.status !== "captured") {
    return fail("payment_not_captured", true, "The payment is not captured yet.");
  }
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
  if (cart.currency !== "INR" || cart.totalPaise !== order.amount) {
    return fail("amount_mismatch", false, "The cart total does not match the paid amount.");
  }

  try {
    const created = await deps.createOrder({
      razorpayPaymentId: input.razorpayPaymentId,
      razorpayOrderId: input.razorpayOrderId,
      email: shipping.email,
      shipping: {
        name: shipping.name,
        phone: shipping.phone,
        address1: shipping.address1,
        address2: shipping.address2,
        city: shipping.city,
        state: shipping.state,
        pincode: shipping.pincode,
      },
      lines: cart.lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
      amountPaise: order.amount,
      currency: "INR",
    });
    return { ok: true, order: created, alreadyCreated: false };
  } catch (error) {
    return fail("shopify_error", true, error instanceof Error ? error.message : "Shopify order failed");
  }
}

/** The real dependencies: Razorpay and Shopify, both called from the server. */
export function liveFulfilDeps(creds: RazorpayCredentials): FulfilDeps {
  return {
    fetchOrder: (id) => fetchRazorpayOrder(id, creds),
    fetchPayment: (id) => fetchRazorpayPayment(id, creds),
    fetchCart: (id) => fetchCartForOrder(id),
    createOrder: (input) => createPaidShopifyOrder(input),
  };
}
