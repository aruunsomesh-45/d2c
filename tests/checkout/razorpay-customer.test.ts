import { describe, it, expect } from "vitest";
import { shippingFromRazorpayOrder } from "@/lib/checkout/razorpayCustomer";

const good = {
  customer_details: {
    email: "Asha@Example.com",
    contact: "+919876543210",
    shipping_address: { name: "Asha Rao", line1: "12 MG Road", line2: "Near park", city: "Bengaluru", state: "Karnataka", zipcode: "560038" },
  },
};

describe("shippingFromRazorpayOrder", () => {
  it("reads and validates the address Magic Checkout collected", () => {
    const s = shippingFromRazorpayOrder(good);
    expect(s).toMatchObject({ name: "Asha Rao", email: "asha@example.com", phone: "+919876543210", pincode: "560038", state: "Karnataka" });
  });

  it("returns null when the address is missing", () => {
    expect(shippingFromRazorpayOrder({})).toBeNull();
  });

  it("returns null when the PIN code is invalid", () => {
    const bad = { customer_details: { ...good.customer_details, shipping_address: { ...good.customer_details.shipping_address, zipcode: "12" } } };
    expect(shippingFromRazorpayOrder(bad)).toBeNull();
  });

  it("accepts the postal_code spelling as well", () => {
    const alt = { customer_details: { ...good.customer_details, shipping_address: { ...good.customer_details.shipping_address, zipcode: undefined, postal_code: "560038" } } };
    expect(shippingFromRazorpayOrder(alt)?.pincode).toBe("560038");
  });
});
