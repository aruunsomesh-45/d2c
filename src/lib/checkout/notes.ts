import { validateShipping, type ValidShipping } from "./shipping";

/**
 * Razorpay stores order notes: at most 15 keys, each value at most 256 characters.
 * We keep the delivery details and the Shopify cart ID there, so the server can create the Shopify order
 * later from what it already knows, even if the browser is gone.
 */
export const MAX_NOTE_VALUE = 256;

export interface CheckoutNotes {
  cartId: string;
  shipping: ValidShipping;
}

const CART_ID = /^gid:\/\/shopify\/Cart\/[A-Za-z0-9?=&_\-]+$/;

export function encodeCheckoutNotes(input: CheckoutNotes): Record<string, string> {
  const notes: Record<string, string> = {
    cart_id: input.cartId,
    ship_name: input.shipping.name,
    ship_email: input.shipping.email,
    ship_phone: input.shipping.phone,
    ship_address1: input.shipping.address1,
    ship_address2: input.shipping.address2 ?? "",
    ship_city: input.shipping.city,
    ship_state: input.shipping.state,
    ship_pincode: input.shipping.pincode,
  };
  for (const [key, value] of Object.entries(notes)) {
    if (value.length > MAX_NOTE_VALUE) {
      throw new Error(`Checkout note "${key}" is longer than ${MAX_NOTE_VALUE} characters`);
    }
  }
  return notes;
}

/** Reads the notes back and checks them again. Anything missing or malformed is refused. */
export function decodeCheckoutNotes(notes: Record<string, string> | undefined): CheckoutNotes | null {
  if (!notes) return null;
  if (!CART_ID.test(notes.cart_id ?? "")) return null;
  const shipping = validateShipping({
    name: notes.ship_name,
    email: notes.ship_email,
    phone: notes.ship_phone,
    address1: notes.ship_address1,
    address2: notes.ship_address2,
    city: notes.ship_city,
    state: notes.ship_state,
    pincode: notes.ship_pincode,
  });
  if (!shipping.ok) return null;
  return { cartId: notes.cart_id, shipping: shipping.value };
}
