import { NextResponse } from "next/server";
import { createShopifyCart, fetchCartForOrder } from "@/lib/shopify/cart";
import { toPaise } from "@/lib/razorpay/payment";
import { createRazorpayOrder, RazorpayApiError } from "@/lib/razorpay/orders";
import { buildRazorpayLineItems } from "@/lib/razorpay/lineItems";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";

export const dynamic = "force-dynamic";

/**
 * Creates a Razorpay order for the current cart. Prices, names and SKUs come from Shopify's cart, never from the
 * browser. Delivery details are collected by Magic Checkout inside Razorpay, so the form is not asked for here.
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
      /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(i.merchandiseId) &&
      Number.isInteger(i.quantity) &&
      i.quantity > 0 &&
      i.quantity <= 50
  );
  if (items.length === 0 || !valid) {
    return NextResponse.json({ error: "Cart is empty or invalid" }, { status: 400 });
  }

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

  // Line items come from Shopify's cart, so the names and prices Razorpay shows are the ones Shopify charges.
  const shopifyCart = await fetchCartForOrder(cart.id);
  if (!shopifyCart || shopifyCart.lines.length === 0) {
    return NextResponse.json({ error: "Could not read your cart. Please try again." }, { status: 502 });
  }
  const { items: lineItems, totalPaise: lineItemsTotal } = buildRazorpayLineItems(shopifyCart.lines);
  if (lineItemsTotal !== amountPaise) {
    return NextResponse.json({ error: "Your cart total changed. Please review your cart and try again." }, { status: 409 });
  }

  try {
    const order = await createRazorpayOrder(
      {
        amountPaise,
        currency: "INR",
        receipt: `rcpt_${Date.now().toString(36)}`,
        lineItems,
        lineItemsTotalPaise: lineItemsTotal,
        notes: encodeCheckoutNotes({ cartId: cart.id }),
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
    // Razorpay's reason (for example which field it rejected) is logged on the server only. It never reaches the browser.
    if (error instanceof RazorpayApiError) {
      console.error(`Razorpay order rejected (${error.status}): ${error.body.slice(0, 500)}`);
    } else {
      console.error("Razorpay order creation failed:", error instanceof Error ? error.message : error);
    }
    return NextResponse.json({ error: "Could not create payment order" }, { status: 502 });
  }
}
