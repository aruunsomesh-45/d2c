import { describe, it, expect, vi } from "vitest";
import { fulfilPaidPayment, type FulfilDeps } from "@/lib/checkout/fulfil";
import { shippingFromRazorpayOrder } from "@/lib/checkout/razorpayCustomer";
import { validateShipping } from "@/lib/checkout/shipping";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";
import { buildShopifyOrderInput } from "@/lib/shopify/orders";

// Regression: a captured ₹1 payment (pay_U7Wr729…) had an empty email from Magic Checkout, so no order was created.
const CART = "gid://shopify/Cart/abc123?key=xyz";
const notes = encodeCheckoutNotes({ cartId: CART });
const address = { name: "Asha Rao", line1: "12 MG Road", city: "Bengaluru", state: "Karnataka", zipcode: "560038" };
const cart = {
  totalPaise: 100,
  currency: "INR",
  lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1, sku: "T", title: "Test", unitPaise: 100, imageUrl: "" }],
};

describe("Magic Checkout orders without an email", () => {
  it("reads the delivery details even when the email is empty", () => {
    const s = shippingFromRazorpayOrder({ customer_details: { email: "", contact: "+919876543210", shipping_address: address } });
    expect(s).not.toBeNull();
    expect(s?.email).toBe("");
  });

  it("reads the delivery details when the email is missing altogether", () => {
    const s = shippingFromRazorpayOrder({ customer_details: { contact: "+919876543210", shipping_address: address } });
    expect(s).not.toBeNull();
  });

  it("still refuses a malformed email as an email, without refusing the payment", () => {
    const s = shippingFromRazorpayOrder({ customer_details: { email: "not-an-email", contact: "+919876543210", shipping_address: address } });
    expect(s).not.toBeNull();
    expect(s?.email).toBe("");
  });

  it("still refuses a missing address (the order cannot be delivered without it)", () => {
    expect(shippingFromRazorpayOrder({ customer_details: { email: "", contact: "+919876543210" } })).toBeNull();
  });

  it("the checkout form still requires an email (only Magic Checkout relaxes it)", () => {
    const r = validateShipping({ name: "Asha Rao", phone: "+919876543210", address1: "12 MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560038", email: "" });
    expect(r.ok).toBe(false);
  });

  it("creates the order for a captured payment with an empty email", async () => {
    const order = {
      id: "order_1", amount: 100, amount_paid: 0, currency: "INR", receipt: null, status: "paid", notes,
      customer_details: { email: "", contact: "+919876543210", shipping_address: address },
    };
    const deps: FulfilDeps = {
      fetchOrder: vi.fn(async () => order as never),
      fetchPayment: vi.fn(async () => ({ id: "pay_1", order_id: "order_1", amount: 100, currency: "INR", status: "captured", method: "upi" }) as never),
      fetchCart: vi.fn(async () => cart as never),
      createOrder: vi.fn(async () => ({ id: "gid://shopify/Order/9", name: "#1003" })),
    };
    const r = await fulfilPaidPayment({ razorpayOrderId: "order_1", razorpayPaymentId: "pay_1" }, deps);
    expect(r).toMatchObject({ ok: true, order: { name: "#1003" } });
  });

  it("omits the email on the Shopify order when there is none", () => {
    const input = buildShopifyOrderInput({
      razorpayPaymentId: "pay_1",
      razorpayOrderId: "order_1",
      email: "",
      shipping: { name: "Asha Rao", phone: "9876543210", address1: "12 MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560038" },
      lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1 }],
      amountPaise: 100,
      currency: "INR",
    });
    expect(input).not.toHaveProperty("email");
    expect(input.shippingAddress.firstName).toBe("Asha");
  });

  it("keeps the email on the Shopify order when there is one", () => {
    const input = buildShopifyOrderInput({
      razorpayPaymentId: "pay_1",
      razorpayOrderId: "order_1",
      email: "asha@example.com",
      shipping: { name: "Asha Rao", phone: "9876543210", address1: "12 MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560038" },
      lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1 }],
      amountPaise: 100,
      currency: "INR",
    });
    expect(input.email).toBe("asha@example.com");
  });
});
