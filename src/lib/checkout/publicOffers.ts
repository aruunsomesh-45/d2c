// Public offers: discount codes listed on the checkout page for customers to tap. A Shopify discount is public when its
// title starts with "Public:" and it is active. Everything else (including the one-time WELCOME codes) stays private.
// Server-only (uses the Shopify Admin API).
import { adminGraphql } from "@/lib/shopify/admin";

export const PUBLIC_TITLE_PREFIX = "Public:";

export interface PublicOffer {
  code: string;
  label: string;
}

interface DiscountNode {
  codeDiscount?: {
    __typename?: string;
    title?: string;
    status?: string;
    endsAt?: string | null;
    codes?: { nodes: { code: string }[] };
    customerGets?: {
      value?: { percentage?: number; amount?: { amount: string; currencyCode: string } };
    };
  };
}

/** A discount is public when it is active, not expired, and its title carries the public prefix. */
export function isPublicDiscount(d: { title?: string; status?: string; endsAt?: string | null }, now = Date.now()): boolean {
  return (
    typeof d.title === "string" &&
    d.title.startsWith(PUBLIC_TITLE_PREFIX) &&
    d.status === "ACTIVE" &&
    (!d.endsAt || Date.parse(d.endsAt) > now)
  );
}

/** Customer-facing label, for example "10% off" or "₹200 off". */
export function offerLabel(value: { percentage?: number; amount?: { amount: string; currencyCode: string } } | undefined): string {
  if (typeof value?.percentage === "number") return `${Math.round(value.percentage * 100)}% off`;
  if (value?.amount) return `₹${Math.round(parseFloat(value.amount.amount))} off`;
  return "Discount";
}

const LIST_QUERY = /* GraphQL */ `
  query publicOffers {
    codeDiscountNodes(first: 100) {
      nodes {
        codeDiscount {
          __typename
          ... on DiscountCodeBasic {
            title
            status
            endsAt
            codes(first: 1) { nodes { code } }
            customerGets { value { ... on DiscountPercentage { percentage } ... on DiscountAmount { amount { amount currencyCode } } } }
          }
        }
      }
    }
  }
`;

const CACHE_MS = 60_000;
let cache: { at: number; offers: PublicOffer[] } | null = null;

/** The public offers, newest first as Shopify lists them. Cached for a minute so checkout stays fast. */
export async function listPublicOffers(): Promise<PublicOffer[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.offers;
  const data = await adminGraphql<{ codeDiscountNodes: { nodes: DiscountNode[] } }>(LIST_QUERY, {});
  const offers: PublicOffer[] = [];
  for (const n of data.codeDiscountNodes.nodes) {
    const d = n.codeDiscount;
    if (!d || !isPublicDiscount(d)) continue;
    const code = d.codes?.nodes?.[0]?.code;
    if (code) offers.push({ code, label: offerLabel(d.customerGets?.value) });
  }
  cache = { at: Date.now(), offers };
  return offers;
}

const CODE_QUERY = /* GraphQL */ `
  query publicCode($q: String!) {
    codeDiscountNodes(first: 5, query: $q) {
      nodes {
        codeDiscount {
          ... on DiscountCodeBasic { title status endsAt codes(first: 5) { nodes { code } } }
        }
      }
    }
  }
`;

/**
 * True when this code is a public offer. Checked against Shopify on every use, so turning an offer on or off in
 * Shopify takes effect at once. Callers treat a failed check as "not public", so the one-time rule still applies.
 */
export async function isPublicCode(code: string): Promise<boolean> {
  const data = await adminGraphql<{ codeDiscountNodes: { nodes: DiscountNode[] } }>(CODE_QUERY, { q: `code:${code}` });
  return data.codeDiscountNodes.nodes.some((n) => {
    const d = n.codeDiscount;
    return Boolean(d && isPublicDiscount(d) && d.codes?.nodes?.some((c) => c.code.toUpperCase() === code.toUpperCase()));
  });
}
