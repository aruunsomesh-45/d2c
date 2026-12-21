import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/shopify/admin", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/shopify/admin")>()),
  adminGraphql: vi.fn(),
}));
vi.mock("@/lib/delhivery/track", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/delhivery/track")>()),
  trackShipment: vi.fn(),
}));

import { adminGraphql, ShopifyAdminError } from "@/lib/shopify/admin";
import { DelhiveryError, trackShipment } from "@/lib/delhivery/track";
import { isPlausibleEmail, lookupOrderShipments, normaliseOrderNumber } from "@/lib/tracking/orderTracking";
import { POST } from "@/app/api/track/order/route";

const order = (overrides: Partial<{ email: string | null; fulfillments: unknown[] }> = {}) => ({
  orders: {
    nodes: [
      {
        name: "#1042",
        email: overrides.email === undefined ? "asha@example.com" : overrides.email,
        fulfillments: overrides.fulfillments ?? [],
      },
    ],
  },
});

const shipped = (numbers: string[]) => [
  { trackingInfo: numbers.map((n) => ({ number: n, company: "Delhivery" })) },
];

let ipCounter = 0;
const post = (body: unknown) =>
  POST(
    new Request("http://localhost/api/track/order", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": `203.0.113.${++ipCounter}` },
      body: JSON.stringify(body),
    })
  );

beforeEach(() => {
  vi.mocked(adminGraphql).mockReset();
  vi.mocked(trackShipment).mockReset();
});

describe("input rules", () => {
  it("accepts an order number with or without #, and rejects anything else", () => {
    expect(normaliseOrderNumber("#1042")).toBe("1042");
    expect(normaliseOrderNumber(" 1042 ")).toBe("1042");
    expect(normaliseOrderNumber("12")).toBeNull();
    expect(normaliseOrderNumber("1042 OR name:*")).toBeNull();
    expect(normaliseOrderNumber("")).toBeNull();
  });

  it("accepts a normal email and rejects malformed ones", () => {
    expect(isPlausibleEmail("asha@example.com")).toBe(true);
    expect(isPlausibleEmail("asha@example")).toBe(false);
    expect(isPlausibleEmail("asha example@x.com")).toBe(false);
  });
});

describe("lookupOrderShipments", () => {
  it("searches only by the cleaned order number", async () => {
    vi.mocked(adminGraphql).mockResolvedValue(order({ fulfillments: [] }) as never);
    await lookupOrderShipments("#1042", "asha@example.com");
    expect(vi.mocked(adminGraphql).mock.calls[0][1]).toEqual({ q: "name:1042" });
  });

  it("returns not_found when no order matches", async () => {
    vi.mocked(adminGraphql).mockResolvedValue({ orders: { nodes: [] } } as never);
    expect(await lookupOrderShipments("1042", "asha@example.com")).toEqual({ state: "not_found" });
  });

  it("returns the same not_found for a wrong email, so the page cannot confirm an order exists", async () => {
    vi.mocked(adminGraphql).mockResolvedValue(order({ fulfillments: shipped(["123456789"]) }) as never);
    expect(await lookupOrderShipments("1042", "someone.else@example.com")).toEqual({ state: "not_found" });
  });

  it("matches the email regardless of case and spaces", async () => {
    vi.mocked(adminGraphql).mockResolvedValue(order({ fulfillments: shipped(["123456789"]) }) as never);
    const r = await lookupOrderShipments("1042", "  ASHA@Example.com ");
    expect(r.state).toBe("shipped");
  });

  it("refuses an order that has no email on record", async () => {
    vi.mocked(adminGraphql).mockResolvedValue(order({ email: null }) as never);
    expect(await lookupOrderShipments("1042", "asha@example.com")).toEqual({ state: "not_found" });
  });

  it("returns not_shipped when there is no tracking number yet", async () => {
    vi.mocked(adminGraphql).mockResolvedValue(order({ fulfillments: [] }) as never);
    expect(await lookupOrderShipments("1042", "asha@example.com")).toEqual({ state: "not_shipped", orderName: "#1042" });
  });

  it("lists every tracking number on the order and ignores blank ones", async () => {
    vi.mocked(adminGraphql).mockResolvedValue(
      order({ fulfillments: [{ trackingInfo: [{ number: "111111111", company: "Delhivery" }, { number: "  ", company: "" }] }, ...shipped(["222222222"])] }) as never
    );
    const r = await lookupOrderShipments("1042", "asha@example.com");
    expect(r).toMatchObject({ state: "shipped", shipments: [{ awb: "111111111" }, { awb: "222222222" }] });
  });

  it("rejects bad input before calling Shopify", async () => {
    expect(await lookupOrderShipments("1042 OR 1=1", "asha@example.com")).toEqual({ state: "not_found" });
    expect(adminGraphql).not.toHaveBeenCalled();
  });
});

