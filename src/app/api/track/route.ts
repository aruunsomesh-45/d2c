import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { DelhiveryError, isValidAwb, trackShipment } from "@/lib/delhivery/track";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Public tracking lookup by AWB. Returns only what a customer needs: status, location and scan history. */
export async function GET(req: Request) {
  const limit = checkRateLimit(`track:${clientIp(req)}`, Date.now());
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many lookups. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const awb = new URL(req.url).searchParams.get("awb") ?? "";
  if (!isValidAwb(awb)) {
    return NextResponse.json({ error: "Enter a valid tracking (AWB) number." }, { status: 400 });
  }

  try {
    const result = await trackShipment(awb.trim());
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
    });
  } catch (error) {
    if (error instanceof DelhiveryError) {
      return NextResponse.json({ error: error.message }, { status: error.retryable ? 503 : 502 });
    }
    console.error("Tracking lookup failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Tracking is unavailable right now." }, { status: 500 });
  }
}
