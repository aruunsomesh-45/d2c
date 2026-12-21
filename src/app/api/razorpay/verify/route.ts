import { NextResponse } from "next/server";
import { verifyPaymentSignature } from "@/lib/razorpay/payment";
import { fulfilPaidPayment, liveFulfilDeps } from "@/lib/checkout/fulfil";

export const dynamic = "force-dynamic";

/**
 * Called by the browser after Razorpay's modal reports success. The browser's word is not enough:
 *  1. The payment signature is checked (HMAC with the key secret).
 *  2. Razorpay is asked directly about the order and payment (amount, status, currency).
 *  3. The Shopify cart total must match, and only then is the Shopify order created.
 * Success is returned only when the Shopify order exists.
 */
export async function POST(req: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    console.error("Razorpay keys are not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)");
    return NextResponse.json({ error: "Payments are not available right now. Please try again shortly." }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ verified: false, error: "Invalid request" }, { status: 400 });
  }

  const orderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id : "";
  const paymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
  const signature = typeof body.razorpay_signature === "string" ? body.razorpay_signature : "";

  if (!verifyPaymentSignature(orderId, paymentId, signature, keySecret)) {
    return NextResponse.json({ verified: false, error: "We could not verify this payment." }, { status: 400 });
  }

  const result = await fulfilPaidPayment(
    { razorpayOrderId: orderId, razorpayPaymentId: paymentId },
    liveFulfilDeps({ keyId, keySecret })
  );

  if (result.ok) {
    return NextResponse.json({ verified: true, paymentId, orderId, orderName: result.order.name });
  }

  // The payment is real but the order is not recorded yet. Say so plainly; the webhook retries the same order.
  console.error(`Fulfilment not completed for payment ${paymentId}: ${result.reason}`);
  if (!result.retryable && result.refunded) {
    return NextResponse.json({ verified: false, paymentId, refunded: true, error: result.message }, { status: 409 });
  }
  const status = result.retryable ? 503 : 409;
  return NextResponse.json(
    {
      verified: false,
      paymentId,
      error: result.retryable
        ? "Your payment is being checked. Do not pay again. Keep your payment reference and contact support if confirmation is delayed."
        : result.message.includes("refund") ? result.message : "We need to check this payment manually. Please contact us with your payment reference.",
    },
    { status }
  );
}
