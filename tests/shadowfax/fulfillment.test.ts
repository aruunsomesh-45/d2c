import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adminGraphql } from "@/lib/shopify/admin";
import { POST } from "@/app/api/webhooks/shadowfax/route";
import { fulfillmentStatus } from "@/lib/shadowfax/fulfillment";

vi.mock("@/lib/shopify/admin", () => ({ adminGraphql: vi.fn() }));
const graphql = vi.mocked(adminGraphql);
const awb = "SF1234567890";
const eventTimestamp = "2026-12-14T18:45:00+05:30";
const happenedAt = "2026-12-14T13:15:00.000Z";
const event = { awb_number: awb, order_id: "JM-123", event: "ofd", event_timestamp: eventTimestamp, type: "FWD" };

function webhook(payload: object = event, authorization = "Bearer test-secret") {
  return POST(new Request("https://store.example/api/webhooks/shadowfax", {
    method: "POST", headers: { authorization }, body: JSON.stringify(payload),
  }));
}

const order = {
  cancelledAt: null, booking: { value: awb, compareDigest: "digest" }, fulfillments: [],
  fulfillmentOrders: { pageInfo: { hasNextPage: false }, nodes: [
    { id: "fulfillment-order-1", status: "OPEN", assignedLocation: { location: { id: "location-1" } } },
  ] },
};

beforeEach(() => {
  graphql.mockReset();
  vi.stubEnv("SHADOWFAX_WEBHOOK_SECRET", "test-secret");
});
afterEach(() => vi.unstubAllEnvs());

describe("Shadowfax fulfillment callbacks", () => {
  it("authenticates before accessing Shopify and ignores unsupported statuses", async () => {
    expect((await webhook(event, "Bearer wrong")).status).toBe(401);
    expect(await (await webhook({ ...event, event: "new" })).json()).toMatchObject({ action: "ignored" });
    expect((await webhook({ ...event, event_timestamp: "invalid" })).status).toBe(400);
    expect(graphql).not.toHaveBeenCalled();
  });

  it.each([
    ["picked", "CARRIER_PICKED_UP"], ["dispatched", "CARRIER_PICKED_UP"], ["recd_at_fwd_hub", "IN_TRANSIT"],
    ["in_transit", "IN_TRANSIT"], ["out_for_delivery", "OUT_FOR_DELIVERY"], ["delivered", "DELIVERED"],
    ["__proto__", null],
  ])("maps %s to %s", (code, expected) => {
    expect(fulfillmentStatus(code)).toBe(expected);
  });

  it("creates a fulfillment with the matching AWB then records the carrier milestone", async () => {
    graphql.mockResolvedValueOnce({ order })
      .mockResolvedValueOnce({ metafieldsSet: { metafields: [{ value: "lease", compareDigest: "locked" }], userErrors: [] } })
      .mockResolvedValueOnce({ fulfillmentCreate: { fulfillment: { id: "fulfillment-1" } } })
      .mockResolvedValueOnce({ fulfillmentEventCreate: { fulfillmentEvent: { id: "event-1" } } })
      .mockResolvedValueOnce({ metafieldsSet: { metafields: [{ value: "idle", compareDigest: "released" }], userErrors: [] } });
    expect(await (await webhook()).json()).toMatchObject({ action: "synced" });
    expect(graphql.mock.calls[2][1]).toMatchObject({ fulfillment: { trackingInfo: { company: "Shadowfax", number: awb } } });
    expect(graphql.mock.calls[3][1]).toMatchObject({ event: { fulfillmentId: "fulfillment-1", status: "OUT_FOR_DELIVERY", happenedAt } });
  });

  it("returns a retryable response when a concurrent callback already holds the lock", async () => {
    graphql.mockResolvedValueOnce({ order })
      .mockResolvedValueOnce({ metafieldsSet: { metafields: null, userErrors: [{ code: "STALE_OBJECT" }] } });
    const response = await webhook();
    expect(response.status).toBe(503);
    expect(graphql).toHaveBeenCalledTimes(2);
  });

  it("does not apply a replayed event or update a different AWB", async () => {
    graphql.mockResolvedValueOnce({ order: { ...order, fulfillments: [{
      id: "fulfillment-1", status: "SUCCESS", trackingInfo: [{ number: awb }],
      events: { nodes: [{ status: "OUT_FOR_DELIVERY", happenedAt }] },
    }] } }).mockResolvedValueOnce({ order });
    expect(await (await webhook()).json()).toMatchObject({ action: "duplicate" });
    expect(await (await webhook({ ...event, awb_number: "SF9999999999" })).json()).toMatchObject({ action: "ignored" });
    expect(graphql).toHaveBeenCalledTimes(2);
  });
});
