import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";

vi.mock("@/lib/shopify/cart", () => ({ createShopifyCart: vi.fn(), fetchCartForOrder: vi.fn() }));
import { fetchCartForOrder } from "@/lib/shopify/cart";
// The verify route now creates the Shopify order after Razorpay confirms the payment. Here that step is stubbed.
vi.mock("@/lib/checkout/fulfil", () => ({
  fulfilPaidPayment: vi.fn(async () => ({ ok: true, order: { id: "gid://shopify/Order/1", name: "#1001" }, alreadyCreated: false })),
  liveFulfilDeps: () => ({}),
}));
import { createShopifyCart } from "@/lib/shopify/cart";
import { POST as createOrder } from "@/app/api/razorpay/order/route";
import { POST as verify } from "@/app/api/razorpay/verify/route";

const SECRET = "rzp_secret_test";
const ITEMS = [{ merchandiseId: "gid://shopify/ProductVariant/1", quantity: 2 }];

const jsonReq = (body: unknown) =>
  new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const cartWith = (amount: string, currencyCode = "INR") =>
  ({
    id: "gid://shopify/Cart/abc",
    cost: { totalAmount: { amount, currencyCode }, subtotalAmount: { amount, currencyCode } },
  }) as never;

beforeEach(() => {
  process.env.RAZORPAY_KEY_ID = "rzp_test_key";
  process.env.RAZORPAY_KEY_SECRET = SECRET;
  vi.mocked(createShopifyCart).mockReset();
  vi.mocked(fetchCartForOrder).mockReset();
  // Shopify's own cart lines: one line of 2 x ₹1,299 = ₹2,598, matching the default cart total used below.
  vi.mocked(fetchCartForOrder).mockResolvedValue({
    totalPaise: 259800,
    currency: "INR",
    lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 2, sku: "SKU-1", title: "Classic", unitPaise: 129900, imageUrl: "" }],
  } as never);
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;
});

describe("POST /api/razorpay/order", () => {
  it("refuses when Shopify's cart lines do not add up to the cart total (409), and creates no payment order", async () => {
    vi.mocked(createShopifyCart).mockResolvedValue(cartWith("2598.00"));
    vi.mocked(fetchCartForOrder).mockResolvedValue({ totalPaise: 259800, currency: "INR", lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1, sku: "S", title: "T", unitPaise: 100, imageUrl: "" }] } as never);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await createOrder(jsonReq({ items: ITEMS }));
    expect(res.status).toBe(409);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an empty cart without calling Shopify or Razorpay", async () => {
    const res = await createOrder(jsonReq({ items: [] }));
    expect(res.status).toBe(400);
    expect(createShopifyCart).not.toHaveBeenCalled();
  });

  it("rejects invalid line items", async () => {
    const res = await createOrder(jsonReq({ items: [{ merchandiseId: "x", quantity: 0 }] }));
    expect(res.status).toBe(400);
  });

  it("charges the Shopify cart total in paise, ignoring any client-supplied amount", async () => {
    vi.mocked(createShopifyCart).mockResolvedValue(cartWith("2598.00"));
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify({ id: "order_X", amount: 259800, currency: "INR" }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    const res = await createOrder(jsonReq({ items: ITEMS, amount: 1 }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      orderId: "order_X",
      amount: 259800,
      currency: "INR",
      keyId: "rzp_test_key",
    });

    const sent = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(sent.amount).toBe(259800);
  });

  it("refuses non-INR carts", async () => {
    vi.mocked(createShopifyCart).mockResolvedValue(cartWith("10.00", "USD"));
    const res = await createOrder(jsonReq({ items: ITEMS }));
    expect(res.status).toBe(422);
  });

  it("returns 502 when Shopify cannot price the cart", async () => {
    vi.mocked(createShopifyCart).mockResolvedValue(null);
    const res = await createOrder(jsonReq({ items: ITEMS }));
    expect(res.status).toBe(502);
  });

  it("returns 502 without leaking Razorpay details when its API fails", async () => {
    vi.mocked(createShopifyCart).mockResolvedValue(cartWith("100.00"));
    vi.mocked(fetchCartForOrder).mockResolvedValue({ totalPaise: 10000, currency: "INR", lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1, sku: "S", title: "T", unitPaise: 10000, imageUrl: "" }] } as never);
    vi.stubGlobal("fetch", vi.fn(async () => new Response("secret internal detail", { status: 500 })));
    const res = await createOrder(jsonReq({ items: ITEMS }));
    expect(res.status).toBe(502);
    expect(JSON.stringify(await res.json())).not.toContain("secret internal detail");
  });
});

describe("POST /api/razorpay/verify", () => {
  const sign = (o: string, p: string) => createHmac("sha256", SECRET).update(`${o}|${p}`).digest("hex");

  it("verifies a genuine payment signature", async () => {
    const res = await verify(
      jsonReq({ razorpay_order_id: "order_1", razorpay_payment_id: "pay_1", razorpay_signature: sign("order_1", "pay_1") })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ verified: true, paymentId: "pay_1", orderName: "#1001" });
  });

  it("rejects a forged payment ID", async () => {
    const res = await verify(
      jsonReq({
        razorpay_order_id: "order_1",
        razorpay_payment_id: "pay_forged",
        razorpay_signature: sign("order_1", "pay_1"),
      })
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ verified: false });
  });

  it("rejects missing fields", async () => {
    const res = await verify(jsonReq({ razorpay_order_id: "order_1" }));
    expect(res.status).toBe(400);
  });

  it("rejects malformed JSON", async () => {
    const res = await verify(new Request("http://localhost/api", { method: "POST", body: "{not json" }));
    expect(res.status).toBe(400);
  });
});

vi.mock("@/lib/checkout/paymentLedger", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/checkout/paymentLedger")>(),
  saveSnapshot: vi.fn(async () => undefined),
}));
