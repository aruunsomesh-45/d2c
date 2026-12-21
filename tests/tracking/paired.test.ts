import { expect, it, vi } from "vitest";
import { adminGraphql } from "@/lib/shopify/admin";
import { DelhiveryError } from "@/lib/delhivery/track";
import { trackCarrierShipment } from "@/lib/tracking/carrier";
import { pairedTracking } from "@/lib/tracking/paired";

vi.mock("@/lib/shopify/admin", () => ({ adminGraphql: vi.fn() }));
vi.mock("@/lib/tracking/carrier", () => ({ trackCarrierShipment: vi.fn() }));

const parcel = {
  status: "SUCCESS", displayStatus: "IN_TRANSIT",
  trackingInfo: [{ company: "Delhivery", number: "123456789" }],
  events: { nodes: [
    { status: "IN_TRANSIT", city: "Chennai", happenedAt: "2026-01-03" },
    { status: "IN_TRANSIT", city: "Mumbai", happenedAt: "2026-01-04" },
  ] },
};
function mockOrder(overrides = {}) {
  vi.mocked(adminGraphql).mockResolvedValueOnce({ orders: { nodes: [{ name: "#1010", fulfillments: [parcel], ...overrides }] } });
}
it("blocks mismatches, cancelled orders and failed fulfillments before calling the carrier", async () => {
  vi.clearAllMocks();
  for (const change of [{ name: "#1011" }, { cancelledAt: "2026-01-01" }, { fulfillments: [{ ...parcel, status: "FAILURE" }] }]) {
    mockOrder(change);
    expect(await pairedTracking("1010", "123456789")).toBeNull();
  }
  mockOrder();
  expect(await pairedTracking("1010", "987654321")).toBeNull();
  expect(trackCarrierShipment).not.toHaveBeenCalled();
});
it("uses the newest Shopify scan on carrier outage and omits ambiguous multi-package locations", async () => {
  vi.mocked(trackCarrierShipment).mockRejectedValue(new DelhiveryError("busy", true));
  mockOrder();
  const result = await pairedTracking("1010", "123456789");
  expect(result?.scans[0].location).toBe("Mumbai");
  mockOrder({ fulfillments: [{ ...parcel, trackingInfo: [...parcel.trackingInfo, { number: "999999999" }] }] });
  expect((await pairedTracking("1010", "123456789"))?.scans).toEqual([]);
});
it("uses the matched waybill for a split shipment without returning the other number", async () => {
  mockOrder({ fulfillments: [{ ...parcel, trackingInfo: [{ number: "999999999" }] }, parcel] });
  vi.mocked(trackCarrierShipment).mockResolvedValueOnce({ found: true, status: "Delivered", scans: [] } as never);
  const result = await pairedTracking("1010", "123456789");
  expect(result).toMatchObject({ source: "Delhivery", status: "Delivered", awb: "123456789" });
  expect(JSON.stringify(result)).not.toContain("999999999");
});
