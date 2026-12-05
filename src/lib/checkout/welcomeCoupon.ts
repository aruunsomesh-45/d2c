// Welcome coupon: a 10% one-time code created in Shopify for each website sign-up. The code is shown to the visitor
// straight away. Checkout applies it through the normal discount path (cart rules plus the one-time-use record).
import { randomInt } from "node:crypto";
import { adminGraphql } from "@/lib/shopify/admin";

export const WELCOME_PERCENT = 10;
const PREFIX = "WELCOME10";
// No look-alike characters (0/O, 1/I), so the code is easy to read and type.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const DISCOUNT_CREATE = /* GraphQL */ `
  mutation discountCodeBasicCreate($basicCodeDiscount: DiscountCodeBasicInput!) {
    discountCodeBasicCreate(basicCodeDiscount: $basicCodeDiscount) {
      codeDiscountNode { id }
      userErrors { field message code }
    }
  }
`;

/** A new random code, for example WELCOME10-K7Q2XM9B. Always valid for normaliseDiscountCode (3-30 characters). */
export function newWelcomeCode(): string {
  let suffix = "";
  for (let i = 0; i < 8; i++) suffix += ALPHABET[randomInt(ALPHABET.length)];
  return `${PREFIX}-${suffix}`;
}

/**
 * Creates the code in Shopify: 10% off the whole order, usable once. Resolves with the code only after Shopify confirms.
 * Throws ShopifyAdminError when Shopify is unavailable or rejects the request.
 */
export async function createWelcomeCoupon(): Promise<string> {
  const code = newWelcomeCode();
  const now = new Date().toISOString();
  const data = await adminGraphql<{
    discountCodeBasicCreate: { codeDiscountNode: { id: string } | null; userErrors: { message: string }[] };
  }>(DISCOUNT_CREATE, {
    basicCodeDiscount: {
      title: `Website welcome ${code}`,
      code,
      startsAt: now,
      appliesOncePerCustomer: true,
      usageLimit: 1,
      customerSelection: { all: true },
      customerGets: { value: { percentage: WELCOME_PERCENT / 100 }, items: { all: true } },
    },
  });

  const { codeDiscountNode, userErrors } = data.discountCodeBasicCreate;
  if (userErrors.length || !codeDiscountNode) {
    throw new Error(`Voucher not created: ${userErrors[0]?.message ?? "unknown"}`);
  }
  return code;
}
