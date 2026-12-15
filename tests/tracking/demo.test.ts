import { afterEach, expect, it, vi } from "vitest";
import { GET as tracking } from "@/app/api/track/route";
import { GET as map } from "@/app/api/track/map/route";
import { buildMilestones } from "@/lib/tracking/milestones";

afterEach(() => vi.unstubAllEnvs());

const demo = () => tracking(new Request("http://localhost/api/track?awb=SFDEMO1042"));

it("returns the demo timeline and map pin without carrier credentials in development", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("SHADOWFAX_API_TOKEN", "");
  const response = await demo();
  expect(response.status).toBe(200);
  const shipment = await response.json();
  expect(shipment.demoOrder).toBe("JM-DEMO-1042");
  const steps = buildMilestones(shipment);
  expect(steps[1]).toMatchObject({ label: "Order packed", reached: true });
  expect(steps[4]).toMatchObject({ label: "Out for delivery", current: true });
  const point = await map(new Request(`http://localhost/api/track/map?places=${encodeURIComponent(shipment.location)}`));
  expect(await point.json()).toMatchObject({ points: [{ name: shipment.location, lat: 13.0827, lon: 80.2707 }] });
});

it("rejects the demo AWB in production", async () => {
  vi.stubEnv("NODE_ENV", "production");
  expect((await demo()).status).toBe(404);
});
