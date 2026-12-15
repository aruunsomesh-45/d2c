import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { DelhiveryError, isValidAwb } from "@/lib/delhivery/track";
import { isShadowfaxAwb, ShadowfaxError } from "@/lib/shadowfax/track";
import { trackCarrierShipment } from "@/lib/tracking/carrier";
import { DEMO_AWB, demoShipment } from "@/lib/tracking/demo";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Public tracking lookup by AWB. Returns only what a customer needs: status, location and scan history. */
export async function GET(req: Request) {
  // Allow a visible tracking page to refresh every 30 seconds within the ten-minute window.
  const limit = checkRateLimit(`track:${clientIp(req)}`, Date.now(), 30);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many lookups. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const awb = new URL(req.url).searchParams.get("awb") ?? "";
  const normalized = awb.trim().toUpperCase();
  if ([DEMO_AWB, "SFDEMO1043"].includes(normalized)) {
    return process.env.NODE_ENV === "development"
      ? NextResponse.json(demoShipment(Date.now(), normalized))
      : NextResponse.json({ found: false, error: "We could not find a shipment with that number." }, { status: 404 });
  }
  if (!isValidAwb(awb) && !isShadowfaxAwb(awb)) {
    return NextResponse.json({ error: "Enter a valid tracking (AWB) number." }, { status: 400 });
  }

  try {
    const result = await trackCarrierShipment(awb.trim());
    if (!result.found) {
      return NextResponse.json({ found: false, awb: awb.trim(), error: "We could not find a shipment with that number." }, { status: 404 });
    }
    return NextResponse.json({
      found: true,
      awb: result.awb,
      status: result.status,
      statusDateTime: result.statusDateTime,
      location: result.location,
      scans: result.scans,
      ...(result.company && {
        company: result.company, statusCode: result.statusCode, estimatedDelivery: result.estimatedDelivery,
        orderReceivedAt: result.orderReceivedAt,
      }),
    });
  } catch (error) {
    if (error instanceof DelhiveryError || error instanceof ShadowfaxError) {
      return NextResponse.json({ error: error.message }, { status: error.retryable ? 503 : 502 });
    }
    console.error("Tracking lookup failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Tracking is unavailable right now." }, { status: 500 });
  }
}
