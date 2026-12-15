import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ShopifyAdminOrder } from "@/lib/invoice/shopifyAdmin";
import { bookShopifyShipment, buildForwardShipment } from "@/lib/shadowfax/booking";
import { adminGraphql } from "@/lib/shopify/admin";
import { createShadowfaxShipment, trackShadowfaxShipment } from "@/lib/shadowfax/track";

vi.mock("@/lib/shopify/admin", () => ({ adminGraphql: vi.fn() }));

const awb = "SF1234567890";
const order = {
  id: 1234,
  subtotal_price: "1299",
  shipping_address: {
    first_name: "Test", last_name: "Buyer", phone: "+919876543210", address1: "Building 1",
    address2: "Unit 2", city: "Chennai", province: "Tamil Nadu", zip: "600001",
  },
  line_items: [{ id: 44, sku: "MIRROR", title: "Mirror", quantity: 2, price: "649.50", grams: 350 }],
} as ShopifyAdminOrder;
const env = { SHADOWFAX_PICKUP_ADDRESS: JSON.stringify({
  name: "Test Seller", contact: "9876543211", address_line_1: "Studio", city: "Bengaluru", pincode: 560001,
}) };

beforeEach(() => {
  vi.mocked(adminGraphql).mockReset();
  vi.stubEnv("SHADOWFAX_API_TOKEN", "test-token");
  vi.stubEnv("SHADOWFAX_BASE_URL", "https://dale.staging.shadowfax.in/api");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Shadowfax Forward Logistics", () => {
  it("books the verified Shopify parcel and reads its assigned AWB", async () => {
    const shipment = buildForwardShipment(order, env)!;
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
      message: "Success", data: { awb_number: awb },
    }));
    await expect(createShadowfaxShipment(shipment, fetchImpl)).resolves.toBe(awb);
    expect(fetchImpl.mock.calls[0][0].toString()).toBe("https://dale.staging.shadowfax.in/api/v3/clients/orders/");
    expect(fetchImpl.mock.calls[0][1]).toMatchObject({
      method: "POST", headers: { Authorization: "Token test-token" },
    });
    expect(JSON.parse(fetchImpl.mock.calls[0][1]?.body as string)).toMatchObject({
      order_details: { client_order_id: "JM-1234", product_value: 1299, actual_weight: 0.7, cod_amount: 0 },
      customer_details: { contact: "9876543210", address_line_1: "Building 1, Unit 2" },
      product_details: [{ sku_id: "MIRROR", additional_details: { quantity: 2 } }],
    });
  });

  it("accepts a duplicate booking only for the same client order reference", async () => {
    const shipment = buildForwardShipment(order, env)!;
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ message: "Failure", COID: "JM-1234", AWB: awb }))
      .mockResolvedValueOnce(Response.json({ message: "Failure", COID: "JM-8888", AWB: awb }));
    await expect(createShadowfaxShipment(shipment, fetchImpl)).resolves.toBe(awb);
    await expect(createShadowfaxShipment(shipment, fetchImpl)).rejects.toThrow("did not confirm");
  });

  it("returns the current hub, estimate and latest scan first without exposing delivery details", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
      message: "Success",
      order_details: {
        awb_number: awb, status: "recd_at_fwd_hub", status_display: "Received At Forward Hub",
        promised_delivery_date: "2026-12-17T10:00:00Z", delivery_details: { name: "Test Buyer" },
      },
      tracking_details: [
        { created: "2026-12-14T10:00:00Z", status: "Picked", remarks: "Rider phone 1234567890" },
        { created: "2026-12-14T11:00:00Z", status: "In transit", location: "Bengaluru Hub" },
      ],
    }));
    const result = await trackShadowfaxShipment(awb.toLowerCase(), fetchImpl);
    expect(fetchImpl.mock.calls[0][0].toString()).toBe(`https://dale.staging.shadowfax.in/api/v4/clients/orders/${awb}/track/`);
    expect(result).toMatchObject({ found: true, location: "Bengaluru Hub", estimatedDelivery: "2026-12-17T10:00:00Z",
      scans: [{ status: "In transit" }, { status: "Picked", instructions: "" }],
    });
    expect(JSON.stringify(result)).not.toMatch(/Test Buyer|Rider phone|test-token/);
  });

  it("distinguishes an unknown shipment from a temporary provider failure", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(null, { status: 400 }))
      .mockResolvedValueOnce(new Response(null, { status: 429 }));
    await expect(trackShadowfaxShipment(awb, fetchImpl)).resolves.toMatchObject({ found: false });
    await expect(trackShadowfaxShipment(awb, fetchImpl)).rejects.toMatchObject({ retryable: true });
  });

  it("persists one AWB for a paid Razorpay order across repeated delivery of the Shopify webhook", async () => {
    vi.stubEnv("SHADOWFAX_PICKUP_ADDRESS", env.SHADOWFAX_PICKUP_ADDRESS);
    const paid: ShopifyAdminOrder = { ...order, financial_status: "paid", currency: "INR", payment_gateway_names: ["razorpay"] };
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ message: "Success", data: { awb_number: awb } }));
    vi.stubGlobal("fetch", fetchImpl);
    const graphql = vi.mocked(adminGraphql);
    const shopifyOrder = {
      displayFinancialStatus: "PAID", booking: null, fulfillments: [],
      fulfillmentOrders: { pageInfo: { hasNextPage: false }, nodes: [
        { id: "fo-1", status: "OPEN", assignedLocation: { location: { id: "location-1" } } },
      ] },
    };
    graphql.mockResolvedValueOnce({ order: shopifyOrder })
      .mockResolvedValueOnce({ metafieldsSet: { metafields: [{ value: "pending", compareDigest: "claim" }], userErrors: [] } })
      .mockResolvedValueOnce({ metafieldsSet: { metafields: [{ value: awb, compareDigest: "booked" }], userErrors: [] } })
      .mockResolvedValueOnce({ order: { ...shopifyOrder, booking: { value: awb } } });

    await bookShopifyShipment({ ...paid, test: true });
    expect(graphql).not.toHaveBeenCalled();
    expect(fetchImpl).not.toHaveBeenCalled();
    await bookShopifyShipment(paid);
    await bookShopifyShipment(paid);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(graphql.mock.calls[1][1]).toMatchObject({ metafields: [{ value: "pending", compareDigest: null }] });
    expect(graphql.mock.calls[2][1]).toMatchObject({ metafields: [{ value: awb, compareDigest: "claim" }] });
  });
});
