// Refunds a captured Razorpay payment in full (server-side only). Used only when the payment was taken but the
// order cannot be created, so the customer is never left charged without an order.

import type { RazorpayCredentials, RazorpayPaymentEntity } from "./api";

export interface RefundOutcome {
  refunded: boolean;
  refundId?: string;
  message: string;
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

/** Refunds the full amount of a captured payment. Skips the refund if the payment is already fully refunded. */
export async function refundPaymentInFull(
  payment: Pick<RazorpayPaymentEntity, "id" | "amount" | "status"> & { amount_refunded?: number },
  reason: string,
  credentials: RazorpayCredentials,
  fetchImpl: FetchLike = fetch
): Promise<RefundOutcome> {
  if (payment.status !== "captured") return { refunded: false, message: "The payment was not captured, so nothing was charged." };
  const alreadyRefunded = payment.amount_refunded ?? 0;
  if (alreadyRefunded >= payment.amount) return { refunded: true, message: "The payment was already refunded." };

  const auth = Buffer.from(`${credentials.keyId}:${credentials.keySecret}`).toString("base64");
  const request = () => fetchImpl(`https://api.razorpay.com/v1/payments/${encodeURIComponent(payment.id)}/refund`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json",
      "X-Refund-Idempotency": `jm-full-${payment.id}-${payment.amount - alreadyRefunded}` },
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({
      amount: payment.amount - alreadyRefunded,
      speed: "normal",
      notes: { reason: reason.slice(0, 200) },
    }),
    cache: "no-store",
  });
  // Reuse the exact amount, key and body if the first acknowledgement is lost.
  const first = await request().catch(() => null);
  const res = !first || first.status >= 500 ? await request() : first;
  const body = (await res.json().catch(() => ({}))) as { id?: string; error?: { description?: string } };
  if (!res.ok || !body.id) {
    return { refunded: false, message: body.error?.description ?? `Refund request failed (${res.status})` };
  }
  return { refunded: true, refundId: body.id, message: "Refund created." };
}

/**
 * Refunds part of a captured payment (server-side only). Used for pre-order cancellations, where the cancellation fee
 * is kept. The refund ID is returned so it can be recorded on the Shopify order.
 */
export async function refundPaymentAmount(
  paymentId: string,
  amountPaise: number,
  reason: string,
  credentials: RazorpayCredentials,
  fetchImpl: FetchLike = fetch
): Promise<{ refundId: string }> {
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) throw new Error("Refund amount must be a positive whole number of paise");
  const auth = Buffer.from(`${credentials.keyId}:${credentials.keySecret}`).toString("base64");
  const res = await fetchImpl(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amountPaise, speed: "normal", notes: { reason: reason.slice(0, 200) } }),
    cache: "no-store",
  });
  const body = (await res.json().catch(() => ({}))) as { id?: string; error?: { description?: string } };
  if (!res.ok || !body.id) {
    throw new Error(`Refund failed for ${paymentId}: ${body.error?.description ?? `status ${res.status}`}`);
  }
  return { refundId: body.id };
}
