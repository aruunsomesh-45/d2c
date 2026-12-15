import "server-only";
import { randomUUID } from "node:crypto";
import { SITE_URL } from "@/lib/seo/site";
import { adminGraphql } from "@/lib/shopify/admin";
import {
  BOOKING_PENDING, FULFILLMENT_ORDERS, setShadowfaxField, SHADOWFAX_BOOKING_FIELD, SHADOWFAX_SYNC_FIELD,
  singleLocationOrders, type Booking, type FulfillmentOrders,
} from "./booking";
import { SHADOWFAX_COMPANY } from "./track";

const STATUSES = {
  dispatched: "CARRIER_PICKED_UP",
  picked: "CARRIER_PICKED_UP",
  in_transit: "IN_TRANSIT",
  recd_at_fwd_hub: "IN_TRANSIT",
  out_for_delivery: "OUT_FOR_DELIVERY",
  ofd: "OUT_FOR_DELIVERY",
  delivered: "DELIVERED",
} as const;

export function fulfillmentStatus(event: string) {
  const code = event.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return Object.hasOwn(STATUSES, code) ? STATUSES[code as keyof typeof STATUSES] : null;
}

type Milestone = NonNullable<ReturnType<typeof fulfillmentStatus>>;

export interface ShadowfaxUpdate {
  shopifyOrderId: string;
  awb: string;
  happenedAt: string;
  status: Milestone;
  location: string;
}

interface Fulfillment {
  id: string;
  status: string;
  trackingInfo: { number: string | null }[];
  events: { nodes: { status: string; happenedAt: string }[] };
}

interface ShipmentOrder {
  cancelledAt: string | null;
  booking: Booking | null;
  syncLock: Booking | null;
  fulfillments: Fulfillment[];
  fulfillmentOrders: FulfillmentOrders;
}

const ORDER = `query ShadowfaxFulfillmentOrder($id: ID!) {
  order(id: $id) {
    cancelledAt
    booking: ${SHADOWFAX_BOOKING_FIELD} { value compareDigest }
    syncLock: ${SHADOWFAX_SYNC_FIELD} { value compareDigest }
    fulfillments(first: 20) {
      id status
      trackingInfo { number }
      events(first: 1, sortKey: HAPPENED_AT, reverse: true) { nodes { status happenedAt } }
    }
    ${FULFILLMENT_ORDERS}
  }
}`;

const CREATE = `mutation CreateShadowfaxFulfillment($fulfillment: FulfillmentInput!) {
  fulfillmentCreate(fulfillment: $fulfillment) {
    fulfillment { id }
    userErrors { message }
  }
}`;

const EVENT = `mutation RecordShadowfaxEvent($event: FulfillmentEventInput!) {
  fulfillmentEventCreate(fulfillmentEvent: $event) {
    fulfillmentEvent { id }
    userErrors { message }
  }
}`;

async function createFulfillment(order: ShipmentOrder, awb: string): Promise<string> {
  if (order.fulfillments.some((fulfillment) => fulfillment.status !== "CANCELLED")) {
    throw new Error("Shopify order is not ready for a single Shadowfax fulfillment.");
  }
  const orderIds = singleLocationOrders(order.fulfillmentOrders);
  const { fulfillmentCreate } = await adminGraphql<{ fulfillmentCreate: { fulfillment: { id: string } | null } }>(
    CREATE, { fulfillment: {
      lineItemsByFulfillmentOrder: orderIds.map((id) => ({ fulfillmentOrderId: id })),
      trackingInfo: { company: SHADOWFAX_COMPANY, number: awb, url: `${SITE_URL}/track?awb=${encodeURIComponent(awb)}` },
      notifyCustomer: true,
    } },
  );
  if (!fulfillmentCreate.fulfillment) throw new Error("Shopify did not create a Shadowfax fulfillment.");
  return fulfillmentCreate.fulfillment.id;
}

export async function syncShadowfaxUpdate(update: ShadowfaxUpdate): Promise<"synced" | "ignored" | "duplicate"> {
  const id = update.shopifyOrderId;
  const readOrder = async () => (await adminGraphql<{ order: ShipmentOrder | null }>(ORDER, { id })).order;
  let order = await readOrder();
  if (!order || order.cancelledAt || !order.booking) return "ignored";
  if (order.booking.value === BOOKING_PENDING) {
    const booking = await setShadowfaxField(id, "booking", order.booking.compareDigest, update.awb);
    if (!booking) order = await readOrder();
    else order.booking = booking;
  }
  if (!order || order.cancelledAt || order.booking?.value.toUpperCase() !== update.awb) return "ignored";

  const fulfillment = order.fulfillments.find((entry) =>
    entry.status !== "CANCELLED" && entry.trackingInfo.some(({ number }) => number?.toUpperCase() === update.awb));
  const last = fulfillment?.events.nodes[0];
  if (last && (last.status === "DELIVERED" || Date.parse(last.happenedAt) > Date.parse(update.happenedAt) ||
      (last.status === update.status && Date.parse(last.happenedAt) === Date.parse(update.happenedAt)))) return "duplicate";

  // Serialize callbacks across instances. A crashed invocation leaves a lease that can expire.
  const expiresAt = Number(order.syncLock?.value.split(":")[2]);
  if (expiresAt > Date.now()) throw new Error("Another Shadowfax callback is being processed.");
  const token = randomUUID();
  const lock = await setShadowfaxField(id, "sync_lock", order.syncLock?.compareDigest ?? null, `lease:${token}:${Date.now() + 60_000}`);
  if (!lock) throw new Error("Another Shadowfax callback acquired the shipment lock.");

  try {
    const fulfillmentId = fulfillment?.id ?? await createFulfillment(order, update.awb);
    const { fulfillmentEventCreate } = await adminGraphql<{
      fulfillmentEventCreate: { fulfillmentEvent: { id: string } | null };
    }>(EVENT, { event: {
      fulfillmentId, status: update.status, happenedAt: update.happenedAt,
      ...(update.location && { message: update.location }),
    } });
    if (!fulfillmentEventCreate.fulfillmentEvent) throw new Error("Shopify did not record the Shadowfax event.");
    return "synced";
  } finally {
    await setShadowfaxField(id, "sync_lock", lock.compareDigest, `idle:${token}`);
  }
}
