import { NextResponse } from "next/server";
import { isPreorderAdminRequest } from "@/lib/preorder/adminAuth";
import {
  BALANCE_DUE_TAG,
  CANCELLED_TAG,
  PREORDER_TAG,
  cancelShopifyOrder,
  fetchPreorderOrder,
  recordRazorpayRefund,
  setOrderTags,
  toOrderGid,
} from "@/lib/preorder/shopifyPreorder";
import {
  allocateRefunds,
  cancellationPlan,
  depositPaidPaise,
  hasRefunds,
  netPaidPaise,
  refundablePayments,
} from "@/lib/preorder/money";
import { refundPaymentAmount } from "@/lib/razorpay/refunds";

export const dynamic = "force-dynamic";

const rupees = (paise: number) => (paise / 100).toFixed(2);

/**
 * Cancels a pre-order. The cancellation fee (10% of the deposit) is kept and the rest of what was paid is refunded
 * through Razorpay. Each refund is recorded on the Shopify order, then the order is cancelled.
 * If a refund fails part-way, the route stops and reports which refunds were made, so nothing is refunded twice.
 */
export async function POST(req: Request) {
  if (!isPreorderAdminRequest(req)) return NextResponse.json({ error: "Not allowed" }, { status: 401 });

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return NextResponse.json({ error: "Payments are not configured" }, { status: 503 });

  let body: { orderId?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const gid = toOrderGid(body.orderId);
  if (!gid) return NextResponse.json({ error: "orderId must be a Shopify order ID" }, { status: 400 });

  const order = await fetchPreorderOrder(gid);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (!order.tags.includes(PREORDER_TAG)) return NextResponse.json({ error: "This order is not a pre-order" }, { status: 422 });
  if (order.cancelledAt || order.tags.includes(CANCELLED_TAG)) return NextResponse.json({ error: "This pre-order is already cancelled" }, { status: 409 });
  if (hasRefunds(order.transactions)) {
    return NextResponse.json({ error: "This order already has a refund. Handle it manually." }, { status: 409 });
  }

  const paid = netPaidPaise(order.transactions);
  const plan = cancellationPlan(depositPaidPaise(order.transactions), paid);
  const allocations = allocateRefunds(refundablePayments(order.transactions, order.tags), plan.refundPaise);

  const done: { paymentId: string; refundId: string; amountPaise: number }[] = [];
  for (const a of allocations) {
    try {
      const { refundId } = await refundPaymentAmount(a.paymentId, a.amountPaise, `Pre-order cancelled ${order.name}`, { keyId, keySecret });
      done.push({ paymentId: a.paymentId, refundId, amountPaise: a.amountPaise });
      await recordRazorpayRefund(gid, a.amountPaise, refundId);
    } catch (error) {
      console.error(`Pre-order cancel of ${order.name} stopped after ${done.length} refund(s):`, error instanceof Error ? error.message : error);
      return NextResponse.json(
        {
          error: "A refund failed. Nothing further was done. Check the refunds listed and handle the rest manually.",
          refundsMade: done,
        },
        { status: 502 }
      );
    }
  }

  const note = `Pre-order cancelled. Cancellation fee kept: Rs ${rupees(plan.feePaise)}. Refunded: Rs ${rupees(plan.refundPaise)}.`;
  try {
    await cancelShopifyOrder(gid, note);
    await setOrderTags(gid, [CANCELLED_TAG], [BALANCE_DUE_TAG]);
  } catch (error) {
    console.error(`Pre-order ${order.name} refunded but not cancelled in Shopify:`, error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Refunds were made, but the Shopify order could not be cancelled. Cancel it in Shopify.", refundsMade: done },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    order: order.name,
    feeKeptPaise: plan.feePaise,
    refundedPaise: plan.refundPaise,
    refunds: done,
  });
}
