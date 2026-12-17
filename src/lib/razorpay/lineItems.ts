import type { RazorpayLineItem } from "./orders";
import { isSignedDesignUrlValid } from "../instagram/signing";
import { absoluteUrl } from "../seo/site";

export interface CartLineForRazorpay {
  variantId: string;
  quantity: number;
  sku: string | null;
  title: string;
  unitPaise: number;
  imageUrl: string | null;
  attributes?: { key: string; value: string }[];
  /** Price per unit after discounts, in paise. Defaults to unitPaise. */
  offerPaise?: number;
}

/** Shopify variant GID → its numeric part, e.g. "gid://shopify/ProductVariant/123" → "123". */
function variantNumber(variantId: string): string {
  return variantId.split("/").pop() ?? "0";
}

/** Only https image URLs of a sensible length are sent; anything else is left out rather than rejected by Razorpay. */
export function safeImageUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && url.length <= 2048 ? url : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Builds the Razorpay line items from the Shopify cart. Razorpay rejects empty or non-integer values, so each field
 * is cleaned here: a missing SKU falls back to the variant number, prices are whole paise, and text is trimmed to
 * Razorpay's limits. Returns the items and their total, which must equal the order amount.
 */
export function buildRazorpayLineItems(lines: CartLineForRazorpay[]): { items: RazorpayLineItem[]; totalPaise: number } {
  const items: RazorpayLineItem[] = lines.map((l) => {
    const unit = Math.max(0, Math.round(l.unitPaise));
    const offer = l.offerPaise === undefined ? unit : Math.max(0, Math.round(l.offerPaise));
    const title = (l.title || "Juztmirrors mirror").trim() || "Juztmirrors mirror";
    const design = l.attributes?.find(a => a.key === "Print Design URL")?.value;
    let preview: string | undefined;
    if (design && isSignedDesignUrlValid(design)) {
      // Use only the signed path on our storefront, never a customer-supplied host.
      const url = new URL(design, absoluteUrl("/"));
      preview = safeImageUrl(absoluteUrl(url.pathname + "?sig=" + encodeURIComponent(url.searchParams.get("sig")!)));
    }
    return {
      sku: (l.sku ?? "").trim() || `VARIANT-${variantNumber(l.variantId)}`,
      variant_id: l.variantId,
      price: unit,
      offer_price: offer,
      quantity: Math.max(1, Math.round(l.quantity)),
      name: title.slice(0, 120),
      description: title.slice(0, 250),
      image_url: preview ?? safeImageUrl(l.imageUrl),
    };
  });
  const totalPaise = items.reduce((sum, i) => sum + i.offer_price * i.quantity, 0);
  return { items, totalPaise };
}
