import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay/payment";
import { fulfilPaidPayment, liveFulfilDeps } from "@/lib/checkout/fulfil";

export const dynamic = "force-dynamic";

/**
 * Razorpay's server-to-server notification. It is the safety net: if the customer closed the page after paying,
 * the captured payment still produces the Shopify order here. The same checks as the browser path apply.
 */
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !keyId || !keySecret) {
    console.error("Razorpay webhook is not configured (RAZORPAY_WEBHOOK_SECRET and keys are required)");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const raw = await req.text();
  if (!verifyRazorpayWebhookSignature(raw, req.headers.get("x-razorpay-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string } } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (event.event !== "payment.captured") {
    return NextResponse.json({ received: true, handled: false });
  }

  const payment = event.payload?.payment?.entity;
  if (!payment?.id || !payment.order_id) {
    return NextResponse.json({ error: "Missing payment details" }, { status: 400 });
  }

  const result = await fulfilPaidPayment(
    { razorpayOrderId: payment.order_id, razorpayPaymentId: payment.id },
    liveFulfilDeps({ keyId, keySecret })
  );

  if (result.ok) return NextResponse.json({ received: true, handled: true, orderName: result.order.name });

  console.error(`Webhook fulfilment for payment ${payment.id} not completed: ${result.reason}`);
  // Retryable failures return 500 so Razorpay sends the event again. Checks that failed for good return 200 and are logged for review.
  return NextResponse.json({ received: true, handled: false, reason: result.reason }, { status: result.retryable ? 500 : 200 });
}
