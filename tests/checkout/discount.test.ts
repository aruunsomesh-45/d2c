import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/shopify/admin", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/shopify/admin")>()),
  adminGraphql: vi.fn(),
}));

import { adminGraphql } from "@/lib/shopify/admin";
import { normaliseDiscountCode, discountAmountPaise, discountedLineItems } from "@/lib/checkout/discount";
import { claimDiscountCode, findRedemption, releaseDiscountCode, redemptionHandle } from "@/lib/checkout/discountLedger";
import { fulfilPaidPayment, type FulfilDeps } from "@/lib/checkout/fulfil";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";
import { buildShopifyOrderInput } from "@/lib/shopify/orders";

beforeEach(() => {
  vi.mocked(adminGraphql).mockReset();
});

describe("discount code format", () => {
  it.each([
    ["welcome10", "WELCOME10"],
    ["  Summer-25  ", "SUMMER-25"],
    ["ABC", "ABC"],
  ])("accepts %j as %s", (raw, code) => {
    expect(normaliseDiscountCode(raw)).toBe(code);
  });

  it.each(["", "AB", "a".repeat(31), "BAD CODE", "CODE;DROP", "<script>", "CODE'", 10, null, undefined])("rejects %j", (raw) => {
    expect(normaliseDiscountCode(raw)).toBeNull();
  });
});

describe("discount amount", () => {
  it("is the difference between subtotal and total", () => {
    expect(discountAmountPaise(149900, 119920)).toBe(29980);
  });
  it("is never negative", () => {
    expect(discountAmountPaise(100, 200)).toBe(0);
  });
  it("rounds each side to whole paise before subtracting", () => {
    expect(discountAmountPaise(10050.4, 9948.6)).toBe(101);
  });
});

describe("splitting a discounted total across the cart", () => {
  const sum = (items: { offerPaise: number }[]) => items.reduce((s, i) => s + i.offerPaise, 0);

  it("adds up to exactly the discounted total", () => {
    const items = discountedLineItems([{ unitPaise: 99900, quantity: 2 }, { unitPaise: 50001, quantity: 1 }], 201234);
    expect(sum(items)).toBe(201234);
  });

  it("puts the rounding difference on the last unit", () => {
    const items = discountedLineItems([{ unitPaise: 100, quantity: 3 }], 200);
    expect(items.map((i) => i.offerPaise)).toEqual([67, 67, 66]);
    expect(sum(items)).toBe(200);
  });

  it("creates one line per unit, so every price is a whole number", () => {
    const items = discountedLineItems([{ unitPaise: 1000, quantity: 3 }], 2500);
    expect(items).toHaveLength(3);
    for (const i of items) expect(Number.isInteger(i.offerPaise)).toBe(true);
  });

  it("a discount of nothing keeps every unit at full price", () => {
    const items = discountedLineItems([{ unitPaise: 999, quantity: 2 }], 1998);
    expect(items.map((i) => i.offerPaise)).toEqual([999, 999]);
  });

  it("works for a single unit", () => {
    expect(discountedLineItems([{ unitPaise: 500, quantity: 1 }], 300)).toEqual([{ unitPaise: 500, offerPaise: 300, index: 0 }]);
  });

  it("refuses a total above the subtotal (that would be a surcharge)", () => {
    expect(() => discountedLineItems([{ unitPaise: 500, quantity: 1 }], 501)).toThrow(/no more than the subtotal/);
  });

  it("refuses a zero or negative total", () => {
    expect(() => discountedLineItems([{ unitPaise: 500, quantity: 1 }], 0)).toThrow();
    expect(() => discountedLineItems([{ unitPaise: 500, quantity: 1 }], -10)).toThrow();
  });

  it("refuses an empty or zero-priced cart", () => {
    expect(() => discountedLineItems([{ unitPaise: 0, quantity: 1 }], 100)).toThrow(/subtotal/);
  });
});

