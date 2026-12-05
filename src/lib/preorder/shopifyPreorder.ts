// Shopify side of pre-orders: reads an order's money and tags, and records payments, refunds and cancellations.
// Server-only. Every call goes through adminGraphql, so the access token never reaches the browser.
import { adminGraphql } from "@/lib/shopify/admin";

export const PREORDER_TAG = "Pre-order";
export const BALANCE_DUE_TAG = "Balance due";
export const BALANCE_PAID_TAG = "Balance paid";
export const BALANCE_LINK_SENT_TAG = "Balance link sent";
export const CANCELLED_TAG = "Pre-order cancelled";

export interface PreorderTransaction {
  id: string;
  kind: string;
  status: string;
  gateway: string;
  amountPaise: number;
  authorizationCode: string | null;
  createdAt: string;
}

export interface PreorderOrder {
  id: string;
  name: string;
  tags: string[];
  cancelledAt: string | null;
  totalPaise: number;
  email: string | null;
  phone: string | null;
  customerName: string;
  transactions: PreorderTransaction[];
}

const toPaise = (amount: string) => Math.round(parseFloat(amount) * 100);
const rupeesString = (paise: number) => (paise / 100).toFixed(2);

const ORDER_QUERY = /* GraphQL */ `
  query preorderOrder($id: ID!) {
    order(id: $id) {
      id
      name
      tags
      cancelledAt
      email
      phone
      totalPriceSet { shopMoney { amount } }
      shippingAddress { name phone }
      transactions(first: 100) {
        id
        kind
        status
        gateway
        authorizationCode
        createdAt
        amountSet { shopMoney { amount } }
      }
    }
  }
`;

interface RawOrder {
  id: string;
  name: string;
  tags: string[];
  cancelledAt: string | null;
  email: string | null;
  phone: string | null;
  totalPriceSet: { shopMoney: { amount: string } };
  shippingAddress: { name: string | null; phone: string | null } | null;
  transactions: {
    id: string;
    kind: string;
    status: string;
    gateway: string;
    authorizationCode: string | null;
    createdAt: string;
    amountSet: { shopMoney: { amount: string } };
  }[];
}

/** Reads the order from Shopify. Returns null when the order does not exist. */
export async function fetchPreorderOrder(orderGid: string): Promise<PreorderOrder | null> {
  const data = await adminGraphql<{ order: RawOrder | null }>(ORDER_QUERY, { id: orderGid });
  const o = data.order;
  if (!o) return null;
  return {
    id: o.id,
    name: o.name,
    tags: o.tags,
    cancelledAt: o.cancelledAt,
    totalPaise: toPaise(o.totalPriceSet.shopMoney.amount),
    email: o.email,
    phone: o.phone ?? o.shippingAddress?.phone ?? null,
    customerName: o.shippingAddress?.name ?? "",
    transactions: o.transactions.map((t) => ({
      id: t.id,
      kind: t.kind,
      status: t.status,
      gateway: t.gateway,
      amountPaise: toPaise(t.amountSet.shopMoney.amount),
      authorizationCode: t.authorizationCode,
      createdAt: t.createdAt,
    })),
  };
}

/** Tag that records one balance payment: "rzp-bal:<paymentId>:<amountPaise>". The tag is the ledger for balances. */
export const BALANCE_TAG_PREFIX = "rzp-bal:";

export function balanceTag(paymentId: string, amountPaise: number): string {
  return `${BALANCE_TAG_PREFIX}${paymentId}:${amountPaise}`;
}

/** Balance payments recorded on the order, read back from its tags. */
export function balancePaymentsFromTags(tags: string[]): { paymentId: string; amountPaise: number }[] {
  return tags.flatMap((t) => {
    const m = t.match(/^rzp-bal:(pay_[A-Za-z0-9_]+):(\d+)$/);
    return m ? [{ paymentId: m[1], amountPaise: Number(m[2]) }] : [];
  });
}

const MANUAL_PAYMENT = /* GraphQL */ `
  mutation orderCreateManualPayment($id: ID!, $paymentMethodName: String) {
    orderCreateManualPayment(id: $id, paymentMethodName: $paymentMethodName) {
      userErrors { field message }
    }
  }
`;

/**
 * Marks the order's outstanding balance as paid by a Razorpay balance payment. The amount field is not used: it needs
 * Shopify Plus. Without it Shopify records exactly what is still owed, so the caller must check that the Razorpay
 * amount equals the balance due before calling this.
 */