describe("POST /api/track/order", () => {
  it("rejects an invalid order number", async () => {
    expect((await post({ orderNumber: "abc", email: "asha@example.com" })).status).toBe(400);
  });

  it("rejects an invalid email", async () => {
    expect((await post({ orderNumber: "1042", email: "nope" })).status).toBe(400);
  });

  it("returns 404 with a generic message for an unknown order, and does not reveal which part was wrong", async () => {
    vi.mocked(adminGraphql).mockResolvedValue({ orders: { nodes: [] } } as never);
    const res = await post({ orderNumber: "1042", email: "asha@example.com" });
    expect(res.status).toBe(404);
    expect((await res.json()).error).toContain("could not find an order");
  });

  it("says the order is being prepared when no tracking number exists, without calling Delhivery", async () => {
    vi.mocked(adminGraphql).mockResolvedValue(order({ fulfillments: [] }) as never);
    const res = await post({ orderNumber: "1042", email: "asha@example.com" });
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json).toMatchObject({ found: true, shipped: false, orderName: "#1042" });
    expect(trackShipment).not.toHaveBeenCalled();
  });

  it("tracks the parcel and returns status and scans, but never the customer's email", async () => {
    vi.mocked(adminGraphql).mockResolvedValue(order({ fulfillments: shipped(["123456789"]) }) as never);
    vi.mocked(trackShipment).mockResolvedValue({
      found: true,
      awb: "123456789",
      status: "In Transit",
      statusCode: "IT",
      statusDateTime: "2026-12-01T10:00:00",
      location: "Chennai_Hub (Tamil Nadu)",
      scans: [{ dateTime: "2026-12-01T10:00:00", location: "Chennai_Hub (Tamil Nadu)", status: "In Transit", instructions: "" }],
    } as never);
    const res = await post({ orderNumber: "1042", email: "asha@example.com" });
    const text = await res.text();
    expect(res.status).toBe(200);
    expect(JSON.parse(text)).toMatchObject({ shipped: true, awb: "123456789", status: "In Transit", trackingFound: true });
    expect(text).not.toContain("asha@example.com");
    expect(trackShipment).toHaveBeenCalledWith("123456789");
  });

  it("returns 503 when Shopify is temporarily unavailable", async () => {
    vi.mocked(adminGraphql).mockRejectedValue(new ShopifyAdminError("Could not reach Shopify", true));
    expect((await post({ orderNumber: "1042", email: "asha@example.com" })).status).toBe(503);
  });
});
it("returns only a public status when given an order number alone", async () => {
  vi.mocked(adminGraphql).mockResolvedValueOnce({ orders: { nodes: [{
    name: "#1042", displayFulfillmentStatus: "FULFILLED", email: "private@example.com",
    fulfillments: [{ displayStatus: "OUT_FOR_DELIVERY" }],
  }] } });
  const res = await POST(new Request("http://localhost/api/track/order", {
    method: "POST", body: JSON.stringify({ orderNumber: "1042" }),
    headers: { "x-forwarded-for": "192.0.2.135" },
  }));
  expect(await res.json()).toEqual({ found: true, status: "Out for delivery" });
});

it("ignores cancelled and repeated waybills, preferring Delhivery", async () => {
  vi.mocked(adminGraphql).mockResolvedValueOnce(order({ fulfillments: [
    { status: "CANCELLED", trackingInfo: [{ number: "999999999", company: "Delhivery" }] },
    { status: "SUCCESS", trackingInfo: [{ number: "888888888", company: "Other" }] },
    ...shipped(["123456789", "123456789"]),
  ] }) as never);
  expect(await lookupOrderShipments("1042", "asha@example.com")).toMatchObject({
    shipments: [{ awb: "123456789" }, { awb: "888888888" }],
  });
});
it("keeps verified Shopify tracking available during carrier outages", async () => {
  vi.mocked(adminGraphql).mockResolvedValueOnce(order({ fulfillments: shipped(["123456789"]) }) as never);
  vi.mocked(trackShipment).mockRejectedValueOnce(new DelhiveryError("offline", true));
  const res = await POST(new Request("http://localhost/api/track/order", {
    method: "POST", body: JSON.stringify({ orderNumber: "1042", email: "asha@example.com" }),
    headers: { "x-forwarded-for": "192.0.2.137" },
  }));
  expect(await res.json()).toMatchObject({ awb: "123456789", trackingFound: false, company: "Delhivery" });
});
