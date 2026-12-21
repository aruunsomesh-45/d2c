import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { pairedTracking } from "@/lib/tracking/paired";
import { DelhiveryError, isValidAwb } from "@/lib/delhivery/track";
import { trackCarrierShipment } from "@/lib/tracking/carrier";
import { adminGraphql, ShopifyAdminError } from "@/lib/shopify/admin";
import { isPlausibleEmail, lookupOrderShipments, normaliseOrderNumber } from "@/lib/tracking/orderTracking";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

// Number-only requests expose a limited status. The storefront checks the order and waybill together before returning scans.
export async function POST(req: Request) {
  let body: { orderNumber?: unknown; email?: unknown; awb?: unknown };
  try {
    body = await req.json();
    if (!body || typeof body !== "object") throw new Error();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const paired = body.awb !== undefined;
  const limit = checkRateLimit((paired ? "parcel:" : "track-order:") + clientIp(req), Date.now(), paired ? 40 : 5);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many lookups. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const orderNumber = typeof body?.orderNumber === "string" ? normaliseOrderNumber(body.orderNumber) : null;
  const email = typeof body?.email === "string" ? body.email : "";
  if (!orderNumber) return NextResponse.json({ error: "Enter the order number from your confirmation." }, { status: 400 });
  if (body.email !== undefined && !isPlausibleEmail(email)) return NextResponse.json({ error: "Enter the email you used at checkout." }, { status: 400 });

  try {
    if (paired) {
      if (typeof body.awb !== "string" || !isValidAwb(body.awb)) {
        return NextResponse.json({ error: "Enter a valid tracking number." }, { status: 400 });
      }
      const result = await pairedTracking(orderNumber, body.awb.trim());
      return NextResponse.json(result || { error: "Check your order number and AWB. They must match the same shipment." },
        { status: result ? 200 : 404, headers: { "Cache-Control": "private, no-store" } });
    }
    if (body.email === undefined) {
      const data = await adminGraphql<{ orders: { nodes: {
        name: string; cancelledAt: string | null; displayFulfillmentStatus: string;
        fulfillments: { displayStatus: string | null }[];
      }[] } }>(`query OrderStatus($q: String!) {
        orders(first: 5, query: $q) {
          nodes { name cancelledAt displayFulfillmentStatus fulfillments(first: 1) { displayStatus } }
        }
      }`, { q: "name:" + orderNumber });
      const order = data.orders.nodes.find(o => normaliseOrderNumber(o.name) === orderNumber);
      if (!order) return NextResponse.json({ error: "Check your order number and try again." }, { status: 404 });
      const state = order.displayFulfillmentStatus;
      const label = order.cancelledAt ? "CANCELLED" : state === "UNFULFILLED" ? "ORDER_RECEIVED"
        : state === "FULFILLED" ? order.fulfillments[0]?.displayStatus || state : state;
      const status = label[0] + label.slice(1).toLowerCase().replaceAll("_", " ");
      return NextResponse.json({ found: true, status }, { headers: { "Cache-Control": "no-store" } });
    }
    const lookup = await lookupOrderShipments(orderNumber, email);
    if (lookup.state === "not_found") {
      return NextResponse.json(
        { error: "We could not find an order with those details. Check the order number and email." },
        { status: 404 }
      );
    }
    if (lookup.state === "not_shipped") {
      return NextResponse.json({
        found: true,
        shipped: false,
        orderName: lookup.orderName,
        message: "Your order is being prepared. The tracking number will appear here once it ships.",
        updatedAt: new Date().toISOString(),
      });
    }

    // Track the first parcel. Multi-parcel orders are listed so the customer can see the others' numbers.
    const primary = lookup.shipments[0];
    let result;
    try {
      result = await trackCarrierShipment(primary.awb, primary.company);
    } catch (error) {
      if (!(error instanceof DelhiveryError)) throw error;
      return NextResponse.json({
        found: true, shipped: true, trackingFound: false, orderName: lookup.orderName,
        awb: primary.awb, company: primary.company, otherAwbs: lookup.shipments.slice(1).map(s => s.awb),
        message: "Live scans unavailable. Use your tracking number on the courier website.",
      }, { headers: { "Cache-Control": "private, no-store" } });
    }
    return NextResponse.json({
      found: true,
      shipped: lookup.state === "shipped",
      orderName: lookup.orderName,
      awb: primary.awb,
      company: result.company || primary.company,
      otherAwbs: lookup.shipments.slice(1).map((s) => s.awb),
      trackingFound: result.found,
      status: result.status,
      statusDateTime: result.statusDateTime,
      location: result.location,
      scans: result.scans,
      ...(result.company && { statusCode: result.statusCode, estimatedDelivery: result.estimatedDelivery }),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof ShopifyAdminError) {
      return NextResponse.json({ error: "Order lookup is unavailable right now. Please try again shortly." }, { status: error.retryable ? 503 : 502 });
    }
    if (error instanceof DelhiveryError) {
      return NextResponse.json({ error: error.message }, { status: error.retryable ? 503 : 502 });
    }
    console.error("Order tracking failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Tracking is unavailable right now." }, { status: 500 });
  }
}
