// JSON-LD structured data builders. Only facts the store actually holds: no ratings, reviews or invented contact details.
import { SITE_URL, absoluteUrl } from "@/lib/seo/site";

type Json = Record<string, unknown>;

export function organizationJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "juztmirrors.",
    url: SITE_URL,
    logo: absoluteUrl("/icon.png"),
  };
}

export function websiteJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "juztmirrors.",
    url: SITE_URL,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export interface ProductSchemaInput {
  title: string;
  description: string;
  path: string;
  imageUrl: string;
  sku?: string;
  price: number;
  currency: string;
  inStock: boolean;
  preorder: boolean;
}

export function productJsonLd(p: ProductSchemaInput): Json {
  const availability = p.preorder
    ? "https://schema.org/PreOrder"
    : p.inStock
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock";
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.description,
    image: p.imageUrl,
    url: absoluteUrl(p.path),
    brand: { "@type": "Brand", name: "juztmirrors." },
    ...(p.sku ? { sku: p.sku } : {}),
    offers: {
      "@type": "Offer",
      url: absoluteUrl(p.path),
      priceCurrency: p.currency,
      price: p.price,
      availability,
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

/** Renders a JSON-LD object as a safe script body (escapes "<" so content cannot close the tag). */
export function jsonLdText(data: Json | Json[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
