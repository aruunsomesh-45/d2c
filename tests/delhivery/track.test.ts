import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { buildTrackingUrl, parseTrackingResponse, trackShipment, isValidAwb, DelhiveryError } from "@/lib/delhivery/track";

const sample = {
  ShipmentData: [
    {
      Shipment: {
        AWB: "1234567890",
        Status: { Status: "In Transit", StatusCode: "IT", StatusDateTime: "2026-12-01T10:00:00", StatusLocation: "Chennai_Hub (Tamil Nadu)" },
        Scans: [
          { ScanDetail: { ScanDateTime: "2026-11-30T08:00:00", ScannedLocation: "Bengaluru_East (Karnataka)", Scan: "Picked Up", Instructions: "" } },
          { ScanDetail: { ScanDateTime: "2026-12-01T10:00:00", ScannedLocation: "Chennai_Hub (Tamil Nadu)", Scan: "In Transit", Instructions: "Shipment in transit" } },
        ],
      },
    },
  ],
};

describe("isValidAwb", () => {
  it("accepts a plausible AWB and rejects junk", () => {
    expect(isValidAwb("1234567890")).toBe(true);
    expect(isValidAwb("12 34")).toBe(false);
    expect(isValidAwb("abc")).toBe(false);
    expect(isValidAwb("1234567890123456789012345")).toBe(false);
  });
});

describe("buildTrackingUrl", () => {
  it("keeps credentials out of the tracking URL", () => {
    const url = new URL(buildTrackingUrl("1234567890", { DELHIVERY_API_TOKEN: "tok", DELHIVERY_BASE_URL: "https://staging-express.delhivery.com" } as never));
    expect(url.origin).toBe("https://staging-express.delhivery.com");
    expect(url.pathname).toBe("/api/v1/packages/json/");
    expect(url.searchParams.get("waybill")).toBe("1234567890");
    expect(url.searchParams.has("token")).toBe(false);
  });
});

describe("parseTrackingResponse", () => {
  it("returns the current status and the scans, newest first", () => {
    const r = parseTrackingResponse(sample, "1234567890");
    expect(r).toMatchObject({ found: true, awb: "1234567890", status: "In Transit", location: "Chennai_Hub (Tamil Nadu)" });
    expect(r.scans.map((s) => s.status)).toEqual(["In Transit", "Picked Up"]);
  });

  it("reports not found for an empty shipment list", () => {
    expect(parseTrackingResponse({ ShipmentData: [] }, "1234567890").found).toBe(false);
  });

  it("throws (not a guess) on an error payload", () => {
    expect(() => parseTrackingResponse({ Error: "parameter waybill is required" }, "x")).toThrow(DelhiveryError);
  });

  it("throws on an unexpected shape", () => {
    expect(() => parseTrackingResponse({ foo: 1 }, "x")).toThrow(DelhiveryError);
  });
});

describe("trackShipment", () => {
  beforeEach(() => {
    process.env.DELHIVERY_API_TOKEN = "tok";
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.DELHIVERY_API_TOKEN;
  });

  it("uses only authenticated GET requests during concurrent tracking refreshes", async () => {
    const f = vi.fn(async () => Response.json(sample));
    await Promise.all(Array.from({ length: 5 }, () => trackShipment("1234567890", f)));
    expect(f).toHaveBeenCalledTimes(5);
    for (const call of f.mock.calls) expect(call).toEqual([
      "https://track.delhivery.com/api/v1/packages/json/?waybill=1234567890",
      expect.objectContaining({ method: "GET", redirect: "error", headers: expect.objectContaining({ Authorization: "Token tok" }) }),
    ]);
  });

  it("rejects mixed parcels and mismatched waybills", () => {
    expect(() => parseTrackingResponse(sample, "9999999999")).toThrow(DelhiveryError);
    expect(() => parseTrackingResponse({ ShipmentData: [...sample.ShipmentData, ...sample.ShipmentData] }, "1234567890")).toThrow(DelhiveryError);
  });

  it("never forwards credentials to an alternate host or shipment creation endpoint", () => {
    for (const path of ["https://example.org/api/v1/packages/json/", "/api/cmu/create.json"]) {
      expect(() => buildTrackingUrl("1234567890", { DELHIVERY_TRACK_PATH: path } as never)).toThrow(DelhiveryError);
    }
  });

  it("redacts courier errors and private notes", () => {
    expect(() => parseTrackingResponse({ Error: "private data" }, "1234567890")).toThrow("The courier rejected this tracking request");
    expect(parseTrackingResponse(sample, "1234567890").scans[0].instructions).toBe("");
  });

  it("returns the parsed shipment on success", async () => {
    const f = vi.fn(async () => Response.json(sample));
    const r = await trackShipment("1234567890", f as never);
    expect(r.found).toBe(true);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("refuses to call the courier without a token", async () => {
    delete process.env.DELHIVERY_API_TOKEN;
    await expect(trackShipment("1234567890", vi.fn() as never)).rejects.toMatchObject({ retryable: false });
  });

  it("treats a 401 as a configuration problem, not retryable", async () => {
    await expect(trackShipment("1234567890", (async () => new Response("no", { status: 401 })) as never)).rejects.toMatchObject({ retryable: false });
  });

  it("treats a 503 as temporary and retryable", async () => {
    await expect(trackShipment("1234567890", (async () => new Response("busy", { status: 503 })) as never)).rejects.toMatchObject({ retryable: true });
  });
});