describe("one-time redemption record", () => {
  it("builds a lowercase handle from the code", () => {
    expect(redemptionHandle("WELCOME_10")).toBe("code-welcome-10");
  });

  it("claims a code the first time", async () => {
    vi.mocked(adminGraphql).mockResolvedValue({ metaobjectCreate: { metaobject: { id: "gid://shopify/Metaobject/1" }, userErrors: [] } } as never);
    expect(await claimDiscountCode("SPRING25", "pay_1")).toEqual({ ok: true });
  });

  it("lets the same payment claim again (safe retry)", async () => {
    vi.mocked(adminGraphql)
      .mockResolvedValueOnce({ metaobjectCreate: { metaobject: null, userErrors: [{ message: "Handle has already been taken" }] } } as never)
      .mockResolvedValueOnce({ metaobjectByHandle: { id: "gid://shopify/Metaobject/1", fields: [{ key: "payment_id", value: "pay_1" }] } } as never);
    expect(await claimDiscountCode("SPRING25", "pay_1")).toEqual({ ok: true });
  });

  it("refuses a claim by a different payment", async () => {
    vi.mocked(adminGraphql)
      .mockResolvedValueOnce({ metaobjectCreate: { metaobject: null, userErrors: [{ message: "Handle has already been taken" }] } } as never)
      .mockResolvedValueOnce({ metaobjectByHandle: { id: "gid://shopify/Metaobject/1", fields: [{ key: "payment_id", value: "pay_OTHER" }] } } as never);
    expect(await claimDiscountCode("SPRING25", "pay_1")).toMatchObject({ ok: false, reason: "already_used" });
  });

  it("reports an unexpected Shopify error as a plain error, not as used", async () => {
    vi.mocked(adminGraphql).mockResolvedValue({ metaobjectCreate: { metaobject: null, userErrors: [{ message: "Field is invalid" }] } } as never);
    expect(await claimDiscountCode("SPRING25", "pay_1")).toMatchObject({ ok: false, reason: "error" });
  });

  it("reports a network failure as an error, not as used", async () => {
    vi.mocked(adminGraphql).mockRejectedValue(new Error("Could not reach Shopify"));
    expect(await claimDiscountCode("SPRING25", "pay_1")).toMatchObject({ ok: false, reason: "error" });
  });

  it("finds no redemption for an unused code", async () => {
    vi.mocked(adminGraphql).mockResolvedValue({ metaobjectByHandle: null } as never);
    expect(await findRedemption("SPRING25")).toBeNull();
  });

  it("releases a code only for the payment that claimed it", async () => {
    vi.mocked(adminGraphql)
      .mockResolvedValueOnce({ metaobjectByHandle: { id: "gid://shopify/Metaobject/1", fields: [{ key: "payment_id", value: "pay_OTHER" }] } } as never);
    expect(await releaseDiscountCode("SPRING25", "pay_1")).toBe(false);
    expect(adminGraphql).toHaveBeenCalledTimes(1);
  });

  it("releases a code claimed by the same payment", async () => {
    vi.mocked(adminGraphql)
      .mockResolvedValueOnce({ metaobjectByHandle: { id: "gid://shopify/Metaobject/1", fields: [{ key: "payment_id", value: "pay_1" }] } } as never)
      .mockResolvedValueOnce({ metaobjectDelete: { userErrors: [] } } as never);
    expect(await releaseDiscountCode("SPRING25", "pay_1")).toBe(true);
  });
});

