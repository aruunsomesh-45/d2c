import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Converts a Shopify money string (for example "1299.00") into integer paise.
 * Razorpay takes amounts in the smallest currency unit, so rounding must never be lossy.
 */
export function toPaise(amount: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(amount.trim())) {
    throw new Error(`Invalid money amount: ${amount}`);
  }
  const [whole, fraction = ""] = amount.trim().split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

/**
 * Checks Razorpay's payment signature: HMAC-SHA256 over "order_id|payment_id" with the key secret.
 * Compared in constant time. Returns false for any malformed input instead of throwing.
 */
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret: string
): boolean {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const expected = createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Razorpay webhook signature: HMAC-SHA256 of the raw request body with the webhook secret, hex-encoded,
 * sent in the X-Razorpay-Signature header. Compared in constant time. No secret means nothing is accepted.
 */
export function verifyRazorpayWebhookSignature(rawBody: string, signature: string | null, webhookSecret: string | undefined): boolean {
  if (!signature || !webhookSecret) return false;
  const expected = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
