import { NextResponse } from "next/server";
import { createShopifyCart } from "@/lib/shopify/cart";
import { toPaise } from "@/lib/razorpay/payment";
import { createRazorpayOrder, RazorpayApiError } from "@/lib/razorpay/orders";
import { validateShipping } from "@/lib/checkout/shipping";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";

export const dynamic = "force-dynamic";

/**
 * Creates a Razorpay order for the current cart. The amount comes from Shopify's own cart total,
 * never from the browser, so a client cannot change what it pays.
 */
export async function POST(req: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    console.error("Razorpay keys are not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)");
    return NextResponse.json({ error: "Payments are not available right now. Please try again shortly." }, { status: 500 });
  }

  let body: { items?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const items = Array.isArray(body.items) ? body.items : [];
  const valid = items.every(
    (i) =>
      i &&
      typeof i.merchandiseId === "string" &&
      Number.isInteger(i.quantity) &&
      i.quantity > 0 &&
      i.quantity <= 50
  );
  if (items.length === 0 || !valid) {
    return NextResponse.json({ error: "Cart is empty or invalid" }, { status: 400 });
  }

  // Delivery details are required and validated here, on the server.
  const shippingResult = validateShipping((body as { shipping?: Record<string, string> }).shipping ?? {});
  if (!shippingResult.ok) {
    return NextResponse.json({ error: "Please check your delivery details.", errors: shippingResult.errors }, { status: 400 });
  }
  const shipping = shippingResult.value;

  const cart = await createShopifyCart(items);
  if (!cart) {
    return NextResponse.json({ error: "Could not price the cart" }, { status: 502 });
  }

  const total = cart.cost.totalAmount;
  if (total.currencyCode !== "INR") {
    return NextResponse.json({ error: "Only INR checkout is supported" }, { status: 422 });
  }

  let amountPaise: number;
  try {
    amountPaise = toPaise(total.amount);
  } catch {
    return NextResponse.json({ error: "Could not read cart total" }, { status: 502 });
  }
  if (amountPaise <= 0) {
    return NextResponse.json({ error: "Cart total must be above zero" }, { status: 422 });
  }

  try {
    const order = await createRazorpayOrder(
      {
        amountPaise,
        currency: "INR",
        receipt: `rcpt_${Date.now().toString(36)}`,
        // Delivery details and the Shopify cart ID, so the server can create the Shopify order from this record.
        notes: encodeCheckoutNotes({ cartId: cart.id, shipping }),
      },
      { keyId, keySecret }
    );
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (error) {
    console.error("Razorpay order creation failed:", error instanceof RazorpayApiError ? error.status : error);
    return NextResponse.json({ error: "Could not create payment order" }, { status: 502 });
  }
}
