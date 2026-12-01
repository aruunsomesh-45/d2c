import { NextResponse } from "next/server";
import { createShopifyCart } from "@/lib/shopify/cart";

export async function POST(req: Request) {
  try {
    const { items } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Validate every line before it reaches Shopify: a Shopify variant ID and a sensible quantity.
    const validLines = items.every(
      (i: { merchandiseId?: unknown; quantity?: unknown }) =>
        typeof i?.merchandiseId === "string" &&
        /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(i.merchandiseId) &&
        Number.isInteger(i.quantity) &&
        (i.quantity as number) >= 1 &&
        (i.quantity as number) <= 50
    );
    if (!validLines) {
      return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
    }

    const shopifyCart = await createShopifyCart(items);

    if (shopifyCart?.checkoutUrl) {
      return NextResponse.json({
        cartId: shopifyCart.id,
        checkoutUrl: shopifyCart.checkoutUrl,
      });
    }

    // No guessed checkout link: a fallback URL leads to a dead page. Tell the client plainly instead.
    return NextResponse.json(
      { error: "We could not start checkout just now. Please try again in a moment." },
      { status: 502 }
    );
  } catch (error) {
    console.error("API /api/checkout error:", error);
    return NextResponse.json(
      { error: "Failed to generate checkout session" },
      { status: 500 }
    );
  }
}
