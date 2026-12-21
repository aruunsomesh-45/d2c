import { NextResponse } from "next/server";
import { fingerprint, saveSnapshot } from "@/lib/checkout/paymentLedger";
import { createShopifyCart, fetchCartForOrder, applyCartDiscount } from "@/lib/shopify/cart";
import { toPaise } from "@/lib/razorpay/payment";
import { createRazorpayOrder, RazorpayApiError } from "@/lib/razorpay/orders";
import { buildRazorpayLineItems } from "@/lib/razorpay/lineItems";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";
import { discountedLineItems, normaliseDiscountCode } from "@/lib/checkout/discount";
import { isPublicCode } from "@/lib/checkout/publicOffers";
import { depositPaise, hasPreorder } from "@/lib/checkout/preorder";
import { findRedemption } from "@/lib/checkout/discountLedger";

import { isSignedDesignUrlValid } from "@/lib/instagram/signing";

export const dynamic = "force-dynamic";

function sanitizeLineAttributes(
  raw: unknown
): { ok: true; attributes?: { key: string; value: string }[] } | { ok: false; message: string } {
  if (raw === undefined) return { ok: true };
  if (!Array.isArray(raw) || raw.length > 15) {
    return { ok: false, message: "Invalid custom line item attributes." };
  }
  const clean: { key: string; value: string }[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") {
      return { ok: false, message: "Malformed custom attribute entry." };
    }
    const key = typeof (entry as { key?: unknown }).key === "string" ? (entry as { key: string }).key.trim() : "";
    const value = typeof (entry as { value?: unknown }).value === "string" ? (entry as { value: string }).value.trim() : "";
    if (!key || key.length > 64 || value.length > 500) {
      return { ok: false, message: "Custom attribute out of bounds." };
    }
    if (key === "Print Design URL" && !isSignedDesignUrlValid(value)) {
      return { ok: false, message: "Custom artwork signature is invalid or expired. Please re-save your mirror design." };
    }
    if (key === "Print Design ID" && !/^des_[a-f0-9]{32}$/.test(value)) {
      return { ok: false, message: "Invalid custom mirror design reference." };
    }
    if (value) clean.push({ key, value });
  }
  const ids = clean.filter(a => a.key === "Print Design ID");
  const urls = clean.filter(a => a.key === "Print Design URL");
  if (ids.length > 1 || urls.length > 1 || (ids.length && (!urls.length ||
      new URL(urls[0].value, "https://www.juztmirrors.in").pathname.split("/").pop() !== ids[0].value))) {
    return { ok:false, message:"Your artwork does not match the saved design. Generate the mirror again." };
  }
  return { ok: true, ...(clean.length ? { attributes: clean } : {}) };
}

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

  let body: { items?: unknown; discountCode?: unknown; attempt?: unknown };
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
  if (items.length === 0 || items.length > 50 || !valid) {
    return NextResponse.json({ error: "Cart is empty or invalid" }, { status: 400 });
  }

  const cartItems: { merchandiseId: string; quantity: number; attributes?: { key: string; value: string }[] }[] = [];
  for (const rawItem of items) {
    const attrCheck = sanitizeLineAttributes((rawItem as { attributes?: unknown }).attributes);
    if (!attrCheck.ok) {
      return NextResponse.json({ error: attrCheck.message }, { status: 400 });
    }
    cartItems.push({
      merchandiseId: (rawItem as { merchandiseId: string }).merchandiseId,
      quantity: (rawItem as { quantity: number }).quantity,
      ...(attrCheck.attributes?.length ? { attributes: attrCheck.attributes } : {}),
    });
  }

  const cart = await createShopifyCart(cartItems);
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
    const reusable = await isPublicCode(discountCode).catch(() => undefined);
    const redeemed = reusable ? null : await findRedemption(discountCode).catch(() => undefined);
    if (reusable === undefined || redeemed === undefined)
      return NextResponse.json({ error: "Discount verification unavailable." }, { status: 503 });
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
  if (shopifyCart.currency !== "INR" || shopifyCart.totalPaise !== amountPaise ||
      shopifyCart.lines.some(l=>!Number.isSafeInteger(l.unitPaise) || l.unitPaise<0)) {
    return NextResponse.json({error:"Cart prices changed. Please review your cart."},{status:409});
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
        notes: { ...encodeCheckoutNotes({ cartId: cart.id, discountCode }), snapshot:"v1" },
      },
      { keyId, keySecret }
    );
    const attempt = typeof body.attempt === "string" && /^[a-f0-9-]{36}$/i.test(body.attempt)
      ? body.attempt : cart.id;
    if (!order.id || order.amount !== amountPaise || order.currency !== "INR")
      throw new Error("Payment order does not match agreed price");
    const saved = await saveSnapshot(order.id, {
      cart: shopifyCart, amount: amountPaise, code: discountCode,
      intent: fingerprint(JSON.stringify([attempt, cartItems, discountCode])),
    });
    if (saved === false) return NextResponse.json({
      error:"This checkout already has a payment. Please contact support before paying again.",
    },{status:409});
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