describe("fulfilment with a discount code", () => {
  const notes = encodeCheckoutNotes({ cartId: "gid://shopify/Cart/abc?key=1", discountCode: "SPRING25" });
  const customer_details = { email: "asha@example.com", contact: "+919876543210", shipping_address: { name: "Asha Rao", line1: "12 MG Road", city: "Bengaluru", state: "Karnataka", zipcode: "560038" } };
  // Cart ₹1,499 less 10% = ₹1,349.10
  const cart = { totalPaise: 134910, subtotalPaise: 149900, currency: "INR", lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1, sku: "T", title: "T", unitPaise: 149900, imageUrl: "" }] };
  const order = { id: "order_1", amount: 134910, amount_paid: 0, currency: "INR", receipt: null, status: "paid", notes, customer_details };
  const payment = { id: "pay_1", order_id: "order_1", amount: 134910, currency: "INR", status: "captured", method: "upi" };

  function deps(over: Partial<FulfilDeps> = {}): FulfilDeps {
    return {
      fetchOrder: vi.fn(async () => order as never),
      fetchPayment: vi.fn(async () => payment as never),
      fetchCart: vi.fn(async () => cart as never),
      createOrder: vi.fn(async () => ({ id: "gid://shopify/Order/9", name: "#1005" })),
      claimDiscount: vi.fn(async () => ({ ok: true, message: "claimed" })),
      releaseDiscount: vi.fn(async () => true),
      refund: vi.fn(async () => ({ refunded: true, message: "ok" })),
      ...over,
    };
  }
  const input = { razorpayOrderId: "order_1", razorpayPaymentId: "pay_1" };

  it("claims the code, then creates the order with the discount amount", async () => {
    const d = deps();
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: true });
    expect(d.claimDiscount).toHaveBeenCalledWith("SPRING25", "pay_1");
    const created = vi.mocked(d.createOrder).mock.calls[0][0];
    expect(created.discount).toEqual({ code: "SPRING25", amountPaise: 14990 });
    expect(vi.mocked(d.claimDiscount)!.mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(d.createOrder).mock.invocationCallOrder[0]);
  });

  it("refunds the payment when the code was already used by another payment", async () => {
    const d = deps({ claimDiscount: vi.fn(async () => ({ ok: false, reason: "already_used" as const, message: "used" })) });
    const r = await fulfilPaidPayment(input, d);
    expect(d.createOrder).not.toHaveBeenCalled();
    expect(d.refund).toHaveBeenCalledTimes(1);
    expect(r).toMatchObject({ ok: false, reason: "discount_already_used", refunded: true });
  });

  it("does not refund when the claim failed for a temporary reason, so Razorpay resends", async () => {
    const d = deps({ claimDiscount: vi.fn(async () => ({ ok: false, reason: "error" as const, message: "timeout" })) });
    const r = await fulfilPaidPayment(input, d);
    expect(d.refund).not.toHaveBeenCalled();
    expect(r).toMatchObject({ reason: "gateway_error", retryable: true });
  });

  it("frees the code when the Shopify order fails, so a retry can claim it again", async () => {
    const d = deps({ createOrder: vi.fn(async () => { throw new Error("Shopify temporarily unavailable"); }) });
    const r = await fulfilPaidPayment(input, d);
    expect(d.releaseDiscount).toHaveBeenCalledWith("SPRING25", "pay_1");
    expect(r).toMatchObject({ reason: "shopify_error", retryable: true });
  });

  it("sends no discount when the cart has none", async () => {
    const plainNotes = encodeCheckoutNotes({ cartId: "gid://shopify/Cart/abc?key=1" });
    const d = deps({ fetchOrder: vi.fn(async () => ({ ...order, notes: plainNotes, amount: 149900 }) as never), fetchPayment: vi.fn(async () => ({ ...payment, amount: 149900 }) as never), fetchCart: vi.fn(async () => ({ ...cart, totalPaise: 149900 }) as never) });
    await fulfilPaidPayment(input, d);
    expect(d.claimDiscount).not.toHaveBeenCalled();
    expect(vi.mocked(d.createOrder).mock.calls[0][0].discount).toBeUndefined();
  });

  it("refuses when the paid amount is the full price but the order says discounted (mismatch)", async () => {
    const d = deps({ fetchPayment: vi.fn(async () => ({ ...payment, amount: 149900 }) as never) });
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ reason: "amount_mismatch" });
  });
});

describe("Shopify order input with a discount", () => {
  const base = {
    razorpayPaymentId: "pay_1",
    razorpayOrderId: "order_1",
    email: "asha@example.com",
    shipping: { name: "Asha Rao", phone: "9876543210", address1: "12 MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560038" },
    lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1 }],
    amountPaise: 134910,
    currency: "INR" as const,
  };

  it("records the discount as a fixed discount with the code and rupee amount", () => {
    const input = buildShopifyOrderInput({ ...base, discount: { code: "SPRING25", amountPaise: 14990 } });
    expect(input.discountCode).toEqual({
      itemFixedDiscountCode: { code: "SPRING25", amountSet: { shopMoney: { amount: "149.90", currencyCode: "INR" } } },
    });
  });

  it("has no discount block when there is no discount", () => {
    const input = buildShopifyOrderInput(base);
    expect(input).not.toHaveProperty("discountCode");
  });

  it("the discount, shipping and transaction together match the amount paid", () => {
    const input = buildShopifyOrderInput({ ...base, deliveryPaise: 30000, discount: { code: "SPRING25", amountPaise: 14990 } });
    expect(input.transactions[0].amountSet.shopMoney.amount).toBe("1349.10");
    expect(input.shippingLines?.[0].priceSet.shopMoney.amount).toBe("300.00");
  });
});

