import { shopifyFetch } from "./client";
import {
  CART_CREATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CART_LINES_REMOVE_MUTATION,
} from "./mutations";
import { ShopifyCart } from "@/types/shopify";

export interface ShopifyCartLineInput {
  merchandiseId: string;
  quantity: number;
  attributes?: { key: string; value: string }[];
}

export async function createShopifyCart(lines: ShopifyCartLineInput[]): Promise<ShopifyCart | null> {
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
            ...(line.attributes?.length ? { attributes: line.attributes } : {}),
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
  /** Subtotal before discounts, in paise. Equal to totalPaise when there is no discount. */
  subtotalPaise?: number;
  currency: string;
  lines: {
    variantId: string;
    quantity: number;
    sku: string;
    title: string;
    unitPaise: number;
    imageUrl: string;
    preorder: boolean;
    attributes?: { key: string; value: string }[];
  }[];
}

const CART_FOR_ORDER_QUERY = `
  query cartForOrder($id: ID!) {
    cart(id: $id) {
      cost { subtotalAmount { amount } totalAmount { amount currencyCode } }
      lines(first: 50) {
        nodes {
          quantity
          attributes { key value }
          merchandise {
            ... on ProductVariant {
              id
              sku
              title
              price { amount }
              product { title tags featuredImage { url } }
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
      cost: { subtotalAmount?: { amount: string }; totalAmount: { amount: string; currencyCode: string } };
      lines: {
        nodes: {
          quantity: number;
          attributes?: { key: string; value: string }[];
          merchandise: {
            id?: string;
            sku?: string | null;
            title?: string;
            price?: { amount: string };
            product?: { title: string; tags?: string[]; featuredImage?: { url: string } | null };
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
      const attrs = Array.isArray(l.attributes)
        ? l.attributes.filter((a) => typeof a?.key === "string" && typeof a?.value === "string" && a.value.trim().length > 0)
        : [];
      return {
        variantId: m.id as string,
        quantity: l.quantity,
        sku: m.sku || m.id!.split("/").pop()!,
        title,
        unitPaise: Math.round(parseFloat(m.price?.amount ?? "0") * 100),
        imageUrl: m.product?.featuredImage?.url ?? "",
        // Products tagged "preorder" take a deposit now; the balance is collected later.
        preorder: (m.product?.tags ?? []).some((t) => t.trim().toLowerCase() === "preorder"),
        ...(attrs.length ? { attributes: attrs } : {}),
      };
    });
  return {
    totalPaise: Math.round(parseFloat(cart.cost.totalAmount.amount) * 100),
    // Before discounts: the sum of each line at its list price. Shopify's own subtotal already has discounts applied.
    subtotalPaise: lines.reduce((sum, l) => sum + l.unitPaise * l.quantity, 0),
    currency: cart.cost.totalAmount.currencyCode,
    lines,
  };
}

const CART_DISCOUNT_CODES_UPDATE = `
  mutation cartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!]!) {
    cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
      cart {
        cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }
        discountCodes { code applicable }
      }
      userErrors { field message }
    }
  }
`;

export interface AppliedDiscount {
  applicable: boolean;
  subtotalPaise: number;
  totalPaise: number;
  message: string;
}

/**
 * Applies one discount code to a Shopify cart and reports whether Shopify accepts it. Shopify's own rules (dates,
 * minimum spend, product eligibility) are checked here. One-time use is checked separately (discountLedger.ts).
 */
export async function applyCartDiscount(cartId: string, code: string): Promise<AppliedDiscount> {
  const res = await shopifyFetch<{
    cartDiscountCodesUpdate: {
      cart: {
        cost: { subtotalAmount: { amount: string }; totalAmount: { amount: string } };
        discountCodes: { code: string; applicable: boolean }[];
      } | null;
      userErrors: { message: string }[];
    };
  }>({
    query: CART_DISCOUNT_CODES_UPDATE,
    variables: { cartId, discountCodes: [code] },
    cache: "no-store",
  });
  const payload = res.data?.cartDiscountCodesUpdate;
  const cart = payload?.cart;
  const entry = cart?.discountCodes.find((d) => d.code.toUpperCase() === code.toUpperCase());
  const applicable = !!entry?.applicable && !payload?.userErrors?.length;
  return {
    applicable,
    // Shopify's subtotal after discounts. The before-discount amount comes from the cart before the code was applied.
    subtotalPaise: cart ? Math.round(parseFloat(cart.cost.subtotalAmount.amount) * 100) : 0,
    totalPaise: cart ? Math.round(parseFloat(cart.cost.totalAmount.amount) * 100) : 0,
    message: applicable
      ? "Discount applied."
      : payload?.userErrors?.[0]?.message || "This discount code is not valid for your cart.",
  };
}
