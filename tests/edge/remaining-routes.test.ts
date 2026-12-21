import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { POST as revalidate } from "@/app/api/revalidate/route";
import { POST as shippingInfo } from "@/app/api/razorpay/shipping-info/route";
import { GET as track } from "@/app/api/track/route";
import { GET as map } from "@/app/api/track/map/route";
import { POST as review } from "@/app/api/reviews/route";
import { DelhiveryError, trackShipment } from "@/lib/delhivery/track";
import { geocodeLocation } from "@/lib/geo/geocode";
import { submitPendingReview } from "@/lib/testimonials/testimonialService";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/delhivery/track", async (original) => ({
  ...await original<typeof import("@/lib/delhivery/track")>(), trackShipment: vi.fn(),
}));
vi.mock("@/lib/geo/geocode", () => ({ geocodeLocation: vi.fn() }));
vi.mock("@/lib/testimonials/testimonialService", () => ({ submitPendingReview: vi.fn() }));

let uniqueIp = 0;
const request = (path: string, body?: string, ip = `192.0.2.${++uniqueIp}`) =>
  new NextRequest("http://localhost/api/" + path, {
    method: body === undefined ? "GET" : "POST", body, headers: { "x-real-ip": ip },
  });

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("authorizes revalidation, scopes it to storefront paths, and hides errors", async () => {
  const secret = "fixture-revalidation-secret";
  vi.stubEnv("REVALIDATION_SECRET_TOKEN", undefined);
  expect((await revalidate(request("revalidate?secret=" + secret, ""))).status).toBe(401);
  vi.stubEnv("REVALIDATION_SECRET_TOKEN", secret);
  expect((await revalidate(request("revalidate", ""))).status).toBe(401);
  expect((await revalidate(request("revalidate?secret=wrong", ""))).status).toBe(401);
  expect(revalidatePath).not.toHaveBeenCalled();
  const res = await revalidate(request("revalidate?secret=" + secret, ""));
  expect(await res.json()).toEqual({ revalidated: true, timestamp: expect.any(String) });
  expect(vi.mocked(revalidatePath).mock.calls).toEqual([["/"], ["/collections/[handle]", "page"], ["/products/[handle]", "page"], ["/blogs"], ["/blogs/[handle]", "page"], ["/sitemap.xml"]]);
  vi.mocked(revalidatePath).mockImplementationOnce(() => { throw new Error(secret); });
  const failed = await revalidate(request("revalidate?secret=" + secret, ""));
  expect(failed.status).toBe(500);
  expect(await failed.json()).toEqual({ message: "Error revalidating" });
});

it("validates the shipping batch size and returns payment-free delivery options only for serviceable addresses", async () => {
  const addresses = Array.from({ length: 10 }, (_, i) => ({
    id: String(i), zipcode: i === 2 ? "000000" : "600001", country: i === 1 ? "US" : "in", ignored: "private",
  }));
  for (const body of ["{", "{}", '{"addresses":[]}', JSON.stringify({ addresses: [...addresses, addresses[0]] })]) {
    expect((await shippingInfo(request("razorpay/shipping-info", body))).status).toBe(400);
  }
  const result = await shippingInfo(request("razorpay/shipping-info", JSON.stringify({ addresses })));
  const json = await result.json();
  expect(json.addresses).toHaveLength(10);
  expect(json.addresses[0]).toMatchObject({ id: "0", shipping_methods: [{ shipping_fee: 0, cod: false, serviceable: true }] });
  expect(json.addresses[1].shipping_methods[0].serviceable).toBe(false);
  expect(json.addresses[2].shipping_methods[0].serviceable).toBe(false);
  expect(json.addresses[0]).not.toHaveProperty("ignored");
  expect(await (await shippingInfo(request("razorpay/shipping-info", '{"addresses":[null,{}]}'))).json()).toEqual({ addresses: [] });
});

it("validates AWBs, returns only public tracking fields, and distinguishes provider failures", async () => {
  expect((await track(request("track"))).status).toBe(400);
  expect(trackShipment).not.toHaveBeenCalled();
  const awb = "123456789012";
  const path = "track?awb=%20" + awb + "%20";
  const shipment = { found: true, awb, status: "In Transit", statusDateTime: "", location: "Chennai", scans: [] };
  vi.mocked(trackShipment).mockResolvedValueOnce({ ...shipment, statusCode: "IT", ...{ credentials: "fixture-secret" } });
  expect(await (await track(request(path))).json()).toEqual({ ...shipment, company: "Delhivery", statusCode: "IT" });
  expect(trackShipment).toHaveBeenCalledWith(awb);
  vi.mocked(trackShipment).mockResolvedValueOnce({ ...shipment, found: false, statusCode: "" });
  expect((await track(request(path))).status).toBe(404);
  for (const [retryable, status] of [[true, 503], [false, 502]] as const) {
    vi.mocked(trackShipment).mockRejectedValueOnce(new DelhiveryError("Provider unavailable", retryable));
    expect((await track(request(path))).status).toBe(status);
  }
  vi.mocked(trackShipment).mockRejectedValueOnce(new Error("fixture-secret"));
  const failed = await track(request(path));
  expect(failed.status).toBe(500);
  expect(await failed.json()).toEqual({ error: "Tracking is unavailable right now." });
});

it("geocodes at most ten unique bounded locations, omits misses, and rate limits repeated lookups", async () => {
  const names = Array.from({ length: 11 }, (_, i) => "Place " + i);
  const point = { lat: 13, lon: 80, name: names[1] };
  vi.mocked(geocodeLocation).mockResolvedValue(null).mockResolvedValueOnce(null).mockResolvedValueOnce(point);
  expect(await (await map(request("track/map"))).json()).toEqual({ points: [] });
  const places = ["", " " + names[0], names[0], "x".repeat(121), ...names.slice(1)].join("|");
  expect(await (await map(request("track/map?places=" + encodeURIComponent(places)))).json()).toEqual({ points: [point] });
  expect(vi.mocked(geocodeLocation).mock.calls.flat()).toEqual(names.slice(0, 10));
  for (let i = 0; i < 5; i++) await map(request("track/map", undefined, "203.0.113.9"));
  const blocked = await map(request("track/map", undefined, "203.0.113.9"));
  expect(blocked.status).toBe(429);
  expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
});

it("requires a complete review, returns the moderation reference, and handles persistence failure", async () => {
  const data = { reviewTitle: "Good mirror", reviewContent: "Sharp reflection", productHandle: "convex" };
  expect((await review(request("reviews", JSON.stringify({ ...data, reviewTitle: " " })))).status).toBe(400);
  expect(submitPendingReview).not.toHaveBeenCalled();
  vi.mocked(submitPendingReview).mockResolvedValueOnce({ success: true, id: "rev_1" });
  expect(await (await review(request("reviews", JSON.stringify(data)))).json()).toMatchObject({ success: true, id: "rev_1" });
  vi.mocked(submitPendingReview).mockRejectedValueOnce(new Error("Unable to record review. Please try again."));
  const failed = await review(request("reviews", JSON.stringify(data)));
  expect(failed.status).toBe(500);
  expect(await failed.json()).toEqual({ error: "Unable to record review. Please try again." });
  const ip = "203.0.113.10";
  for (let i = 0; i < 5; i++) expect((await review(request("reviews", "{}", ip))).status).toBe(400);
  expect((await review(request("reviews", "{}", ip))).status).toBe(429);
});
