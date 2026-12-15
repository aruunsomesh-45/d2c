import "server-only";
import { normaliseIndianPhone } from "@/lib/delhivery/shipment";
import type { ShopifyAdminOrder } from "@/lib/invoice/shopifyAdmin";
import { adminGraphql } from "@/lib/shopify/admin";
import { createShadowfaxShipment, field, record, type ForwardShipment, type ShadowfaxAddress } from "./track";

export const SHADOWFAX_BOOKING_FIELD = 'metafield(namespace: "shadowfax", key: "booking")';
export const SHADOWFAX_SYNC_FIELD = 'metafield(namespace: "shadowfax", key: "sync_lock")';
export const BOOKING_PENDING = "pending";

export const FULFILLMENT_ORDERS = `
  fulfillmentOrders(first: 20) {
    pageInfo { hasNextPage }
    nodes { id status assignedLocation { location { id } } }
  }
`;

export interface FulfillmentOrders {
  pageInfo: { hasNextPage: boolean };
  nodes: { id: string; status: string; assignedLocation: { location: { id: string } | null } }[];
}

export function singleLocationOrders(orders: FulfillmentOrders): string[] {
  const location = orders.nodes[0]?.assignedLocation.location?.id;
  if (!location || orders.pageInfo.hasNextPage ||
      orders.nodes.some((node) => node.status !== "OPEN" || node.assignedLocation.location?.id !== location)) {
    throw new Error("Shopify order is not ready for a single Shadowfax fulfillment.");
  }
  return orders.nodes.map(({ id }) => id);
}

const SET_BOOKING = `mutation SetShadowfaxBooking($metafields: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: $metafields) {
    metafields { value compareDigest }
    userErrors { code }
  }
}`;

export interface Booking {
  value: string;
  compareDigest: string;
}

export async function setShadowfaxField(
  orderId: string, key: "booking" | "sync_lock", compareDigest: string | null, value: string,
): Promise<Booking | null> {
  const { metafieldsSet } = await adminGraphql<{
    metafieldsSet: { metafields: Booking[] | null; userErrors: { code: string }[] };
  }>(SET_BOOKING, { metafields: [{
    ownerId: orderId, namespace: "shadowfax", key, type: "single_line_text_field", value, compareDigest,
  }] });
  if (metafieldsSet.userErrors.some(({ code }) => code === "STALE_OBJECT" || code === "INVALID_COMPARE_DIGEST")) return null;
  if (!metafieldsSet.metafields?.[0]) throw new Error("Could not save the Shadowfax booking in Shopify.");
  return metafieldsSet.metafields[0];
}

function address(data: Record<string, unknown>): ShadowfaxAddress {
  const name = field(data.name);
  const contact = normaliseIndianPhone(field(data.contact));
  const line = field(data.address_line_1);
  const city = field(data.city);
  const pincode = String(data.pincode ?? "").trim();
  if (!name || !contact || !line || !city || !/^[1-9]\d{5}$/.test(pincode)) {
    throw new Error("Shadowfax requires a complete Indian shipping or pickup address.");
  }
  return {
    name, contact, address_line_1: [line, field(data.address_line_2)].filter(Boolean).join(", "),
    city, state: field(data.state), pincode: Number(pincode),
  };
}

export function buildForwardShipment(order: ShopifyAdminOrder, env: Record<string, string | undefined> = process.env): ForwardShipment | null {
  const lines = order.line_items.filter((line) =>
    line.requires_shipping !== false && (line.fulfillable_quantity ?? line.current_quantity ?? line.quantity) > 0);
  const shipping = order.shipping_address;
  if (!shipping || !lines.length) return null;

  const pickup = address(record(JSON.parse(env.SHADOWFAX_PICKUP_ADDRESS ?? "{}")));
  const customer = address({
    name: [shipping.first_name, shipping.last_name].filter(Boolean).join(" "),
    contact: shipping.phone || order.phone || order.customer?.phone,
    address_line_1: shipping.address1, address_line_2: shipping.address2,
    city: shipping.city, state: shipping.province, pincode: shipping.zip,
  });
  const packages = lines.map((line) => ({
    sku_id: line.sku?.trim() || String(line.id),
    sku_name: line.title,
    category: "Home Decor",
    price: Number(line.price),
    quantity: line.fulfillable_quantity ?? line.current_quantity ?? line.quantity,
    grams: Number(line.grams) || 0,
  }));
  const value = Number(order.subtotal_price);
  const packageWeight = Number(env.SHADOWFAX_PACKAGE_WEIGHT_KG ?? 0);
  const itemWeight = packages.reduce((sum, item) => sum + item.grams * item.quantity, 0) / 1000;
  const weight = Math.max(packageWeight, itemWeight);
  if (!Number.isFinite(weight) || weight <= 0 || !Number.isFinite(value) || value < 0 ||
      packages.some((item) => !Number.isFinite(item.price) || item.price < 0)) {
    throw new Error("Shadowfax requires valid parcel weight and prices.");
  }
  if (value >= 50_000) throw new Error("This Shadowfax shipment requires manual GSTIN and e-way bill handling.");

  return {
    order_details: {
      client_order_id: `JM-${order.id}`,
      product_value: value, payment_mode: "prepaid", cod_amount: 0, actual_weight: weight, order_service: "Regular",
    },
    customer_details: customer,
    pickup_details: { ...pickup, pickup_type: "seller" },
    return_details: { ...pickup, return_type: "seller" },
    product_details: packages.map(({ sku_id, sku_name, category, price, quantity }) => ({
      sku_id, sku_name, category, price, additional_details: { quantity },
    })),
  };
}

export async function bookShopifyShipment(order: ShopifyAdminOrder): Promise<void> {
  if (order.test || order.financial_status !== "paid" || order.currency !== "INR" || order.cancelled_at ||
      (order.fulfillment_status && order.fulfillment_status !== "unfulfilled") || !/^\d+$/.test(String(order.id)) ||
      !order.payment_gateway_names?.some((gateway) => /razorpay/i.test(gateway))) return;

  const shipment = buildForwardShipment(order);
  if (!shipment) return;
  const id = `gid://shopify/Order/${order.id}`;
  const current = await adminGraphql<{ order: { cancelledAt: string | null; displayFinancialStatus: string;
    booking: Booking | null; fulfillments: { status: string }[]; fulfillmentOrders: FulfillmentOrders } | null }>(`
    query ShadowfaxBooking($id: ID!) {
      order(id: $id) {
        cancelledAt displayFinancialStatus
        booking: ${SHADOWFAX_BOOKING_FIELD} { value compareDigest }
        fulfillments(first: 10) { status }
        ${FULFILLMENT_ORDERS}
      }
    }`, { id });
  if (!current.order || current.order.cancelledAt || current.order.displayFinancialStatus !== "PAID" ||
      current.order.booking || current.order.fulfillments.some(({ status }) => status !== "CANCELLED")) return;
  singleLocationOrders(current.order.fulfillmentOrders);

  // Shadowfax only deduplicates for five minutes. Keep the durable claim on an ambiguous response.
  const claim = await setShadowfaxField(id, "booking", null, BOOKING_PENDING);
  if (!claim) return;
  const awb = await createShadowfaxShipment(shipment);
  // A signed callback may have saved the AWB while the booking response was in flight.
  await setShadowfaxField(id, "booking", claim.compareDigest, awb);
}
