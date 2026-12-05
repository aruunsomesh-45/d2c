import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay/payment";
import { fulfilPaidPayment, liveFulfilDeps } from "@/lib/checkout/fulfil";
import { balancePaymentFromEvent, BALANCE_NOTE_KIND } from "@/lib/preorder/razorpayLinks";
import { recordBalancePayment } from "@/lib/preorder/recordBalance";
import { fetchRazorpayOrder } from "@/lib/razorpay/api";
import { decodeCheckoutNotes } from "@/lib/checkout/notes";

export const dynamic = "force-dynamic";

/**
 * Razorpay's server-to-server notification. It is the safety net: if the customer closed the page after paying,
 * the captured payment still produces the Shopify order here. The same checks as the browser path apply.
 * Pre-order balance payments (Payment Links) are recorded on the existing Shopify order instead.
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

  let event: {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string; notes?: Record<string, string> } } };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // A pre-order balance paid through a Payment Link: record it on the Shopify order.
  const balance = balancePaymentFromEvent(event);
  if (balance) {
    try {
      const result = await recordBalancePayment(balance);
      if (result.status === "amount_mismatch") {
        // Not recorded: the amount does not match what the order still owes. A person must check it.
        console.error(`Balance payment ${balance.paymentId} is ${result.receivedPaise} paise, order owes ${result.expectedPaise}. Not recorded.`);
        return NextResponse.json({ received: true, handled: false, reason: "balance_amount_mismatch" });
      }
      return NextResponse.json({ received: true, handled: true, action: result.status });
    } catch (error) {
      console.error(`Balance payment ${balance.paymentId} not recorded:`, error instanceof Error ? error.message : error);
      return NextResponse.json({ error: "Balance not recorded, retry" }, { status: 500 });
    }
  }

  if (event.event !== "payment.captured") {
    return NextResponse.json({ received: true, handled: false });
  }

  const payment = event.payload?.payment?.entity;
  if (!payment?.id || !payment.order_id) {
    return NextResponse.json({ error: "Missing payment details" }, { status: 400 });
  }
  // Only payments taken at our checkout create orders. Anything else (for example a Payment Link balance) is not ours
  // to fulfil, and must never reach the automatic refund path below.
  if (payment.notes?.kind === BALANCE_NOTE_KIND) {
    return NextResponse.json({ received: true, handled: false, reason: "preorder_balance_handled_by_payment_link" });
  }
  let linkedOrder;
  try {
    linkedOrder = await fetchRazorpayOrder(payment.order_id, { keyId, keySecret });
  } catch {
    return NextResponse.json({ error: "Could not read the payment's order, retry" }, { status: 500 });
  }
  if (linkedOrder.notes?.kind === BALANCE_NOTE_KIND) {
    return NextResponse.json({ received: true, handled: false, reason: "preorder_balance_handled_by_payment_link" });
  }
  if (!decodeCheckoutNotes(linkedOrder.notes)) {
    console.warn(`Payment ${payment.id} is not a checkout order (no cart reference). Not fulfilled and not refunded.`);
    return NextResponse.json({ received: true, handled: false, reason: "not_a_checkout_order" });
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
