import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/shopify/admin", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/shopify/admin")>()),
  adminGraphql: vi.fn(),
}));

import { adminGraphql } from "@/lib/shopify/admin";
import { createPaidShopifyOrder, type PaidOrderInput } from "@/lib/shopify/orders";
import { fulfilPaidPayment, type FulfilDeps } from "@/lib/checkout/fulfil";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";

const CART = "gid://shopify/Cart/abc123?key=xyz";
const notes = encodeCheckoutNotes({ cartId: CART });
const customer_details = {
  email: "asha@example.com",
  contact: "+919876543210",
  shipping_address: { name: "Asha Rao", line1: "12 MG Road", city: "Bengaluru", state: "Karnataka", zipcode: "560038" },
};
const cart = {
  totalPaise: 149900,
  currency: "INR",
  lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1, sku: "JZM", title: "Classic", unitPaise: 149900, imageUrl: "" }],
};

const order = (over: Record<string, unknown> = {}) => ({
  id: "order_1",
  amount: 149900,
  amount_paid: 0,
  currency: "INR",
  receipt: null,
  status: "created",
  notes,
  customer_details,
  ...over,
});
const payment = (over: Record<string, unknown> = {}) => ({
  id: "pay_1",
  order_id: "order_1",
  amount: 149900,
  currency: "INR",
  status: "captured" as const,
  method: "upi",
  ...over,
});

function deps(over: { order?: unknown; payment?: unknown; cart?: unknown; createOrder?: FulfilDeps["createOrder"] } = {}): FulfilDeps {
  return {
    fetchOrder: vi.fn(async () => (over.order ?? order()) as never),
    fetchPayment: vi.fn(async () => (over.payment ?? payment()) as never),
    fetchCart: vi.fn(async () => (over.cart === undefined ? cart : over.cart) as never),
    createOrder: over.createOrder ?? vi.fn(async () => ({ id: "gid://shopify/Order/9", name: "#1042" })),
  };
}
const input = { razorpayOrderId: "order_1", razorpayPaymentId: "pay_1" };

const paidInput: PaidOrderInput = {
  razorpayPaymentId: "pay_1",
  razorpayOrderId: "order_1",
  email: "asha@example.com",
  shipping: { name: "Asha Rao", phone: "9876543210", address1: "12 MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560038" },
  lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1 }],
  amountPaise: 149900,
  currency: "INR",
};

beforeEach(() => {
  vi.mocked(adminGraphql).mockReset();
});

describe("payment edge cases: the payment itself", () => {
  it("refuses a payment that has not been captured yet, and asks for a retry", async () => {
    const r = await fulfilPaidPayment(input, deps({ payment: payment({ status: "authorized" }) }));
    expect(r).toMatchObject({ ok: false, reason: "payment_not_captured", retryable: true });
  });

  it("refuses a failed payment without creating an order", async () => {
    const d = deps({ payment: payment({ status: "failed" }) });
    const r = await fulfilPaidPayment(input, d);
    expect(r.ok).toBe(false);
    expect(d.createOrder).not.toHaveBeenCalled();
  });

  it("refuses a payment made against a different Razorpay order", async () => {
    const r = await fulfilPaidPayment(input, deps({ payment: payment({ order_id: "order_OTHER" }) }));
    expect(r).toMatchObject({ ok: false, reason: "payment_not_for_order", retryable: false });
  });

  it("refuses a payment in a foreign currency", async () => {
    const r = await fulfilPaidPayment(input, deps({ payment: payment({ currency: "USD" }) }));
    expect(r).toMatchObject({ ok: false, reason: "amount_mismatch" });
  });

  it("refuses an order whose notes do not name a cart", async () => {
    const r = await fulfilPaidPayment(input, deps({ order: order({ notes: {} }) }));
    expect(r).toMatchObject({ ok: false, reason: "order_notes_invalid" });
  });

  it("refuses an order with no usable delivery address", async () => {
    const r = await fulfilPaidPayment(input, deps({ order: order({ customer_details: { email: "a@b.com" } }) }));
    expect(r).toMatchObject({ ok: false, reason: "shipping_missing", retryable: false });
  });
});

