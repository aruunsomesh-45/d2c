import { describe, it, expect, vi } from "vitest";
import { cleanLocationName, geocodeLocation } from "@/lib/geo/geocode";

describe("cleanLocationName", () => {
  it("turns a Delhivery hub name into a searchable place", () => {
    expect(cleanLocationName("Chennai_Hub (Tamil Nadu)")).toBe("Chennai Hub, Tamil Nadu, India");
  });

  it("does not add India twice", () => {
    expect(cleanLocationName("Pune (Maharashtra, India)")).toBe("Pune, Maharashtra, India");
  });

  it("returns an empty string for nothing usable", () => {
    expect(cleanLocationName("   ")).toBe("");
  });
});

describe("geocodeLocation", () => {
  it("returns coordinates from OpenStreetMap and identifies the app", async () => {
    const f = vi.fn(async () => Response.json([{ lat: "13.0827", lon: "80.2707" }]));
    const p = await geocodeLocation("Chennai_Hub (Tamil Nadu)", f as never);
    expect(p).toMatchObject({ lat: 13.0827, lon: 80.2707 });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("nominatim.openstreetmap.org");
    expect(url).toContain("countrycodes=in");
    expect((init.headers as Record<string, string>)["User-Agent"]).toMatch(/JuztMirrors/);
  });

  it("answers from the cache on the second request for the same place", async () => {
    const f = vi.fn(async () => Response.json([{ lat: "12.9716", lon: "77.5946" }]));
    await geocodeLocation("Bengaluru_East (Karnataka)", f as never);
    await geocodeLocation("Bengaluru_East (Karnataka)", f as never);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("returns null for a place that cannot be found", async () => {
    const f = vi.fn(async () => Response.json([]));
    expect(await geocodeLocation("Nowhere_Zzz (Atlantis)", f as never)).toBeNull();
  });

  it("does not cache a failed lookup, so it is retried", async () => {
    const f = vi.fn(async () => new Response("busy", { status: 503 }));
    expect(await geocodeLocation("Mumbai_Hub (Maharashtra)", f as never)).toBeNull();
    const ok = vi.fn(async () => Response.json([{ lat: "19.076", lon: "72.8777" }]));
    expect(await geocodeLocation("Mumbai_Hub (Maharashtra)", ok as never)).toMatchObject({ lat: 19.076 });
    expect(ok).toHaveBeenCalledTimes(1);
  });
});
