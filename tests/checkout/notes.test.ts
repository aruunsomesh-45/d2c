import { describe, it, expect } from "vitest";
import { encodeCheckoutNotes, decodeCheckoutNotes, MAX_NOTE_VALUE } from "@/lib/checkout/notes";
import { validateShipping } from "@/lib/checkout/shipping";

const CART = "gid://shopify/Cart/abc123?key=xyz";

function ship(over: Record<string, string> = {}) {
  const r = validateShipping({
    name: "Asha Rao",
    email: "asha@example.com",
    phone: "+919876543210",
    address1: "12 MG Road, Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    ...over,
  });
  if (!r.ok) throw new Error("fixture invalid");
  return r.value;
}

describe("checkout notes", () => {
  it("round-trips the cart ID and delivery details", () => {
    const back = decodeCheckoutNotes(encodeCheckoutNotes({ cartId: CART, shipping: ship() }));
    expect(back?.cartId).toBe(CART);
    expect(back?.shipping.pincode).toBe("560038");
    expect(back?.shipping.email).toBe("asha@example.com");
  });

  it("refuses to store a value over Razorpay's 256-character limit", () => {
    const long = "x".repeat(MAX_NOTE_VALUE + 1);
    const shipping = { ...ship(), address2: long }; // address line 2 has no length cap, so it can exceed 256
    expect(() => encodeCheckoutNotes({ cartId: CART, shipping })).toThrow(/256/);
  });

  it("refuses notes without a Shopify cart ID", () => {
    const notes = encodeCheckoutNotes({ cartId: CART, shipping: ship() });
    expect(decodeCheckoutNotes({ ...notes, cart_id: "not-a-cart" })).toBeNull();
  });

  it("refuses notes with invalid delivery details", () => {
    const notes = encodeCheckoutNotes({ cartId: CART, shipping: ship() });
    expect(decodeCheckoutNotes({ ...notes, ship_pincode: "12" })).toBeNull();
  });

  it("refuses missing notes", () => {
    expect(decodeCheckoutNotes(undefined)).toBeNull();
  });
});
