import { PRODUCT_PREFERENCES, PURCHASE_INTENTS, type ProductPreference, type PurchaseIntent } from "./options";

export interface EnquiryInput {
  name: string;
  phone: string; // E.164, for example +919876543210
  email?: string;
  productPreference: ProductPreference;
  purchaseIntent: PurchaseIntent;
  idempotencyKey: string;
  website?: string; // honeypot: must stay empty
}

export interface ValidEnquiry extends Omit<EnquiryInput, "email" | "website"> {
  email: string | null;
}

export type ValidationResult =
  | { ok: true; value: ValidEnquiry }
  | { ok: false; errors: Partial<Record<keyof EnquiryInput, string>> };

const E164 = /^\+[1-9]\d{7,14}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Strips spaces, dashes and brackets, then checks the number is a valid international (E.164) phone number. */
export function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, "");
}

export function validateEnquiry(input: Partial<EnquiryInput>): ValidationResult {
  const errors: Partial<Record<keyof EnquiryInput, string>> = {};

  // Honeypot: a bot fills the hidden field. Reject quietly with a generic message.
  if (input.website && input.website.trim() !== "") {
    errors.website = "Invalid submission";
  }

  const name = (input.name ?? "").trim();
  if (name.length < 2 || name.length > 80) errors.name = "Please enter your name";

  const phone = normalizePhone(input.phone ?? "");
  if (!E164.test(phone)) errors.phone = "Enter a valid phone number with country code, for example +91 98765 43210";

  const email = (input.email ?? "").trim();
  if (email !== "" && (!EMAIL.test(email) || email.length > 254)) {
    errors.email = "Enter a valid email address, or leave it empty";
  }

  if (!PRODUCT_PREFERENCES.some((o) => o.value === input.productPreference)) {
    errors.productPreference = "Please choose a product preference";
  }
  if (!PURCHASE_INTENTS.some((o) => o.value === input.purchaseIntent)) {
    errors.purchaseIntent = "Please choose where you are in your buying journey";
  }

  if (!UUID_V4.test(input.idempotencyKey ?? "")) {
    errors.idempotencyKey = "Missing submission key. Please reload and try again.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      name,
      phone,
      email: email === "" ? null : email.toLowerCase(),
      productPreference: input.productPreference as ProductPreference,
      purchaseIntent: input.purchaseIntent as PurchaseIntent,
      idempotencyKey: input.idempotencyKey as string,
    },
  };
}
