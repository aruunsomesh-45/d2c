import { createHash, timingSafeEqual } from "node:crypto";
import { fulfillmentStatus, syncShadowfaxUpdate } from "@/lib/shadowfax/fulfillment";
import { field, isShadowfaxAwb, record } from "@/lib/shadowfax/track";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const secret = process.env.SHADOWFAX_WEBHOOK_SECRET?.trim();
  if (!secret) return Response.json({ error: "Webhook not configured" }, { status: 503 });
  const hash = (value: string) => createHash("sha256").update(value).digest();
  if (!timingSafeEqual(hash(req.headers.get("authorization") ?? ""), hash(`Bearer ${secret}`))) {
    return Response.json({ error: "Invalid authorization" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = record(await req.json());
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const awb = field(payload.awb_number).toUpperCase();
  const reference = /^JM-(\d+)$/.exec(field(payload.order_id));
  const providerEvent = field(payload.event) || field(payload.status);
  const status = fulfillmentStatus(providerEvent);
  const timestamp = Date.parse(field(payload.event_timestamp));
  const leg = field(payload.type).toUpperCase();
  if ((leg && leg !== "FWD") || (!reference && field(payload.order_id)) || (providerEvent && !status)) {
    return Response.json({ received: true, action: "ignored" });
  }
  if (!reference || !status || !isShadowfaxAwb(awb) || !Number.isFinite(timestamp)) {
    return Response.json({ error: "Invalid shipment update" }, { status: 400 });
  }
  try {
    const action = await syncShadowfaxUpdate({
      shopifyOrderId: `gid://shopify/Order/${reference[1]}`,
      awb, status, happenedAt: new Date(timestamp).toISOString(),
      location: field(payload.current_location).slice(0, 120),
    });
    return Response.json({ received: true, action });
  } catch {
    console.error("Could not sync Shadowfax shipment update", { awb, status });
    return Response.json({ error: "Could not sync shipment update" }, { status: 503 });
  }
}
