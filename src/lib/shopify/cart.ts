import { shopifyFetch } from "./client";
import {
  CART_CREATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CART_LINES_REMOVE_MUTATION,
} from "./mutations";
import { ShopifyCart } from "@/types/shopify";

export async function createShopifyCart(lines: { merchandiseId: string; quantity: number }[]): Promise<ShopifyCart | null> {
  try {
    const res = await shopifyFetch<{
      cartCreate: {
        cart: ShopifyCart | null;
        userErrors: { field: string; message: string }[];
      };
    }>({
      query: CART_CREATE_MUTATION,
      variables: {
        input: {
          lines: lines.map((line) => ({
            merchandiseId: line.merchandiseId,
            quantity: line.quantity,
          })),
        },
      },
      cache: "no-store",
    });

    if (res.data?.cartCreate?.userErrors?.length) {
      console.warn("Shopify cartCreate userErrors:", res.data.cartCreate.userErrors);
    }

    return res.data?.cartCreate?.cart || null;
  } catch (error) {
    console.error("Failed to create Shopify cart:", error);
    return null;
  }
}

export async function addLinesToShopifyCart(
  cartId: string,
  lines: { merchandiseId: string; quantity: number }[]
): Promise<ShopifyCart | null> {
  try {
    const res = await shopifyFetch<{
      cartLinesAdd: {
        cart: ShopifyCart | null;
        userErrors: { field: string; message: string }[];
      };
    }>({
      query: CART_LINES_ADD_MUTATION,
      variables: {
        cartId,
        lines: lines.map((line) => ({
          merchandiseId: line.merchandiseId,
          quantity: line.quantity,
        })),
      },
      cache: "no-store",
    });

    return res.data?.cartLinesAdd?.cart || null;
  } catch (error) {
    console.error("Failed to add lines to cart:", error);
    return null;
  }
}
