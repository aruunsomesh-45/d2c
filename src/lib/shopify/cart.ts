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

export interface CartForOrder {
  totalPaise: number;
  currency: string;
  lines: { variantId: string; quantity: number; sku: string; title: string; unitPaise: number; imageUrl: string }[];
}

const CART_FOR_ORDER_QUERY = `
  query cartForOrder($id: ID!) {
    cart(id: $id) {
      cost { totalAmount { amount currencyCode } }
      lines(first: 50) {
        nodes {
          quantity
          merchandise {
            ... on ProductVariant {
              id
              sku
              title
              price { amount }
              product { title featuredImage { url } }
            }
          }
        }
      }
    }
  }
`;

/**
 * Reads the cart back from Shopify (server-side) so the order is built from Shopify's own cart lines and total,
 * never from a browser payload. Returns null if the cart no longer exists.
 */
export async function fetchCartForOrder(cartId: string): Promise<CartForOrder | null> {
  const res = await shopifyFetch<{
    cart: {
      cost: { totalAmount: { amount: string; currencyCode: string } };
      lines: {
        nodes: {
          quantity: number;
          merchandise: {
            id?: string;
            sku?: string | null;
            title?: string;
            price?: { amount: string };
            product?: { title: string; featuredImage?: { url: string } | null };
          };
        }[];
      };
    } | null;
  }>({
    query: CART_FOR_ORDER_QUERY,
    variables: { id: cartId },
    cache: "no-store",
  });
  const cart = res.data?.cart;
  if (!cart) return null;
  const lines = cart.lines.nodes
    .filter((l) => typeof l.merchandise?.id === "string")
    .map((l) => {
      const m = l.merchandise;
      const title = m.product?.title ? (m.title && m.title !== "Default Title" ? `${m.product.title} - ${m.title}` : m.product.title) : m.title ?? "Mirror";
      return {
        variantId: m.id as string,
        quantity: l.quantity,
        sku: m.sku || m.id!.split("/").pop()!,
        title,
        unitPaise: Math.round(parseFloat(m.price?.amount ?? "0") * 100),
        imageUrl: m.product?.featuredImage?.url ?? "",
      };
    });
  return {
    totalPaise: Math.round(parseFloat(cart.cost.totalAmount.amount) * 100),
    currency: cart.cost.totalAmount.currencyCode,
    lines,
  };
}
