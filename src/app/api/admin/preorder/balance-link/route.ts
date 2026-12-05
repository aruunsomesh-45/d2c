import { NextResponse } from "next/server";
import { isPreorderAdminRequest } from "@/lib/preorder/adminAuth";
import {
  BALANCE_DUE_TAG,
  BALANCE_LINK_SENT_TAG,
  BALANCE_PAID_TAG,
  CANCELLED_TAG,
  PREORDER_TAG,
  fetchPreorderOrder,
  setOrderTags,
  toOrderGid,
} from "@/lib/preorder/shopifyPreorder";
import { balanceDuePaise } from "@/lib/preorder/money";
import { createBalanceLink } from "@/lib/preorder/razorpayLinks";

export const dynamic = "force-dynamic";

/**
 * Creates the Razorpay Payment Link for the balance of one pre-order and tags the order. Razorpay sends the link to
 * the customer. Send { "orderId": "...", "resend": true } to create a new link after one was already sent.
 */
export async function POST(req: Request) {
  if (!isPreorderAdminRequest(req)) return NextResponse.json({ error: "Not allowed" }, { status: 401 });

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return NextResponse.json({ error: "Payments are not configured" }, { status: 503 });

  let body: { orderId?: unknown; resend?: unknown };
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
  if (order.cancelledAt || order.tags.includes(CANCELLED_TAG)) return NextResponse.json({ error: "This pre-order is cancelled" }, { status: 409 });
  if (order.tags.includes(BALANCE_PAID_TAG)) return NextResponse.json({ error: "The balance is already paid" }, { status: 409 });

  const due = balanceDuePaise(order.totalPaise, order.transactions);
  if (due <= 0) return NextResponse.json({ error: "Nothing is due on this order" }, { status: 409 });
  if (order.tags.includes(BALANCE_LINK_SENT_TAG) && body.resend !== true) {
    return NextResponse.json({ error: "A balance link was already sent. Send resend: true to create a new one." }, { status: 409 });
  }

  const link = await createBalanceLink(
    { orderGid: gid, orderName: order.name, amountPaise: due, customerName: order.customerName, email: order.email, phone: order.phone },
    { keyId, keySecret }
  );
  await setOrderTags(gid, [BALANCE_DUE_TAG, BALANCE_LINK_SENT_TAG], []);

  return NextResponse.json({
    ok: true,
    order: order.name,
    amountPaise: due,
    linkId: link.id,
    shortUrl: link.shortUrl,
    // Without an email or a valid Indian mobile number, Razorpay cannot deliver the link. Send shortUrl yourself.
    deliveredByRazorpay: Boolean(order.email || order.phone),
  });
}
