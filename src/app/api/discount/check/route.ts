import { NextResponse } from "next/server";
import { createShopifyCart, applyCartDiscount } from "@/lib/shopify/cart";
import { normaliseDiscountCode, discountAmountPaise } from "@/lib/checkout/discount";
import { isPublicCode } from "@/lib/checkout/publicOffers";
import { findRedemption } from "@/lib/checkout/discountLedger";
import { isRateLimited, recordRateLimitFailure } from "@/lib/enquiry/rateLimit";

/** Failed code attempts allowed per client in a 10-minute window. Valid codes never count. */
const FAILED_ATTEMPTS = 10;

export const dynamic = "force-dynamic";

/** Before-discount total of the cart, from the cart as created (before the code). Falls back to the given value. */
function beforeDiscountPaise(
  cart: { cost?: { totalAmount?: { amount: string } } } | null,
  fallback: number
): number {
  const amount = cart?.cost?.totalAmount?.amount;
  return amount ? Math.round(parseFloat(amount) * 100) : fallback;
}

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/**
 * Tells the customer, before payment, whether a discount code works for their cart and what the new total would be.
 * This does not reserve the code: it is only claimed when payment is confirmed. Rate-limited to stop code guessing.
 */
export async function POST(req: Request) {
  const key = `discount-check:${clientIp(req)}`;
  const limit = isRateLimited(key, Date.now(), FAILED_ATTEMPTS);
  if (limit.limited) {
    return NextResponse.json(
      { valid: false, error: "Too many attempts. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: { items?: unknown; code?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ valid: false, error: "Invalid request." }, { status: 400 });
  }

  const items = Array.isArray(body.items) ? body.items : [];
  const valid = items.every(
    (i) =>
      i &&
      typeof i.merchandiseId === "string" &&
      /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(i.merchandiseId) &&
      Number.isInteger(i.quantity) &&
      i.quantity > 0 &&
      i.quantity <= 50
  );
  if (items.length === 0 || !valid) {
    return NextResponse.json({ valid: false, error: "Your cart is empty." }, { status: 400 });
  }

  const code = normaliseDiscountCode(body.code);
  if (!code) {
    return NextResponse.json({ valid: false, error: "Enter a valid discount code." }, { status: 422 });
  }

  try {
    const cart = await createShopifyCart(items);
    if (!cart) return NextResponse.json({ valid: false, error: "We could not check your cart. Please try again." }, { status: 502 });

    const applied = await applyCartDiscount(cart.id, code);
    if (!applied.applicable) {
      recordRateLimitFailure(key);
      return NextResponse.json({ valid: false, error: applied.message }, { status: 422 });
    }
    // Public offers are reusable (Shopify limits them per customer). Every other code is one-time.
    const reusable = await isPublicCode(code).catch(() => false);
    const redeemed = reusable ? null : await findRedemption(code).catch(() => null);
    if (redeemed) {
      recordRateLimitFailure(key);
      return NextResponse.json({ valid: false, error: "This discount code has already been used." }, { status: 422 });
    }
    return NextResponse.json({
      valid: true,
      code,
      subtotalPaise: applied.subtotalPaise,
      totalPaise: applied.totalPaise,
      // The cart total before the code was applied (created above) is the true before-discount amount.
      savingPaise: discountAmountPaise(beforeDiscountPaise(cart, applied.subtotalPaise), applied.totalPaise),
      message: "Discount applied.",
    });
  } catch (error) {
    console.error("Discount check failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ valid: false, error: "We could not check this code right now. Please try again." }, { status: 503 });
  }
}