export async function recordBalanceSale(orderGid: string, paymentId: string): Promise<void> {
  const data = await adminGraphql<{ orderCreateManualPayment: { userErrors: { message: string }[] } }>(MANUAL_PAYMENT, {
    id: orderGid,
    paymentMethodName: `Razorpay balance ${paymentId}`,
  });
  if (data.orderCreateManualPayment.userErrors.length) {
    throw new Error(`Balance not recorded: ${data.orderCreateManualPayment.userErrors[0].message}`);
  }
}

const REFUND_CREATE = /* GraphQL */ `
  mutation refundCreate($input: RefundInput!) {
    refundCreate(input: $input) {
      refund { id }
      userErrors { field message }
    }
  }
`;

/** Records a Razorpay refund against the Shopify order, so Shopify's money totals match what was returned. */
export async function recordRazorpayRefund(orderGid: string, amountPaise: number, razorpayRefundId: string): Promise<void> {
  const data = await adminGraphql<{ refundCreate: { refund: { id: string } | null; userErrors: { message: string }[] } }>(REFUND_CREATE, {
    input: {
      orderId: orderGid,
      note: `Razorpay refund ${razorpayRefundId}`,
      notify: false,
      transactions: [
        { orderId: orderGid, gateway: "razorpay", kind: "REFUND", amount: rupeesString(amountPaise) },
      ],
    },
  });
  const { refund, userErrors } = data.refundCreate;
  if (userErrors.length || !refund) {
    throw new Error(`Refund not recorded: ${userErrors[0]?.message ?? "unknown"}`);
  }
}

const TAGS_ADD = /* GraphQL */ `
  mutation tagsAdd($id: ID!, $tags: [String!]!) {
    tagsAdd(id: $id, tags: $tags) { userErrors { message } }
  }
`;
const TAGS_REMOVE = /* GraphQL */ `
  mutation tagsRemove($id: ID!, $tags: [String!]!) {
    tagsRemove(id: $id, tags: $tags) { userErrors { message } }
  }
`;

export async function setOrderTags(orderGid: string, add: string[], remove: string[]): Promise<void> {
  if (remove.length) {
    const r = await adminGraphql<{ tagsRemove: { userErrors: { message: string }[] } }>(TAGS_REMOVE, { id: orderGid, tags: remove });
    if (r.tagsRemove.userErrors.length) throw new Error(`Tag removal failed: ${r.tagsRemove.userErrors[0].message}`);
  }
  if (add.length) {
    const r = await adminGraphql<{ tagsAdd: { userErrors: { message: string }[] } }>(TAGS_ADD, { id: orderGid, tags: add });
    if (r.tagsAdd.userErrors.length) throw new Error(`Tag add failed: ${r.tagsAdd.userErrors[0].message}`);
  }
}

const ORDER_CANCEL = /* GraphQL */ `
  mutation orderCancel($orderId: ID!, $reason: OrderCancelReason!, $restock: Boolean!, $refund: Boolean!, $staffNote: String) {
    orderCancel(orderId: $orderId, reason: $reason, restock: $restock, refund: $refund, staffNote: $staffNote) {
      job { id }
      orderCancelUserErrors { field message }
      userErrors { field message }
    }
  }
`;

/**
 * Cancels the order in Shopify. Money is refunded separately (through Razorpay, then recorded as REFUND transactions),
 * so refund is false here: Shopify must not try to refund the external gateway itself.
 */
export async function cancelShopifyOrder(orderGid: string, staffNote: string): Promise<void> {
  const data = await adminGraphql<{
    orderCancel: { job: { id: string } | null; orderCancelUserErrors: { message: string }[]; userErrors: { message: string }[] };
  }>(ORDER_CANCEL, { orderId: orderGid, reason: "OTHER", restock: true, refund: false, staffNote: staffNote.slice(0, 500) });
  const errors = [...data.orderCancel.orderCancelUserErrors, ...data.orderCancel.userErrors];
  if (errors.length) throw new Error(`Shopify cancel failed: ${errors[0].message}`);
}

/** Accepts a Shopify order GID, or a bare numeric order ID. */
export function toOrderGid(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const s = input.trim();
  if (/^gid:\/\/shopify\/Order\/\d+$/.test(s)) return s;
  if (/^\d{1,20}$/.test(s)) return `gid://shopify/Order/${s}`;
  return null;
}
