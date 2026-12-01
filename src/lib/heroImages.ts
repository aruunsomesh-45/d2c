import type { ShopifyProduct } from "@/types/shopify";

/** Number of image elements in the traveling frame (6 frames, 5 deliberate editorial swaps). */
export const HERO_FRAME_COUNT = 6;

export const HERO_IMAGE = "/images/hero/hero-convex-mirror.jpg";

/** Brand lifestyle photography from /public, used to fill the frame when product photos are short. */
export const HERO_LIFESTYLE_IMAGES = [
  "/images/hero/hero-convex-bookstore.jpg",
  "/images/editorial-red.jpg",
  "/images/editorial-black.jpg",
  "/images/hero-bg.jpg",
  "/images/hero/hero-convex-mirror.jpg",
];

/** Asks the Shopify CDN for a web-sized rendition so frame images stay light to preload. */
export function sizedImageUrl(src: string): string {
  if (!src.includes("cdn.shopify.com")) return src;
  return `${src}${src.includes("?") ? "&" : "?"}width=1200`;
}

/**
 * Builds exactly `count` frame image URLs, guaranteeing that the final image is HERO_IMAGE.
 */
export function collectHeroImages(products: ShopifyProduct[], count = HERO_FRAME_COUNT): string[] {
  const productUrls: string[] = [];
  for (const product of products) {
    const url = product.images?.edges?.[0]?.node?.url;
    if (url && !productUrls.includes(url)) productUrls.push(url);
    if (productUrls.length >= count - 1) break;
  }

  const pool = Array.from(new Set([...productUrls, ...HERO_LIFESTYLE_IMAGES]))
    .filter((url) => !url.includes("hero-convex-mirror.jpg"));
  const nonHeroPool = pool.length ? pool : HERO_LIFESTYLE_IMAGES;

  const result: string[] = [];
  for (let i = 0; i < count - 1; i++) {
    result.push(nonHeroPool[i % nonHeroPool.length]);
  }
  result.push(HERO_IMAGE);
  return result;
}
