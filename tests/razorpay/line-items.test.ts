import { describe, it, expect } from "vitest";
import { buildRazorpayLineItems, safeImageUrl, type CartLineForRazorpay } from "@/lib/razorpay/lineItems";

const line = (over: Partial<CartLineForRazorpay> = {}): CartLineForRazorpay => ({
  variantId: "gid://shopify/ProductVariant/51387300217089",
  quantity: 1,
  sku: "JZM-CVX-12",
  title: "Classic Convex Mirror",
  unitPaise: 99900,
  imageUrl: "https://cdn.shopify.com/s/files/1/x.jpg",
  ...over,
});

describe("Razorpay line items", () => {
  it("builds a normal line and totals it correctly", () => {
    const { items, totalPaise } = buildRazorpayLineItems([line({ quantity: 2 })]);
    expect(items[0]).toMatchObject({ sku: "JZM-CVX-12", price: 99900, offer_price: 99900, quantity: 2 });
    expect(totalPaise).toBe(199800);
  });

  it("uses the variant number when a variant has no SKU, instead of sending an empty one", () => {
    const { items } = buildRazorpayLineItems([line({ sku: null })]);
    expect(items[0].sku).toBe("VARIANT-51387300217089");
  });

  it("treats a blank SKU the same as a missing one", () => {
    const { items } = buildRazorpayLineItems([line({ sku: "   " })]);
    expect(items[0].sku).toBe("VARIANT-51387300217089");
  });

  it("rounds prices and quantities to whole numbers", () => {
    const { items, totalPaise } = buildRazorpayLineItems([line({ unitPaise: 99900.4, quantity: 2.2 })]);
    expect(Number.isInteger(items[0].price)).toBe(true);
    expect(items[0].quantity).toBe(2);
    expect(totalPaise).toBe(199800);
  });

  it("never sends a negative price or a quantity below one", () => {
    const { items } = buildRazorpayLineItems([line({ unitPaise: -50, quantity: 0 })]);
    expect(items[0].price).toBe(0);
    expect(items[0].quantity).toBe(1);
  });

  it("falls back to a readable name when the title is blank", () => {
    const { items } = buildRazorpayLineItems([line({ title: "   " })]);
    expect(items[0].name).toBe("Juztmirrors mirror");
  });

  it("trims long names to Razorpay's limits", () => {
    const { items } = buildRazorpayLineItems([line({ title: "x".repeat(400) })]);
    expect(items[0].name.length).toBe(120);
    expect(items[0].description.length).toBe(250);
  });

  it("totals several lines together", () => {
    const { totalPaise } = buildRazorpayLineItems([
      line({ unitPaise: 99900, quantity: 1 }),
      line({ variantId: "gid://shopify/ProductVariant/2", unitPaise: 149900, quantity: 2 }),
    ]);
    expect(totalPaise).toBe(99900 + 149900 * 2);
  });
});

describe("image URLs sent to Razorpay", () => {
  it("keeps a normal https image", () => {
    expect(safeImageUrl("https://cdn.shopify.com/a.jpg")).toBe("https://cdn.shopify.com/a.jpg");
  });

  it.each([null, undefined, "", "not a url", "http://insecure.example.com/a.jpg", "javascript:alert(1)"])("drops %j", (url) => {
    expect(safeImageUrl(url as string | null)).toBeUndefined();
  });

  it("drops an absurdly long URL", () => {
    expect(safeImageUrl("https://example.com/" + "a".repeat(3000))).toBeUndefined();
  });

  it("leaves image_url out of the line rather than sending a bad one", () => {
    const { items } = buildRazorpayLineItems([line({ imageUrl: "not a url" })]);
    expect(items[0].image_url).toBeUndefined();
  });
});
