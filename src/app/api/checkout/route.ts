import { NextResponse } from "next/server";
import { createShopifyCart } from "@/lib/shopify/cart";

export async function POST(req: Request) {
  try {
    const { items } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const shopifyCart = await createShopifyCart(items);

    if (shopifyCart?.checkoutUrl) {
      return NextResponse.json({
        cartId: shopifyCart.id,
        checkoutUrl: shopifyCart.checkoutUrl,
      });
    }

    // If Shopify checkout creation failed (e.g. variants not yet synced or out of stock),
    // provide fallback checkout URL pattern for Shopify
    const storeDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || "qwqrk9-d0.myshopify.com";
    const lineParams = items
      .map((item) => {
        const idParts = item.merchandiseId.split("/");
        const id = idParts[idParts.length - 1];
        return `${id}:${item.quantity}`;
      })
      .join(",");

    const directCheckoutUrl = `https://${storeDomain}/cart/${lineParams}`;

    return NextResponse.json({
      checkoutUrl: directCheckoutUrl,
      fallback: true,
    });
  } catch (error) {
    console.error("API /api/checkout error:", error);
    return NextResponse.json(
      { error: "Failed to generate checkout session" },
      { status: 500 }
    );
  }
}
