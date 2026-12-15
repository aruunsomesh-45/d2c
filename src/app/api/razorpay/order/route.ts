import { NextResponse } from "next/server";
import { createShopifyCart, fetchCartForOrder, applyCartDiscount } from "@/lib/shopify/cart";
import { toPaise } from "@/lib/razorpay/payment";
import { createRazorpayOrder, RazorpayApiError } from "@/lib/razorpay/orders";
import { buildRazorpayLineItems } from "@/lib/razorpay/lineItems";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";
import { discountedLineItems, normaliseDiscountCode } from "@/lib/checkout/discount";
import { isPublicCode } from "@/lib/checkout/publicOffers";
import { depositPaise, hasPreorder } from "@/lib/checkout/preorder";
import { findRedemption } from "@/lib/checkout/discountLedger";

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

  let body: { items?: unknown; discountCode?: unknown };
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

  // Optional discount code: applied to the Shopify cart, checked against Shopify's rules and the one-time-use record.
  let discountCode: string | null = null;
  let discountedTotal: number | null = null;
  if (body.discountCode !== undefined && body.discountCode !== null && body.discountCode !== "") {
    discountCode = normaliseDiscountCode(body.discountCode);
    if (!discountCode) {
      return NextResponse.json({ error: "Enter a valid discount code." }, { status: 422 });
    }
    const applied = await applyCartDiscount(cart.id, discountCode).catch(() => null);
    if (!applied) {
      return NextResponse.json({ error: "Could not verify your discount. Please try again." }, { status: 503 });
    }
    if (!applied.applicable) {
      return NextResponse.json({ error: applied.message }, { status: 422 });
    }
    const reusable = await isPublicCode(discountCode).catch(() => false);
    const redeemed = reusable ? null : await findRedemption(discountCode).catch(() => null);
    if (redeemed) {
      return NextResponse.json({ error: "This discount code has already been used." }, { status: 422 });
    }
    discountedTotal = applied.totalPaise;
  }

  const total = cart.cost.totalAmount;
  if (total.currencyCode !== "INR") {
    return NextResponse.json({ error: "Only INR checkout is supported" }, { status: 422 });
  }

  let amountPaise: number;
  try {
    amountPaise = discountedTotal ?? toPaise(total.amount);
  } catch {
    return NextResponse.json({ error: "Could not read cart total" }, { status: 502 });
  }
  if (amountPaise <= 0) {
    return NextResponse.json({ error: "Cart total must be above zero" }, { status: 422 });
  }

  // Line items come from Shopify's cart, so the names and prices Razorpay shows are the ones Shopify charges.
  const shopifyCart = await fetchCartForOrder(cart.id).catch(() => null);
  if (!shopifyCart || shopifyCart.lines.length === 0) {
    return NextResponse.json({ error: "Could not read your cart. Please try again." }, { status: 502 });
  }
  // Pre-orders: only the deposit (40% of each pre-order item) is charged now.
  const preorderCart = hasPreorder(shopifyCart.lines);
  if (preorderCart && discountCode) {
    return NextResponse.json({ error: "Discount codes cannot be used with pre-orders yet." }, { status: 422 });
  }
  if (preorderCart) {
    amountPaise = depositPaise(shopifyCart.lines);
    if (amountPaise <= 0) {
      return NextResponse.json({ error: "Could not work out the deposit. Please try again." }, { status: 422 });
    }
  }

  let cartLines = shopifyCart.lines;
  if (discountCode || preorderCart) {
    // Split the discounted total across single units so each line price is a whole number of paise.
    const flat = shopifyCart.lines.flatMap((l) => Array.from({ length: l.quantity }, () => l));
    const offers = discountedLineItems(
      flat.map((l) => ({ unitPaise: l.unitPaise, quantity: 1 })),
      amountPaise
    );
    cartLines = flat.map((l, i) => ({ ...l, quantity: 1, offerPaise: offers[i].offerPaise }));
  }
  const { items: lineItems, totalPaise: lineItemsTotal } = buildRazorpayLineItems(cartLines);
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
        notes: encodeCheckoutNotes({ cartId: cart.id, discountCode }),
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
