import { describe, expect, it } from "vitest";
import { buildMilestones, milestoneIndex, trackingEnded } from "@/lib/tracking/milestones";
import { candidatesFor } from "@/lib/geo/geocode";

describe("public shipment tracking", () => {
  it("shows a recorded handoff and leaves missing packing data unconfirmed", () => {
    const timeline = buildMilestones({
      statusCode: "recd_at_fwd_hub", status: "Received At Forward Hub", orderReceivedAt: "2026-12-14",
      scans: [
        { status: "Received at hub", statusCode: "recd_at_fwd_hub", dateTime: "2026-12-16T18:00:00Z", location: "Chennai Hub", instructions: "" },
        { status: "Picked Up", statusCode: "picked", dateTime: "2026-12-15T18:00:00Z", location: "Bengaluru Hub", instructions: "" },
      ],
    });
    expect(timeline[0]).toMatchObject({ label: "Order received", reached: true, date: "2026-12-14" });
    expect(timeline[1]).toMatchObject({ label: "Order packed", reached: false, unrecorded: true });
    expect(timeline[2]).toMatchObject({ label: "Dispatched", reached: true, location: "Bengaluru Hub" });
    expect(timeline[3]).toMatchObject({ label: "In transit", current: true, location: "Chennai Hub" });
    expect(timeline[5]).toMatchObject({ label: "Delivered", reached: false });
  });

  it("leaves a delivery exception open for future updates", () => {
    expect(milestoneIndex("delivery attempt failed")).toBe(-1);
    expect(trackingEnded("delivery attempt failed")).toBe(false);
    expect(trackingEnded("delivered")).toBe(true);
  });

  it("tries a city-level map pin after a named Delhivery hub", () => {
    expect(candidatesFor("BANGALORE HUB")).toEqual(["BANGALORE HUB, India", "BANGALORE, India"]);
  });
});
import { parseTrackingResponse } from "@/lib/delhivery/track";

it("distinguishes dispatch at pickup from last-mile dispatch and preserves Shopify order time", () => {
  const pickup = "2026-12-21T16:45:44";
  const scan = (Scan: string, StatusCode: string, ScanDateTime: string) => ({
    ScanDetail: { Scan, StatusCode, ScanDateTime, ScannedLocation: "Chennai_Potheri_D (Tamil Nadu)" },
  });
  const result = parseTrackingResponse({ ShipmentData: [{ Shipment: {
    PickUpDate: pickup, Status: { Status: "Delivered" },
    Scans: [scan("Manifested", "X-UCI", "2026-12-21T13:00:00"), scan("In Transit", "X-PPOM", pickup),
      scan("Dispatched", "X-DDD3FD", "2026-12-22T15:15:36"), scan("Delivered", "EOD-38", "2026-12-22T16:30:26")],
  } }] }, "1234567890");
  const steps = buildMilestones({ ...result, orderReceivedAt: "2026-12-18T14:26:00Z" });
  expect(steps[0].date).toBe("2026-12-18T14:26:00Z");
  expect(steps[1]).toMatchObject({ reached: true, inferredPacking: true, date: "" });
  expect(steps[2].date).toBe(pickup);
  expect(steps[4].date).toBe("2026-12-22T15:15:36");
  expect(steps[5].current).toBe(true);
  expect(candidatesFor(result.scans[0].location)[0]).toBe("Potheri, Tamil Nadu, India");
});
