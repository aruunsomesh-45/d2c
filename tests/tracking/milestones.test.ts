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

  it("tries a city-level map pin after a named Shadowfax hub", () => {
    expect(candidatesFor("BANGALORE HUB")).toEqual(["BANGALORE HUB, India", "BANGALORE, India"]);
  });
});
