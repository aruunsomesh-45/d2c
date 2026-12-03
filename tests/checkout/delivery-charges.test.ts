import { describe, it, expect, vi } from "vitest";
import { fulfilPaidPayment, deliveryChargePaise, type FulfilDeps } from "@/lib/checkout/fulfil";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";
import { buildShopifyOrderInput } from "@/lib/shopify/orders";

// Cart is ₹1,499. Razorpay adds a ₹300 delivery charge, so the customer pays ₹1,799.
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
  lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1, sku: "JZM-CVX-12", title: "Classic Convex", unitPaise: 149900, imageUrl: "" }],
};
const created = { id: "gid://shopify/Order/9", name: "#1042" };

const order = (over: Record<string, unknown> = {}) => ({
  id: "order_1",
  amount: 179900,
  amount_paid: 0,
  currency: "INR",
  receipt: null,
  status: "created",
  notes,
  customer_details,
  shipping_fee: 30000,
  ...over,
});
const payment = (over: Record<string, unknown> = {}) => ({
  id: "pay_1",
  order_id: "order_1",
  amount: 179900,
  currency: "INR",
  status: "captured" as const,
  method: "upi",
  ...over,
});

function deps(over: { order?: unknown; payment?: unknown; cart?: unknown } = {}): FulfilDeps {
  return {
    fetchOrder: vi.fn(async () => (over.order ?? order()) as never),
    fetchPayment: vi.fn(async () => (over.payment ?? payment()) as never),
    fetchCart: vi.fn(async () => (over.cart ?? cart) as never),
    createOrder: vi.fn(async () => created),
  };
}

const input = { razorpayOrderId: "order_1", razorpayPaymentId: "pay_1" };

describe("delivery charge from Razorpay", () => {
  it("counts the shipping fee, and the COD fee only for cash on delivery", () => {
    expect(deliveryChargePaise({ shipping_fee: 30000, cod_fee: 5000 }, "upi")).toBe(30000);
    expect(deliveryChargePaise({ shipping_fee: 30000, cod_fee: 5000 }, "cod")).toBe(35000);
  });

  it("treats missing, zero, negative, fractional or non-number fees as zero", () => {
    expect(deliveryChargePaise({}, "upi")).toBe(0);
    expect(deliveryChargePaise({ shipping_fee: 0 }, "upi")).toBe(0);
    expect(deliveryChargePaise({ shipping_fee: -500 }, "upi")).toBe(0);
    expect(deliveryChargePaise({ shipping_fee: 300.5 }, "upi")).toBe(0);
    expect(deliveryChargePaise({ shipping_fee: "300" as never }, "upi")).toBe(0);
  });

  it("creates the order when the customer paid the cart plus the Razorpay delivery charge", async () => {
    const d = deps();
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: true, order: created });
    expect(vi.mocked(d.createOrder).mock.calls[0][0]).toMatchObject({ deliveryPaise: 30000, amountPaise: 179900 });
  });

  it("still refuses when the paid amount is the cart plus something other than the declared delivery charge", async () => {
    const r = await fulfilPaidPayment(input, deps({ order: order({ amount: 150000 + 4000 }), payment: payment({ amount: 154000 }) }));
    expect(r).toMatchObject({ ok: false, reason: "amount_mismatch", retryable: false });
  });

  it("still refuses when the paid amount is less than the cart total", async () => {
    const r = await fulfilPaidPayment(input, deps({ order: order({ amount: 100000, shipping_fee: 0 }), payment: payment({ amount: 100000 }) }));
    expect(r).toMatchObject({ ok: false, reason: "amount_mismatch" });
  });

  it("creates the order with no delivery line when Razorpay added no charge", async () => {
    const d = deps({ order: order({ amount: 149900, shipping_fee: 0 }), payment: payment({ amount: 149900 }) });
    const r = await fulfilPaidPayment(input, d);
    expect(r.ok).toBe(true);
    expect(vi.mocked(d.createOrder).mock.calls[0][0]).toMatchObject({ deliveryPaise: 0 });
  });

  it("adds the COD fee for a cash-on-delivery payment", async () => {
    const d = deps({
      order: order({ amount: 149900 + 30000 + 5000, shipping_fee: 30000, cod_fee: 5000 }),
      payment: payment({ amount: 184900, method: "cod" }),
    });
    const r = await fulfilPaidPayment(input, d);
    expect(r.ok).toBe(true);
    expect(vi.mocked(d.createOrder).mock.calls[0][0]).toMatchObject({ deliveryPaise: 35000 });
  });

  it("does not add the COD fee to an online payment", async () => {
    const d = deps({ order: order({ amount: 149900 + 30000, cod_fee: 5000 }), payment: payment({ amount: 179900, method: "upi" }) });
    const r = await fulfilPaidPayment(input, d);
    expect(r.ok).toBe(true);
    expect(vi.mocked(d.createOrder).mock.calls[0][0]).toMatchObject({ deliveryPaise: 30000 });
  });
});

describe("Shopify order input for the delivery charge", () => {
  const base = {
    razorpayPaymentId: "pay_1",
    razorpayOrderId: "order_1",
    email: "asha@example.com",
    shipping: { name: "Asha Rao", phone: "9876543210", address1: "12 MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560038" },
    lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1 }],
    amountPaise: 179900,
    currency: "INR" as const,
  };

  it("records the delivery charge as a shipping line in rupees", () => {
    const input = buildShopifyOrderInput({ ...base, deliveryPaise: 30000 });
    expect(input.shippingLines).toEqual([
      { title: "Delivery", priceSet: { shopMoney: { amount: "300.00", currencyCode: "INR" } } },
    ]);
  });

  it("has no shipping line when there is no delivery charge", () => {
    const input = buildShopifyOrderInput({ ...base, deliveryPaise: 0 });
    expect(input.shippingLines).toBeUndefined();
  });

  it("records the full paid amount as the transaction", () => {
    const input = buildShopifyOrderInput({ ...base, deliveryPaise: 30000 });
    expect(input.transactions[0].amountSet).toEqual({ shopMoney: { amount: "1799.00", currencyCode: "INR" } });
  });
});
