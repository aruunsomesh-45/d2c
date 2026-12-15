import { shopifyStorage, deliverOrderOnce } from "./shopifyStorage";
import "server-only";
import type { ShopifyAdminOrder } from "./shopifyAdmin";
import { databaseEnabled, deliverOnce } from "./database";

function safeCell(value: unknown): string {
  const text = String(value ?? "").trim();
  return /^[=+@-]/.test(text) ? "'" + text : text;
}

export function paidOrderRow(order: ShopifyAdminOrder) {
  const address = order.shipping_address ?? order.billing_address;
  const name = [address?.first_name, address?.last_name].filter(Boolean).join(" ");
  const reference = order.note?.match(/Razorpay order (order_\w+), payment (pay_\w+)/);
  const fields = {
    source: "paid-order", orderId: String(order.id), orderNumber: order.name,
    timestamp: order.processed_at || order.created_at, name, email: order.email || order.customer?.email,
    phone: address?.phone || order.phone || order.customer?.phone, city: address?.city,
    state: address?.province, pincode: address?.zip, currency: order.currency,
    amount: order.total_price, discount: order.total_discounts,
    razorpayOrderId: reference?.[1], paymentId: reference?.[2],
    items: order.line_items.map(i => i.title + " x " + i.quantity).join(", "),
    subject: "Paid order " + order.name,
    message: [order.currency, order.total_price, reference?.[2]].filter(Boolean).join(" "),
  };
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, safeCell(value)]));
}

export async function syncPaidOrder(order: ShopifyAdminOrder) {
  if (order.test || order.cancelled_at || order.financial_status !== "paid") return;
  const url = process.env.GOOGLE_ORDERS_WEBHOOK_URL || process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!url) {
    if (process.env.NODE_ENV === "production") throw new Error("Missing order sheet webhook");
    return;
  }
  if (process.env.GOOGLE_ORDERS_WEBHOOK_URL && !process.env.GOOGLE_ORDERS_SECRET) throw new Error("Missing order sheet secret");
  const row = paidOrderRow(order);
  const send = async () => {
    const response = await fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...row, idempotencyKey: "shopify-" + order.id,
        ...(process.env.GOOGLE_ORDERS_WEBHOOK_URL ? { secret: process.env.GOOGLE_ORDERS_SECRET } : {}) }),
      signal: AbortSignal.timeout(4000), cache: "no-store",
    });
    if (!response.ok) throw new Error("Sheets delivery failed");
    const text = (await response.text()).trim();
    if (process.env.GOOGLE_ORDERS_WEBHOOK_URL || text.startsWith("{")) {
      const result = JSON.parse(text);
      if (result.error || !(result.ok === true || result.success === true || result.result === "success")) {
        throw new Error("Sheets did not acknowledge the order");
      }
    } else if (!/^(ok|success)$/i.test(text) && response.status !== 204) {
      throw new Error("Unexpected Sheets acknowledgement");
    }
  };
  if (shopifyStorage()) await deliverOrderOnce(String(order.id), send);
  else if (databaseEnabled()) await deliverOnce(String(order.id), send);
  else await send();
}
