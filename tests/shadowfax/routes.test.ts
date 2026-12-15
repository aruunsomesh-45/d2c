import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET } from "@/app/api/track/route";
import { POST } from "@/app/api/track/order/route";
import { adminGraphql } from "@/lib/shopify/admin";

vi.mock("@/lib/shopify/admin", () => ({
  adminGraphql: vi.fn(),
  ShopifyAdminError: class extends Error {},
}));

const awb = "SF1234567890";
const email = "test@example.com";
const fetchMock = vi.fn<typeof fetch>();
let lookup = 0;

beforeEach(() => {
  vi.stubEnv("SHADOWFAX_API_TOKEN", "test-token");
  vi.stubEnv("SHADOWFAX_BASE_URL", "https://dale.staging.shadowfax.in");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json({
    message: "Success",
    order_details: { awb_number: awb, status: "new", status_display: "Booked", promised_delivery_date: "2026-12-17" },
    tracking_details: [],
  }));
  vi.mocked(adminGraphql).mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function orderRequest(checkoutEmail: string) {
  return new Request("https://store.example/api/track/order", {
    method: "POST",
    headers: { "x-forwarded-for": `203.0.113.${++lookup}` },
    body: JSON.stringify({ orderNumber: "#1042", email: checkoutEmail }),
  });
}

it("serves a Shadowfax AWB via the public tracking endpoint", async () => {
  const response = await GET(new Request(`https://store.example/api/track?awb=${awb}`));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ found: true, company: "Shadowfax", estimatedDelivery: "2026-12-17" });
});

it("shows a booked parcel before dispatch only after verifying the checkout email", async () => {
  const order = { name: "#1042", email, fulfillments: [], shadowfaxBooking: { value: awb } };
  vi.mocked(adminGraphql).mockResolvedValue({ orders: { nodes: [order] } });
  expect((await POST(orderRequest("wrong@example.com"))).status).toBe(404);
  expect(fetchMock).not.toHaveBeenCalled();
  const response = await POST(orderRequest(email));
  expect(await response.json()).toMatchObject({ found: true, shipped: false, awb, company: "Shadowfax", status: "Booked" });
});

it("looks up the AWB saved on the Shopify fulfillment after dispatch", async () => {
  vi.mocked(adminGraphql).mockResolvedValue({ orders: { nodes: [{
    name: "#1042", email, fulfillments: [{ trackingInfo: [{ number: awb, company: "Shadowfax" }] }],
  }] } });
  expect(await (await POST(orderRequest(email))).json()).toMatchObject({ shipped: true, trackingFound: true, awb });
});
