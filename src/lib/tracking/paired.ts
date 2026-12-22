import "server-only";
import { adminGraphql } from "@/lib/shopify/admin";
import { DelhiveryError } from "@/lib/delhivery/track";
import { normaliseOrderNumber } from "./orderTracking";
import { trackCarrierShipment } from "./carrier";

interface Parcel {
  status: string;
  displayStatus: string | null;
  estimatedDeliveryAt?: string;
  trackingInfo: { number: string | null; company: string | null }[];
  events: { nodes: { city?: string; province?: string; status: string; happenedAt: string }[] };
}
interface Order {
  name: string;
  createdAt: string;
  cancelledAt: string | null;
  fulfillments: Parcel[];
}

const query = `query ShipmentByOrder($q: String!) {
  orders(first: 1, query: $q) {
    nodes {
      name createdAt cancelledAt
      fulfillments(first: 20) {
        status displayStatus estimatedDeliveryAt
        trackingInfo { number company }
        events(first: 20, reverse: true) { nodes { status happenedAt city province } }
      }
    }
  }
}`;

function label(value: string) {
  const text = value.toLowerCase().replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export async function pairedTracking(number: string, awb: string) {
  const data = await adminGraphql<{ orders: { nodes: Order[] } }>(query, { q: "name:" + number });
  const order = data.orders.nodes.find(o => !o.cancelledAt && normaliseOrderNumber(o.name) === number);
  if (!order) return null;
  const parcel = order.fulfillments.find(f => f.status === "SUCCESS" && f.trackingInfo.some(t =>
    t.number?.trim() === awb && (!t.company || /^delhivery\b/i.test(t.company.trim()))));
  if (!parcel) return null;

  const common = { awb, company: "Delhivery", orderReceivedAt: order.createdAt, estimatedDelivery: parcel.estimatedDeliveryAt };
  try {
    const result = await trackCarrierShipment(awb, "Delhivery");
    if (result.found && result.status) {
      return { ...common, source: "Delhivery", pickedUpAt: result.pickedUpAt, status: result.status, statusCode: result.statusCode,
        statusDateTime: result.statusDateTime, location: result.location, scans: result.scans };
    }
  } catch (error) {
    if (!(error instanceof DelhiveryError)) throw error;
  }
  // Shopify events apply to the whole fulfillment. Never attribute another parcel's city to this AWB.
  const scans = new Set(parcel.trackingInfo.map(t => t.number?.trim())).size === 1
    ? parcel.events.nodes.map(e => ({
      dateTime: e.happenedAt, location: e.city ? [e.city, e.province].filter(Boolean).join(", ") : "",
      status: label(e.status), instructions: "",
    })).sort((a,b) => Date.parse(b.dateTime) - Date.parse(a.dateTime))
    : [];
  const status = parcel.displayStatus ? label(parcel.displayStatus) : scans[0]?.status || "Awaiting carrier scans";
  return { ...common, source: "Shopify", status, statusDateTime: scans.find(s => s.status === status)?.dateTime || "",
    scans, location: "" };
}
