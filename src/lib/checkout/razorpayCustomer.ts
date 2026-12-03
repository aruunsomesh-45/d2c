import { validateShipping, type ValidShipping } from "./shipping";

/**
 * Reads the delivery address and contact that Magic Checkout collected, from the Razorpay order.
 * Field names follow Razorpay's order object (customer_details.shipping_address). The parser accepts the
 * common spellings and validates the result with the same rules as the checkout form. If anything required is
 * missing or invalid, it returns null and the order is not created.
 */
export function shippingFromRazorpayOrder(order: { customer_details?: unknown }): ValidShipping | null {
  const cd = (order.customer_details ?? {}) as Record<string, unknown>;
  const addr = ((cd.shipping_address ?? cd.shippingAddress ?? {}) as Record<string, unknown>);
  const str = (v: unknown) => (typeof v === "string" ? v : "");

  // Email is optional here: Magic Checkout may not return one, and the payment must still become an order.
  const rawEmail = str(cd.email).trim().toLowerCase();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawEmail) && rawEmail.length <= 254;
  const result = validateShipping({
    name: str(addr.name) || str(cd.name),
    email: emailOk ? rawEmail : "",
    phone: str(cd.contact) || str(addr.contact),
    address1: str(addr.line1) || str(addr.address1),
    address2: str(addr.line2) || str(addr.address2),
    city: str(addr.city),
    state: str(addr.state),
    pincode: str(addr.zipcode) || str(addr.postal_code) || str(addr.pincode),
  }, { requireEmail: false });
  return result.ok ? result.value : null;
}
