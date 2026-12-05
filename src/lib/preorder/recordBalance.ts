// Records a captured pre-order balance payment on the Shopify order. Safe to repeat: the balance tag for the payment ID
// is checked first, so a resent webhook never records the same payment twice.
import { balanceDuePaise } from "./money";
import {
  BALANCE_DUE_TAG,
  BALANCE_PAID_TAG,
  balancePaymentsFromTags,
  balanceTag,
  fetchPreorderOrder,
  recordBalanceSale,
  setOrderTags,
} from "./shopifyPreorder";
import type { BalancePayment } from "./razorpayLinks";

export type BalanceOutcome =
  | { status: "recorded"; balanceLeftPaise: number }
  | { status: "already_recorded"; balanceLeftPaise: number }
  | { status: "amount_mismatch"; expectedPaise: number; receivedPaise: number };

export async function recordBalancePayment(p: BalancePayment): Promise<BalanceOutcome> {
  const order = await fetchPreorderOrder(p.orderGid);
  if (!order) throw new Error(`Order ${p.orderGid} not found for balance payment ${p.paymentId}`);

  if (balancePaymentsFromTags(order.tags).some((b) => b.paymentId === p.paymentId)) {
    return { status: "already_recorded", balanceLeftPaise: balanceDuePaise(order.totalPaise, order.transactions) };
  }

  // Shopify records exactly the outstanding balance, so a payment for any other amount must not be recorded here.
  const expected = balanceDuePaise(order.totalPaise, order.transactions);
  if (expected !== p.amountPaise) {
    return { status: "amount_mismatch", expectedPaise: expected, receivedPaise: p.amountPaise };
  }

  await recordBalanceSale(p.orderGid, p.paymentId);
  await setOrderTags(p.orderGid, [balanceTag(p.paymentId, p.amountPaise)], []);
  if (expected - p.amountPaise <= 0) {
    await setOrderTags(p.orderGid, [BALANCE_PAID_TAG], [BALANCE_DUE_TAG]);
  }
  return { status: "recorded", balanceLeftPaise: expected - p.amountPaise };
}
