// Discount codes (server-side rules). A code is applied to the Shopify cart, checked for one-time use, and recorded on
// the Shopify order. The amounts below are in paise (integers).

export interface CartUnit {
  unitPaise: number;
  quantity: number;
}

/** Codes are letters, digits, dash and underscore, 3 to 30 characters. Returns null for anything else. */
export function normaliseDiscountCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  return /^[A-Z0-9_-]{3,30}$/.test(code) ? code : null;
}

/** Discount in paise between the cart subtotal and the discounted total. Never negative. */
export function discountAmountPaise(subtotalPaise: number, totalPaise: number): number {
  return Math.max(0, Math.round(subtotalPaise) - Math.round(totalPaise));
}

/**
 * Splits a discounted total across the cart so that Razorpay's line items add up to exactly the payable amount.
 * Each unit becomes its own line of quantity 1, so every offer price is a whole number of paise. The last unit takes
 * the rounding difference. Throws if the target is not a discount of the subtotal.
 */
export function discountedLineItems(units: CartUnit[], targetPaise: number): { unitPaise: number; offerPaise: number; index: number }[] {
  const subtotal = units.reduce((sum, u) => sum + u.unitPaise * u.quantity, 0);
  if (subtotal <= 0) throw new Error("Cart subtotal must be above zero");
  if (targetPaise <= 0 || targetPaise > subtotal) throw new Error("Discounted total must be above zero and no more than the subtotal");

  const flat: { unitPaise: number }[] = [];
  for (const u of units) for (let q = 0; q < u.quantity; q++) flat.push({ unitPaise: u.unitPaise });

  let assigned = 0;
  const out = flat.map((f, index) => {
    const isLast = index === flat.length - 1;
    const offer = isLast
      ? targetPaise - assigned
      : Math.round((f.unitPaise * targetPaise) / subtotal);
    assigned += offer;
    return { unitPaise: f.unitPaise, offerPaise: offer, index };
  });
  if (out[out.length - 1].offerPaise < 0) throw new Error("Discount cannot be split across the cart");
  return out;
}
