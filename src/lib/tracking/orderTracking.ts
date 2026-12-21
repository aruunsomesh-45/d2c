// Finds a customer's order by order number and email, then returns the tracking numbers Shopify holds for it.
// Server-only. Uses the Shopify Admin API (needs read_orders). A wrong order number or email gets the same answer,
// so the page cannot be used to check whether someone else has an order.

import { adminGraphql } from "@/lib/shopify/admin";

export interface OrderShipment {
  awb: string;
  company: string;
}

export type OrderLookup =
  | { state: "not_found" }
  | { state: "not_shipped"; orderName: string }
  | { state: "shipped"; orderName: string; shipments: OrderShipment[] };

/** "1042" or "#1042" → "1042". Anything else is rejected, so the value is safe to put in a Shopify search query. */
export function normaliseOrderNumber(raw: string): string | null {
  const digits = raw.trim().replace(/^#/, "");
  return /^\d{3,10}$/.test(digits) ? digits : null;
}

export function isPlausibleEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim()) && raw.length <= 254;
}

interface OrderNode {
  name: string;
  email: string | null;
  fulfillments: { status?: string; trackingInfo: { number: string | null; company: string | null }[] }[];
}

const ORDER_QUERY = `query TrackingOrder($q: String!) {
  orders(first: 1, query: $q) {
    nodes {
      name
      email
      fulfillments(first: 20) {
        status
        trackingInfo { number company }
      }
    }
  }
}`;

export async function lookupOrderShipments(
  orderNumber: string,
  email: string,
  fetchImpl?: Parameters<typeof adminGraphql>[2]
): Promise<OrderLookup> {
  const number = normaliseOrderNumber(orderNumber);
  if (!number || !isPlausibleEmail(email)) return { state: "not_found" };

  const data = await adminGraphql<{ orders: { nodes: OrderNode[] } }>(ORDER_QUERY, { q: `name:${number}` }, fetchImpl);
  const order = data.orders.nodes[0];
  if (!order || normaliseOrderNumber(order.name) !== number || !order.email || order.email.trim().toLowerCase() !== email.trim().toLowerCase()) {
    return { state: "not_found" };
  }

  const shipments: OrderShipment[] = [];
  for (const fulfillment of order.fulfillments) {
    if (fulfillment.status && fulfillment.status !== "SUCCESS") continue;
    for (const info of fulfillment.trackingInfo) {
      if (info.number?.trim() && !shipments.some(s => s.awb === info.number!.trim())) {
        shipments.push({ awb: info.number.trim(), company: (info.company ?? "").trim() });
      }
    }
  }

  if (shipments.length === 0) {
    return { state: "not_shipped", orderName: order.name };
  }
  shipments.sort((a,b) => Number(/^delhivery\b/i.test(b.company)) - Number(/^delhivery\b/i.test(a.company)));
  return { state: "shipped", orderName: order.name, shipments };
}
