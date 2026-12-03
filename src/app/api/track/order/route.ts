import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { DelhiveryError, trackShipment } from "@/lib/delhivery/track";
import { ShopifyAdminError } from "@/lib/shopify/admin";
import { isPlausibleEmail, lookupOrderShipments, normaliseOrderNumber } from "@/lib/tracking/orderTracking";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/**
 * Tracking for a customer's order, identified by order number and the email used at checkout.
 * Responses never include the customer's details: only the status, the tracking number and the scan history.
 */
export async function POST(req: Request) {
  const limit = checkRateLimit(`track-order:${clientIp(req)}`, Date.now());
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many lookups. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: { orderNumber?: unknown; email?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const orderNumber = typeof body.orderNumber === "string" ? normaliseOrderNumber(body.orderNumber) : null;
  const email = typeof body.email === "string" ? body.email : "";
  if (!orderNumber) return NextResponse.json({ error: "Enter the order number from your confirmation." }, { status: 400 });
  if (!isPlausibleEmail(email)) return NextResponse.json({ error: "Enter the email you used at checkout." }, { status: 400 });

  try {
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
    const result = await trackShipment(primary.awb);
    return NextResponse.json({
      found: true,
      shipped: true,
      orderName: lookup.orderName,
      awb: primary.awb,
      company: primary.company,
      otherAwbs: lookup.shipments.slice(1).map((s) => s.awb),
      trackingFound: result.found,
      status: result.status,
      statusDateTime: result.statusDateTime,
      location: result.location,
      scans: result.scans,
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
