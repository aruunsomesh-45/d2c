import { describe, it, expect } from "vitest";
import { encodeCheckoutNotes, decodeCheckoutNotes, MAX_NOTE_VALUE } from "@/lib/checkout/notes";

const CART = "gid://shopify/Cart/abc123?key=xyz";

describe("checkout notes", () => {
  it("round-trips the Shopify cart ID", () => {
    expect(decodeCheckoutNotes(encodeCheckoutNotes({ cartId: CART }))).toEqual({ cartId: CART, discountCode: null });
  });

  it("stores only the cart ID, never delivery details", () => {
    const notes = encodeCheckoutNotes({ cartId: CART });
    expect(Object.keys(notes)).toEqual(["cart_id"]);
  });

  it("refuses a cart ID over Razorpay's limit", () => {
    expect(() => encodeCheckoutNotes({ cartId: "gid://shopify/Cart/" + "x".repeat(MAX_NOTE_VALUE) })).toThrow(/256/);
  });

  it("refuses notes without a valid Shopify cart ID", () => {
    expect(decodeCheckoutNotes({ cart_id: "not-a-cart" })).toBeNull();
    expect(decodeCheckoutNotes(undefined)).toBeNull();
  });
});
