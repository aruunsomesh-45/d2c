import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createPaidShopifyOrder } from "@/lib/shopify/orders";
import { fulfilPaidPayment } from "@/lib/checkout/fulfil";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";

const input = {
  razorpayPaymentId: "pay_42",
  razorpayOrderId: "order_42",
  email: "asha@example.com",
  shipping: { name: "Asha Rao", phone: "+919876543210", address1: "12 MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560038" },
  lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 2 }],
  amountPaise: 299800,
  currency: "INR" as const,
};

beforeEach(() => {
  process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN = "example-test.myshopify.com";
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createPaidShopifyOrder", () => {
  it("sends one orderCreate with the payment ID as the idempotency key and a successful Razorpay sale", async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ data: { orderCreate: { order: { id: "gid://shopify/Order/7", name: "#1007" }, userErrors: [] } } })
    );
    vi.stubGlobal("fetch", fetchMock);

    const order = await createPaidShopifyOrder(input);
    expect(order).toEqual({ id: "gid://shopify/Order/7", name: "#1007" });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const sent = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(sent.variables.idempotencyKey).toBe("razorpay-pay_42");
    expect(sent.variables.order.transactions[0]).toMatchObject({ kind: "SALE", status: "SUCCESS", gateway: "razorpay", amountSet: { shopMoney: { amount: "2998.00", currencyCode: "INR" } } });
    expect(sent.variables.order.lineItems).toEqual([{ variantId: "gid://shopify/ProductVariant/1", quantity: 2, requiresShipping: true }]);
    expect(sent.variables.order.sourceIdentifier).toBe("pay_42");
    expect(sent.variables.order.customer.toUpsert.email).toBe(input.email);
    expect(sent.variables.order.shippingAddress).toMatchObject({ firstName: "Asha", lastName: "Rao", zip: "560038", countryCode: "IN" });
  });

  it("throws when Shopify returns user errors, so no success is reported", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ data: { orderCreate: { order: null, userErrors: [{ field: null, message: "Variant not found" }] } } })));
    await expect(createPaidShopifyOrder(input)).rejects.toThrow(/Variant not found/);
  });
});

describe("fulfilPaidPayment with an unreachable gateway", () => {
  it("reports a retryable gateway error instead of crashing, and creates no order", async () => {
    const notes = encodeCheckoutNotes({ cartId: "gid://shopify/Cart/abc" });
    const createOrder = vi.fn();
    const result = await fulfilPaidPayment(
      { razorpayOrderId: "order_42", razorpayPaymentId: "pay_42" },
      {
        fetchOrder: async () => ({ id: "order_42", amount: 100, amount_paid: 0, currency: "INR", receipt: null, status: "created", notes, customer_details: {} }) as never,
        fetchPayment: async () => { throw new Error("Razorpay request failed with status 503"); },
        fetchCart: async () => null,
        createOrder,
      }
    );
    expect(result).toMatchObject({ ok: false, reason: "gateway_error", retryable: true });
    expect(createOrder).not.toHaveBeenCalled();
  });
});

vi.mock("@/lib/shopify/adminToken", async (original) => ({
  ...await original<typeof import("@/lib/shopify/adminToken")>(),
  withAdminToken: (_domain: string, _send: unknown, request: (token: string) => Promise<Response>) =>
    request("admin-test"),
}));