describe("payment edge cases: the cart", () => {
  it("refuses when the cart has been emptied after payment", async () => {
    const r = await fulfilPaidPayment(input, deps({ cart: { ...cart, lines: [] } }));
    expect(r).toMatchObject({ ok: false, reason: "cart_missing" });
  });

  it("refuses when the cart is gone entirely", async () => {
    const r = await fulfilPaidPayment(input, deps({ cart: null }));
    expect(r).toMatchObject({ ok: false, reason: "cart_missing" });
  });

  it("refuses when the price changed after the order was created", async () => {
    // The customer paid ₹1,499; the cart now says ₹1,299.
    const r = await fulfilPaidPayment(input, deps({ cart: { ...cart, totalPaise: 129900 } }));
    expect(r).toMatchObject({ ok: false, reason: "amount_mismatch", retryable: false });
  });

  it("treats a Shopify outage during the cart read as retryable", async () => {
    const d = deps();
    vi.mocked(d.fetchCart).mockRejectedValueOnce(new Error("timeout"));
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: false, reason: "gateway_error", retryable: true });
  });

  it("treats a Shopify failure while creating the order as retryable", async () => {
    const r = await fulfilPaidPayment(
      input,
      deps({ createOrder: vi.fn(async () => { throw new Error("Shopify temporarily unavailable"); }) })
    );
    expect(r).toMatchObject({ ok: false, reason: "shopify_error", retryable: true });
  });
});

describe("payment edge cases: duplicates and retries", () => {
  it("uses the Razorpay payment ID as the Shopify idempotency key, so a retry cannot create a second order", async () => {
    vi.mocked(adminGraphql).mockResolvedValue({ orderCreate: { order: { id: "gid://shopify/Order/9", name: "#1042" }, userErrors: [] } } as never);
    await createPaidShopifyOrder(paidInput);
    await createPaidShopifyOrder(paidInput);
    const keys = vi.mocked(adminGraphql).mock.calls.map((c) => (c[1] as { idempotencyKey: string }).idempotencyKey);
    expect(keys).toEqual(["razorpay-pay_1", "razorpay-pay_1"]);
  });

  it("does not create an order when Shopify reports a user error", async () => {
    vi.mocked(adminGraphql).mockResolvedValue({ orderCreate: { order: null, userErrors: [{ field: null, message: "Bad input" }] } } as never);
    await expect(createPaidShopifyOrder(paidInput)).rejects.toThrow(/Bad input/);
  });

  it("two different payments for the same cart are kept as two separate orders", async () => {
    vi.mocked(adminGraphql).mockResolvedValue({ orderCreate: { order: { id: "x", name: "#1" }, userErrors: [] } } as never);
    await createPaidShopifyOrder(paidInput);
    await createPaidShopifyOrder({ ...paidInput, razorpayPaymentId: "pay_2" });
    const keys = vi.mocked(adminGraphql).mock.calls.map((c) => (c[1] as { idempotencyKey: string }).idempotencyKey);
    expect(new Set(keys).size).toBe(2);
  });
});

describe("payment edge cases: delivery and COD", () => {
  it("accepts a COD order when the COD fee is included in the amount paid", async () => {
    const d = deps({
      order: order({ amount: 149900 + 5000, cod_fee: 5000 }),
      payment: payment({ amount: 154900, method: "cod" }),
    });
    const r = await fulfilPaidPayment(input, d);
    expect(r.ok).toBe(true);
  });

  it("refuses a COD order whose amount leaves out the COD fee", async () => {
    const d = deps({ order: order({ amount: 149900, cod_fee: 5000 }), payment: payment({ amount: 149900, method: "cod" }) });
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: false, reason: "amount_mismatch" });
  });
});
