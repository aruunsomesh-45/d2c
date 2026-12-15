import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { adminGraphql } from "@/lib/shopify/admin";
import type { Invoice } from "@/types/invoice";

export function shopifyStorage() {
  return !process.env.DATABASE_URL && (process.env.NODE_ENV === "production" || process.env.VERCEL === "1" || process.env.INVOICE_STORAGE === "shopify");
}

type Field = { value: string; compareDigest: string };
type Key = "invoice_v1" | "sheet_delivery";
const versions = new WeakMap<Invoice, string>();
const namespace = "$app:jm_order";
const owner = (id: string) => {
  if (!/^\d{1,20}$/.test(id)) throw new Error("Invalid Shopify order ID");
  return "gid://shopify/Order/" + id;
};

async function read(id: string, key: Key) {
  const { order } = await adminGraphql<{ order: { metafield: Field | null } | null }>(
    `query ReadOrderField($id:ID!, $namespace:String!, $key:String!) {
       order(id:$id) { metafield(namespace:$namespace,key:$key) { value compareDigest } }
     }`, { id: owner(id), namespace, key });
  if (!order) throw new Error("Shopify order unavailable");
  return order.metafield;
}

async function write(id: string, key: Key, value: string, compareDigest: string | null) {
  const { metafieldsSet } = await adminGraphql<{metafieldsSet: {metafields: {compareDigest:string}[] | null; userErrors: unknown[]}}>(
    `mutation WriteOrderField($field:MetafieldsSetInput!) {
      metafieldsSet(metafields:[$field]) { metafields { compareDigest } userErrors { code } }
    }`, {field:{ownerId:owner(id),namespace,key,type:"json",value:JSON.stringify(value),compareDigest}});
  const digest = metafieldsSet.metafields?.[0]?.compareDigest;
  if (!digest || metafieldsSet.userErrors.length) throw new Error("Concurrent or rejected Shopify order update");
  return digest;
}

function keyBytes() {
  const secret = process.env.INVOICE_SECURITY_SECRET;
  if (!secret || secret.length < 32) throw new Error("Invoice signing key missing");
  return createHash("sha256").update("jm:invoice-storage:v1:").update(secret).digest();
}

export async function readInvoice(id: string) {
  if (!/^\d{1,20}$/.test(id)) return null;
  const field = await read(id, "invoice_v1");
  if (!field) return null;
  const data = Buffer.from(JSON.parse(field.value), "base64");
  const cipher = createDecipheriv("aes-256-gcm", keyBytes(), data.subarray(0,12));
  cipher.setAAD(Buffer.from(owner(id)));
  cipher.setAuthTag(data.subarray(12,28));
  const invoice: Invoice = JSON.parse(Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]).toString());
  if (invoice.shopifyOrderId !== id) throw new Error("Invoice order mismatch");
  versions.set(invoice, field.compareDigest);
  return invoice;
}

export async function saveInvoice(invoice: Invoice) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyBytes(), iv);
  cipher.setAAD(Buffer.from(owner(invoice.shopifyOrderId)));
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(invoice)),cipher.final()]);
  const payload = Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString("base64");
  versions.set(invoice, await write(invoice.shopifyOrderId,"invoice_v1",payload,versions.get(invoice) ?? null));
}

export async function invoiceForNumber(number: string) {
  const digits = number.trim().replace(/^#/,"");
  if (!/^\d{1,12}$/.test(digits)) return null;
  const {orders} = await adminGraphql<{orders:{nodes:{id:string;name:string}[]}}>(
    "query InvoiceOrder($q:String!){orders(first:5,query:$q){nodes{id name}}}",{q:"name:"+digits});
  const match = orders.nodes.find(order=>order.name.replace(/^#/,"")===digits);
  return match ? readInvoice(match.id.split("/").pop()!) : null;
}

export async function deliverOrderOnce(id: string, send: () => Promise<void>) {
  const previous = await read(id,"sheet_delivery");
  const state = previous && JSON.parse(previous.value);
  if (state === "sent") return;
  if (Number(state) > Date.now()) throw new Error("Sheet delivery already running");
  const claim = await write(id,"sheet_delivery",String(Date.now()+30000),previous?.compareDigest ?? null);
  try {
    await send();
  } catch (error) {
    await write(id,"sheet_delivery","retry",claim);
    throw error;
  }
  await write(id,"sheet_delivery","sent",claim);
}
