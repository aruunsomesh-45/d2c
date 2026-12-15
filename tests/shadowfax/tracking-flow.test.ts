import { afterEach, expect, it, vi } from "vitest";
import { GET as getTracking } from "@/app/api/track/route";
import { GET as getMap } from "@/app/api/track/map/route";
import { buildMilestones, trackingEnded } from "@/lib/tracking/milestones";

const awb = "SF1234567890";
const bengaluru = { status_id: "picked", status: "Picked Up", location: "Bengaluru Dispatch Hub", created: "2026-12-14T10:00:00Z" };
const chennai = { status_id: "recd_at_fwd_hub", status: "Received At Forward Hub", location: "Chennai Forward Hub", created: "2026-12-14T13:00:00Z" };
const outForDelivery = { status_id: "ofd", status: "Out For Delivery", location: "", created: "2026-12-14T16:00:00Z" };
const delivery = { status_id: "delivered", status: "Delivered", location: chennai.location, created: "2026-12-14T17:00:00Z" };

function snapshot(scans: Array<typeof bengaluru>) {
  const latest = scans.at(-1);
  return Response.json({
    message: "Success",
    order_details: {
      awb_number: awb, order_date: "2026-12-14", promised_delivery_date: "2026-12-15",
      status: latest?.status_id ?? "new", status_display: latest?.status ?? "Booked",
      delivery_details: { address_line_1: "private-address-fixture" },
    },
    tracking_details: scans,
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("follows the same AWB from booking to delivery and moves the map pin when a new hub is scanned", async () => {
  vi.stubEnv("SHADOWFAX_API_TOKEN", "tracking-fixture-token");
  vi.stubEnv("SHADOWFAX_BASE_URL", "https://dale.staging.shadowfax.in/api");
  const responses = [
    snapshot([]), snapshot([bengaluru]), new Response(null, { status: 503 }),
    snapshot([bengaluru, chennai]), snapshot([bengaluru, chennai, outForDelivery]),
    snapshot([bengaluru, chennai, outForDelivery, delivery]),
  ];
  const fetchMock = vi.fn<typeof fetch>(async (input) => {
    const url = new URL(input.toString());
    if (url.hostname === "dale.staging.shadowfax.in") {
      expect(url.pathname).toBe(`/api/v4/clients/orders/${awb}/track/`);
      const response = responses.shift();
      if (!response) throw new Error("Unexpected carrier lookup");
      return response;
    }
    expect(url.hostname).toBe("nominatim.openstreetmap.org");
    if (url.searchParams.get("q")?.includes(bengaluru.location)) return Response.json([{ lat: "12.9716", lon: "77.5946" }]);
    if (url.searchParams.get("q")?.includes(chennai.location)) return Response.json([{ lat: "13.0827", lon: "80.2707" }]);
    throw new Error("Unexpected map location");
  });
  vi.stubGlobal("fetch", fetchMock);

  const refresh = () => getTracking(new Request(`https://store.example/api/track?awb=${awb}`));
  const map = async (place: string) => {
    const response = await getMap(new Request(`https://store.example/api/track/map?places=${encodeURIComponent(place)}`));
    expect(response.status).toBe(200);
    return response.json();
  };

  const booked = await (await refresh()).json();
  expect(booked).toMatchObject({ found: true, location: "", scans: [], estimatedDelivery: "2026-12-15" });
  expect(buildMilestones(booked)[0]).toMatchObject({ label: "Order received", current: true });

  const dispatched = await (await refresh()).json();
  expect(buildMilestones(dispatched).find((step) => step.current)?.label).toBe("Dispatched");
  expect(await map(dispatched.location)).toEqual({ points: [{ name: bengaluru.location, lat: 12.9716, lon: 77.5946 }] });

  expect((await refresh()).status).toBe(503);

  const inTransit = await (await refresh()).json();
  expect(inTransit.scans.map((scan: { location: string }) => scan.location)).toEqual([chennai.location, bengaluru.location]);
  expect(buildMilestones(inTransit)[1]).toMatchObject({ label: "Order packed", unrecorded: true });
  expect(buildMilestones(inTransit).find((step) => step.current)?.label).toBe("In transit");
  expect(await map(inTransit.location)).toEqual({ points: [{ name: chennai.location, lat: 13.0827, lon: 80.2707 }] });

  const out = await (await refresh()).json();
  expect(buildMilestones(out).find((step) => step.current)?.label).toBe("Out for delivery");
  expect(out.location).toBe(chennai.location);
  expect(trackingEnded(out.statusCode)).toBe(false);

  const delivered = await (await refresh()).json();
  expect(buildMilestones(delivered).find((step) => step.current)?.label).toBe("Delivered");
  expect(trackingEnded(delivered.statusCode)).toBe(true);
  expect(JSON.stringify(delivered)).not.toContain("private-address-fixture");

  const carrierCalls = fetchMock.mock.calls.filter(([url]) => url.toString().includes("shadowfax.in"));
  expect(carrierCalls).toHaveLength(6);
  for (const [, options] of carrierCalls) {
    expect(options).toMatchObject({ method: "GET", cache: "no-store", headers: { Authorization: "Token tracking-fixture-token" } });
  }
}, 10_000);
