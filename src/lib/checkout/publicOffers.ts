// Server-only (uses the Shopify Admin API).
import { adminGraphql } from "@/lib/shopify/admin";
import { normaliseDiscountCode } from "./discount";

export const PUBLIC_TITLE_PREFIX = "Public:";

export interface PublicOffer {
  code: string;
  label: string;
}

interface Connection<T> {
  nodes: T[];
  pageInfo?: { hasNextPage: boolean; endCursor: string | null };
}

interface DiscountNode {
  id?: string;
  codeDiscount?: {
    __typename?: string;
    title?: string;
    status?: string;
    endsAt?: string | null;
    customerSelection?: { __typename: string };
    usageLimit?: number | null;
    codesCount?: { count: number };
    codes?: Connection<{ code: string }>;
    customerGets?: {
      value?: { percentage?: number; amount?: { amount: string; currencyCode: string } };
    };
  };
}

export function isPublicDiscount(d: NonNullable<DiscountNode["codeDiscount"]>, now = Date.now()): boolean {
  if (!d.title || d.status !== "ACTIVE" || (d.endsAt && !(Date.parse(d.endsAt) > now))) return false;
  if (d.title.startsWith(PUBLIC_TITLE_PREFIX)) return true;
  // Only infer visibility for a single reusable, store-wide code.
  return d.customerSelection?.__typename === "DiscountCustomerAll" &&
    d.usageLimit === null && d.codesCount?.count === 1 &&
    !/^(private|welcome10-)/i.test(d.title.trim()) &&
    !/^WELCOME10-/i.test(d.codes?.nodes[0]?.code.trim() ?? "");
}

/** Customer-facing label, for example "10% off" or "₹200 off". */
export function offerLabel(value: { percentage?: number; amount?: { amount: string; currencyCode: string } } | undefined): string {
  if (typeof value?.percentage === "number") return `${Math.round(value.percentage * 100)}% off`;
  if (value?.amount) return `₹${Math.round(parseFloat(value.amount.amount))} off`;
  return "Discount";
}

const LIST_QUERY = /* GraphQL */ `
  query publicOffers($after: String) {
    codeDiscountNodes(first: 25, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id
        codeDiscount {
          __typename
          ... on DiscountCodeBasic { usageLimit customerSelection { __typename } codesCount { count }
            title
            status
            endsAt
            codes(first: 10) { nodes { code } pageInfo { hasNextPage endCursor } }
            customerGets { value { ... on DiscountPercentage { percentage } ... on DiscountAmount { amount { amount currencyCode } } } }
          }
        }
      }
    }
  }
`;

const CACHE_MS = 60_000;
const MORE_CODES = `
  query morePublicCodes($id: ID!, $after: String!) {
    codeDiscountNode(id: $id) {
      codeDiscount {
        ... on DiscountCodeBasic { usageLimit customerSelection { __typename } codesCount { count }
          title status endsAt
          codes(first: 100, after: $after) { nodes { code } pageInfo { hasNextPage endCursor } }
        }
      }
    }
  }
`;
let cache: { at: number; offers: PublicOffer[] } | null = null;

/** The public offers, newest first as Shopify lists them. Cached for a minute so checkout stays fast. */
export async function listPublicOffers(): Promise<PublicOffer[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.offers;
  const listed = new Map<string, PublicOffer>();
  let after: string | null = null;
  do {
    const page: Connection<DiscountNode> = (await adminGraphql<{
      codeDiscountNodes: Connection<DiscountNode>;
    }>(LIST_QUERY, { after })).codeDiscountNodes;
    for (const { id, codeDiscount } of page.nodes) {
      if (!codeDiscount || !isPublicDiscount(codeDiscount)) continue;
      const label = offerLabel(codeDiscount.customerGets?.value);
      let codes = codeDiscount.codes;
      while (codes) {
        for (const entry of codes.nodes) {
          const code = normaliseDiscountCode(entry.code);
          if (code && !listed.has(code)) listed.set(code, { code, label });
        }
        const cursor = codes.pageInfo?.hasNextPage ? codes.pageInfo.endCursor : null;
        if (!id || !cursor) break;
        const next: DiscountNode["codeDiscount"] = (await adminGraphql<{ codeDiscountNode: DiscountNode | null }>(
          MORE_CODES, { id, after: cursor },
        )).codeDiscountNode?.codeDiscount;
        codes = next && isPublicDiscount(next) ? next.codes : undefined;
      }
    }
    after = page.pageInfo?.hasNextPage ? page.pageInfo.endCursor : null;
  } while (after);
  const offers = [...listed.values()];
  cache = { at: Date.now(), offers };
  return offers;
}

const CODE_QUERY = /* GraphQL */ `
  query publicCode($code: String!) {
    codeDiscountNodeByCode(code: $code) {
      codeDiscount {
        ... on DiscountCodeBasic { usageLimit customerSelection { __typename } codesCount { count } title status endsAt codes(first: 1) { nodes { code } } }
      }
    }
  }
`;

/**
 * True when this code is a public offer. Checked against Shopify on every use, so turning an offer on or off in
 * Shopify takes effect at once. Callers treat a failed check as "not public", so the one-time rule still applies.
 */
export async function isPublicCode(code: string): Promise<boolean> {
  const validCode = normaliseDiscountCode(code);
  if (!validCode) return false;
  const { codeDiscountNodeByCode } = await adminGraphql<{ codeDiscountNodeByCode: DiscountNode | null }>(
    CODE_QUERY, { code: validCode },
  );
  const discount = codeDiscountNodeByCode?.codeDiscount;
  return Boolean(discount && isPublicDiscount(discount));
}
