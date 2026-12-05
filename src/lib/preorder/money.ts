// Pure money rules for pre-orders. All amounts are whole paise. No network calls here, so these rules are unit-tested.
import { balancePaymentsFromTags, type PreorderTransaction } from "./shopifyPreorder";

/** Cancellation fee: this share of the deposit is kept when a pre-order is cancelled. */
export const CANCELLATION_FEE_PERCENT = 10;

/** Successful customer payments on the order, oldest first: the deposit, then any balance payments. */
const sales = (txs: PreorderTransaction[]) =>
  txs.filter((t) => t.kind === "SALE" && t.status === "SUCCESS").sort((a, b) => a.createdAt.localeCompare(b.createdAt));

/** Money the customer has paid and not had back: successful sales minus successful refunds, any gateway. */
export function netPaidPaise(txs: PreorderTransaction[]): number {
  const paid = sales(txs).reduce((sum, t) => sum + t.amountPaise, 0);
  const refunded = txs
    .filter((t) => t.kind === "REFUND" && t.status === "SUCCESS")
    .reduce((sum, t) => sum + t.amountPaise, 0);
  return paid - refunded;
}

/** The deposit: the first successful sale on the order. */
export function depositPaidPaise(txs: PreorderTransaction[]): number {
  return sales(txs)[0]?.amountPaise ?? 0;
}

/** Balance still owed: the order total minus what is paid and not refunded. Never negative. */
export function balanceDuePaise(totalPaise: number, txs: PreorderTransaction[]): number {
  return Math.max(0, totalPaise - netPaidPaise(txs));
}

/**
 * The Razorpay payments that can be refunded for a cancellation, oldest first: the deposit (the first sale, taken
 * through Razorpay) and each balance payment recorded in the order's balance tags.
 */
export function refundablePayments(txs: PreorderTransaction[], tags: string[]): { paymentId: string; amountPaise: number }[] {
  const deposit = sales(txs)[0];
  const out: { paymentId: string; amountPaise: number }[] = [];
  if (deposit && deposit.gateway === "razorpay" && deposit.authorizationCode) {
    out.push({ paymentId: deposit.authorizationCode, amountPaise: deposit.amountPaise });
  }
  out.push(...balancePaymentsFromTags(tags));
  return out;
}

/** True when the order already has a successful refund. Partial refunds are not handled automatically. */
export function hasRefunds(txs: PreorderTransaction[]): boolean {
  return txs.some((t) => t.kind === "REFUND" && t.status === "SUCCESS");
}

export interface CancellationPlan {
  feePaise: number;
  refundPaise: number;
}

/**
 * Cancellation: keep CANCELLATION_FEE_PERCENT of the deposit, refund everything else that was paid.
 * The fee is never more than what was paid.
 */
export function cancellationPlan(depositPaise: number, netPaidPaise: number, feePercent = CANCELLATION_FEE_PERCENT): CancellationPlan {
  const fee = Math.min(netPaidPaise, Math.round((depositPaise * feePercent) / 100));
  return { feePaise: fee, refundPaise: Math.max(0, netPaidPaise - fee) };
}

/**
 * Splits a refund across the payments, latest payment first, so each Razorpay refund is no larger than the payment
 * it refunds. Throws if the refund is larger than the money paid.
 */
export function allocateRefunds(
  payments: { paymentId: string; amountPaise: number }[],
  refundPaise: number
): { paymentId: string; amountPaise: number }[] {
  const total = payments.reduce((sum, p) => sum + p.amountPaise, 0);
  if (refundPaise > total) throw new Error("Refund is larger than the amount paid");
  const out: { paymentId: string; amountPaise: number }[] = [];
  let left = refundPaise;
  for (const p of [...payments].reverse()) {
    if (left <= 0) break;
    const take = Math.min(left, p.amountPaise);
    if (take > 0) out.push({ paymentId: p.paymentId, amountPaise: take });
    left -= take;
  }
  return out;
}
