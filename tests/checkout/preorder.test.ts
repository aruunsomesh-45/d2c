import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/shopify/client", () => ({ shopifyFetch: vi.fn() }));
vi.mock("@/lib/checkout/discountLedger", () => ({
  claimDiscountCode: vi.fn(),
  releaseDiscountCode: vi.fn(),
}));

import { shopifyFetch } from "@/lib/shopify/client";
import { depositPaise, balancePaise, hasPreorder, PREORDER_DEPOSIT_PERCENT } from "@/lib/checkout/preorder";
import { fulfilPaidPayment, type FulfilDeps } from "@/lib/checkout/fulfil";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";
import { buildShopifyOrderInput } from "@/lib/shopify/orders";
import { fetchCartForOrder } from "@/lib/shopify/cart";

const ARTIST = { unitPaise: 229900, quantity: 1, preorder: true }; // ₹2,299
const NORMAL = { unitPaise: 99900, quantity: 1, preorder: false }; // ₹999

beforeEach(() => {
  vi.mocked(shopifyFetch).mockReset();
});

describe("pre-order deposit rules", () => {
  it("the deposit is 40% of the price", () => {
    expect(PREORDER_DEPOSIT_PERCENT).toBe(40);
    expect(depositPaise([ARTIST])).toBe(91960); // ₹919.60
  });

  it("the balance is the rest, 60%", () => {
    expect(balancePaise([ARTIST])).toBe(137940); // ₹1,379.40
    expect(depositPaise([ARTIST]) + balancePaise([ARTIST])).toBe(229900);
  });

  it("a normal product is charged in full", () => {
    expect(depositPaise([NORMAL])).toBe(99900);
    expect(balancePaise([NORMAL])).toBe(0);
  });

  it("a mixed cart pays 40% of the pre-order item and 100% of the rest", () => {
    expect(depositPaise([ARTIST, NORMAL])).toBe(91960 + 99900);
  });

  it("several quantities of a pre-order item are each taken at 40%", () => {
    expect(depositPaise([{ unitPaise: 229900, quantity: 3, preorder: true }])).toBe(275880); // ₹2,758.80
  });

  it("rounds to whole paise", () => {
    expect(depositPaise([{ unitPaise: 1, quantity: 1, preorder: true }])).toBe(0);
    expect(depositPaise([{ unitPaise: 3, quantity: 1, preorder: true }])).toBe(1);
  });

  it("knows whether a cart contains a pre-order", () => {
    expect(hasPreorder([ARTIST, NORMAL])).toBe(true);
    expect(hasPreorder([NORMAL])).toBe(false);
    expect(hasPreorder([])).toBe(false);
  });
});

describe("reading the pre-order tag from Shopify", () => {
  function cartWith(tags: string[]) {
    vi.mocked(shopifyFetch).mockResolvedValue({
      data: { cart: {
        cost: { subtotalAmount: { amount: "2299.00" }, totalAmount: { amount: "2299.00", currencyCode: "INR" } },
        lines: {
          nodes: [
            {
              quantity: 1,
              merchandise: {
                id: "gid://shopify/ProductVariant/51389317808385",
                sku: "JZM-CVX18-WKD",
                title: "Default Title",
                price: { amount: "2299.00" },
                product: { title: "The Weeknd", tags, featuredImage: { url: "https://cdn.shopify.com/x.jpg" } },
              },
            },
          ],
        },
      } },
    } as never);
  }

  it("marks a product tagged preorder as a pre-order line", async () => {
    cartWith(["Convex", "preorder", "artist edition"]);
    const cart = await fetchCartForOrder("gid://shopify/Cart/c?key=k");
    expect(cart?.lines[0].preorder).toBe(true);
  });

  it("treats the tag case-insensitively and ignores spaces", async () => {
    cartWith([" PreOrder "]);
    const cart = await fetchCartForOrder("gid://shopify/Cart/c?key=k");
    expect(cart?.lines[0].preorder).toBe(true);
  });

  it("does not mark an untagged product", async () => {
    cartWith(["Convex"]);
    const cart = await fetchCartForOrder("gid://shopify/Cart/c?key=k");
    expect(cart?.lines[0].preorder).toBe(false);
  });
});

describe("fulfilment of a pre-order", () => {
  const notes = encodeCheckoutNotes({ cartId: "gid://shopify/Cart/c?key=1" });
  const customer_details = { email: "asha@example.com", contact: "+919876543210", shipping_address: { name: "Asha Rao", line1: "12 MG Road", city: "Bengaluru", state: "Karnataka", zipcode: "560038" } };
  const cart = {
    totalPaise: 229900,
    currency: "INR",
    lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1, sku: "W", title: "Weeknd", unitPaise: 229900, imageUrl: "", preorder: true }],
  };

  function deps(amount: number): FulfilDeps {
    return {
      fetchOrder: vi.fn(async () => ({ id: "order_1", amount, amount_paid: 0, currency: "INR", receipt: null, status: "paid", notes, customer_details }) as never),
      fetchPayment: vi.fn(async () => ({ id: "pay_1", order_id: "order_1", amount, currency: "INR", status: "captured", method: "upi" }) as never),
      fetchCart: vi.fn(async () => cart as never),
      createOrder: vi.fn(async () => ({ id: "gid://shopify/Order/9", name: "#1100" })),
      refund: vi.fn(async () => ({ refunded: true, message: "ok" })),
    };
  }
  const input = { razorpayOrderId: "order_1", razorpayPaymentId: "pay_1" };

  it("creates the order when the customer paid the 40% deposit", async () => {
    const d = deps(91960);
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: true });
    expect(vi.mocked(d.createOrder).mock.calls[0][0]).toMatchObject({ preorder: true, amountPaise: 91960 });
  });

  it("refuses to create an order for the full price when the order is a deposit order", async () => {
    const d = deps(229900);
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: false, reason: "amount_mismatch" });
    expect(d.createOrder).not.toHaveBeenCalled();
  });

  it("refuses a deposit that is short by even one paisa", async () => {
    const d = deps(91959);
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ reason: "amount_mismatch" });
  });

  it("a normal, non pre-order cart still needs the full price", async () => {
    const normalCart = { ...cart, lines: [{ ...cart.lines[0], preorder: false }] };
    const d = { ...deps(229900), fetchCart: vi.fn(async () => normalCart as never) };
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: true });
    expect(vi.mocked(d.createOrder).mock.calls[0][0]).toMatchObject({ preorder: false, amountPaise: 229900 });
  });
});

describe("the Shopify order for a pre-order", () => {
  const base = {
    razorpayPaymentId: "pay_1",
    razorpayOrderId: "order_1",
    email: "asha@example.com",
    shipping: { name: "Asha Rao", phone: "9876543210", address1: "12 MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560038" },
    lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1 }],
    currency: "INR" as const,
  };

  it("is tagged Pre-order and records only the deposit as paid", () => {
    const input = buildShopifyOrderInput({ ...base, preorder: true, amountPaise: 91960 });
    expect(input.tags).toContain("Pre-order");
    expect(input.transactions[0].amountSet.shopMoney.amount).toBe("919.60");
  });

  it("a normal order is not tagged Pre-order", () => {
    const input = buildShopifyOrderInput({ ...base, amountPaise: 229900 });
    expect(input.tags).not.toContain("Pre-order");
  });
});
