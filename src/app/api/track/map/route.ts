import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { geocodeLocation } from "@/lib/geo/geocode";
import { demoMapPoint } from "@/lib/tracking/demo";

export const dynamic = "force-dynamic";

const MAX_PLACES = 10;

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/**
 * Coordinates for the locations on a shipment's scan history, in the order given. Locations that cannot be found
 * are left out, so the map shows only the points it knows.
 */
export async function GET(req: Request) {
  const limit = checkRateLimit(`track-map:${clientIp(req)}`, Date.now());
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  }

  const raw = new URL(req.url).searchParams.get("places") ?? "";
  const places = [...new Set(raw.split("|").map((p) => p.trim()).filter((p) => p.length > 0 && p.length <= 120))].slice(0, MAX_PLACES);
  if (places.length === 0) return NextResponse.json({ points: [] });

  const points = [];
  for (const place of places) {
    const point = process.env.NODE_ENV === "development" && place === demoMapPoint.name
      ? demoMapPoint
      : await geocodeLocation(place);
    if (point) points.push(point);
  }
  return NextResponse.json({ points });
}
