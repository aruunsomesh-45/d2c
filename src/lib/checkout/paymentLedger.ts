import { createHash } from "node:crypto";
import { adminGraphql } from "@/lib/shopify/admin";
import type { CartForOrder } from "@/lib/shopify/cart";
import type { CreatedOrder } from "@/lib/shopify/orders";

const namespace = "jm_payment_v1";
export const fingerprint = (value: string) => createHash("sha256").update(value).digest("base64url");
export type Snapshot = {
  cart: CartForOrder;
  amount: number;
  code: string | null;
  intent: string;
};
export type PaymentRecord = {
  orderId: string;
  state: "submitted" | "complete" | "review" | "refunding" | "refunded";
  order?: CreatedOrder;
  reason?: string;
  at: number;
};
type Field = { value: string; compareDigest: string };
type Installation = { id: string; record: Field | null; snapshot: Field | null };
const paymentKey = (id: string) => "p_" + fingerprint(id);
const snapshotKey = (id: string) => "s_" + fingerprint(id);

// Private app data. A null digest means create-only, including across different Vercel instances.
async function write(ownerId: string, entries: {key: string; value: unknown; digest: string | null}[]) {
  const fields = entries.map(({key,value,digest}) => ({
    ownerId, namespace, key, type: "json", value: JSON.stringify(value), compareDigest: digest,
  }));
  const { metafieldsSet } = await adminGraphql<{
    metafieldsSet: { metafields: Field[] | null; userErrors: {code: string}[] };
  }>(`mutation CheckoutWrite($fields:[MetafieldsSetInput!]!) {
    metafieldsSet(metafields:$fields) { metafields { compareDigest } userErrors { code } }
  }`, {fields});
  if (metafieldsSet.userErrors.length || !metafieldsSet.metafields?.[0]?.compareDigest) {
    throw new Error("Checkout claim failed or already held");
  }
  return metafieldsSet.metafields[0].compareDigest;
}

export async function saveSnapshot(orderId: string, snapshot: Snapshot) {
  const { currentAppInstallation } = await adminGraphql<{currentAppInstallation:{id:string;claim:{id:string}|null}}>(
    "query CheckoutOwner($ns:String!,$key:String!) { currentAppInstallation { id claim:metafield(namespace:$ns,key:$key){id} } }",
    {ns:namespace,key:"i_"+snapshot.intent}
  );
  if (currentAppInstallation.claim) return false;
  await write(currentAppInstallation.id, [{key:snapshotKey(orderId), value:snapshot, digest:null}]);
  return true;
}

export async function readLedger(paymentId: string, orderId: string) {
  const { currentAppInstallation: app } = await adminGraphql<{currentAppInstallation:Installation}>(
    `query CheckoutRead($ns:String!, $payment:String!, $snapshot:String!) {
      currentAppInstallation {
        id
        record:metafield(namespace:$ns,key:$payment) { value compareDigest }
        snapshot:metafield(namespace:$ns,key:$snapshot) { value compareDigest }
      }
    }`, {ns:namespace, payment:paymentKey(paymentId), snapshot:snapshotKey(orderId)}
  );
  return {
    record: app.record ? JSON.parse(app.record.value) as PaymentRecord : null,
    snapshot: app.snapshot ? JSON.parse(app.snapshot.value) as Snapshot : null,
    digest: app.record?.compareDigest ?? null,
    // Claim the payment and checkout attempt together. Never unlock an uncertain external write.
    save: (value: PaymentRecord, digest: string | null, intent?: string) => write(app.id, [
      {key: paymentKey(paymentId), value, digest},
      ...(intent ? [{key:"i_"+intent, value:{paymentId, orderId}, digest:null}] : []),
    ]),
  };
}

// Search can lag. A negative result never grants permission to replay a submitted write.
export async function matchingOrders(paymentId: string): Promise<CreatedOrder[]> {
  if (!/^pay_[a-zA-Z0-9]+$/.test(paymentId)) throw new Error("Invalid payment reference");
  type Node = CreatedOrder & { note: string | null; transactions: {authorizationCode?: string}[] };
  const { orders } = await adminGraphql<{orders:{nodes:Node[];pageInfo:{hasNextPage:boolean}}}>(
    `query CheckoutRecovery($query:String!) {
      orders(first:20,query:$query) {
        nodes { id name note transactions { authorizationCode } }
        pageInfo { hasNextPage }
      }
    }`, {query:'"'+paymentId+'"'}
  );
  if (orders.pageInfo.hasNextPage) throw new Error("Ambiguous order search");
  return orders.nodes.filter(o => o.transactions.some(t => t.authorizationCode === paymentId) ||
    o.note?.split("\n")[0].endsWith(", payment " + paymentId)).map(({id,name}) => ({id,name}));
}

export async function canonicalForDelivery(note: string | null | undefined, id: string) {
  const match = note?.match(/^Razorpay order (order_[a-zA-Z0-9]+), payment (pay_[a-zA-Z0-9]+)(?:\n|$)/);
  if (!match) return !note?.startsWith("Razorpay order ");
  const [, orderId, paymentId] = match;
  const { record } = await readLedger(paymentId, orderId);
  if (record) return record.state === "complete" && record.orderId === orderId &&
    record.order?.id === "gid://shopify/Order/" + id;
  const matches = await matchingOrders(paymentId);
  return matches.length === 1 && matches[0].id === "gid://shopify/Order/" + id;
}
