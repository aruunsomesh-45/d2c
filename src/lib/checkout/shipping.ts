import { normalizePhone } from "@/lib/enquiry/validate";

export interface ShippingInput {
  name: string;
  email: string;
  phone: string; // E.164 once normalised
  address1: string;
  address2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ValidShipping extends Omit<ShippingInput, "phone" | "email"> {
  phone: string;
  email: string;
}

export type ShippingResult =
  | { ok: true; value: ValidShipping }
  | { ok: false; errors: Partial<Record<keyof ShippingInput, string>> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const E164 = /^\+[1-9]\d{7,14}$/;
const PINCODE = /^[1-9]\d{5}$/;

/**
 * Checks delivery details. `requireEmail: false` is used for Magic Checkout orders, where the email is optional:
 * a payment must never be refused for a missing email, because the customer has already paid.
 */
export function validateShipping(input: Partial<ShippingInput>, options: { requireEmail?: boolean } = {}): ShippingResult {
  const errors: Partial<Record<keyof ShippingInput, string>> = {};
  const name = (input.name ?? "").trim();
  if (name.length < 2 || name.length > 80) errors.name = "Enter your full name";

  const email = (input.email ?? "").trim().toLowerCase();
  const requireEmail = options.requireEmail !== false;
  if (requireEmail && (!EMAIL.test(email) || email.length > 254)) errors.email = "Enter a valid email for your order confirmation";

  const phone = normalizePhone(input.phone ?? "");
  if (!E164.test(phone)) errors.phone = "Enter a valid phone number with country code, for example +91 98765 43210";

  const address1 = (input.address1 ?? "").trim();
  if (address1.length < 5 || address1.length > 120) errors.address1 = "Enter your street address";

  const city = (input.city ?? "").trim();
  if (city.length < 2 || city.length > 60) errors.city = "Enter your city";

  const state = (input.state ?? "").trim();
  if (state.length < 2 || state.length > 60) errors.state = "Choose your state";

  const pincode = (input.pincode ?? "").trim();
  if (!PINCODE.test(pincode)) errors.pincode = "Enter a valid 6-digit PIN code";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      email,
      phone,
      address1,
      address2: (input.address2 ?? "").trim() || undefined,
      city,
      state,
      pincode,
    },
  };
}
