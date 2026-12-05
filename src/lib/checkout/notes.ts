/**
 * Razorpay order notes (at most 15 keys, each value at most 256 characters). We store only the Shopify cart ID.
 * Delivery details are not stored here: Magic Checkout collects them, and the server reads them back from the
 * Razorpay order after payment (see razorpayCustomer.ts).
 */
export const MAX_NOTE_VALUE = 256;

const CART_ID = /^gid:\/\/shopify\/Cart\/[A-Za-z0-9?=&_\-]+$/;

export function encodeCheckoutNotes(input: { cartId: string; discountCode?: string | null }): Record<string, string> {
  const notes: Record<string, string> = { cart_id: input.cartId };
  if (input.discountCode) notes.discount_code = input.discountCode;
  for (const [key, value] of Object.entries(notes)) {
    if (value.length > MAX_NOTE_VALUE) {
      throw new Error(`Checkout note "${key}" is longer than ${MAX_NOTE_VALUE} characters`);
    }
  }
  return notes;
}

/** Returns the Shopify cart ID, or null if the notes are missing or malformed. */
export function decodeCheckoutNotes(notes: Record<string, string> | undefined): { cartId: string; discountCode: string | null } | null {
  if (!notes) return null;
  if (!CART_ID.test(notes.cart_id ?? "")) return null;
  const code = notes.discount_code && /^[A-Z0-9_-]{3,30}$/.test(notes.discount_code) ? notes.discount_code : null;
  return { cartId: notes.cart_id, discountCode: code };
}
