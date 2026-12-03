/** Public base URL of the storefront. Set NEXT_PUBLIC_SITE_URL to the live domain in each deployment. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.juztmirrors.in").replace(/\/$/, "");

/** Absolute URL for a path on the storefront, for metadata, sitemap and crawlers. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Image used when a page has no image of its own. Absolute, so AI and search crawlers can fetch it. */
export const DEFAULT_OG_IMAGE = {
  url: absoluteUrl("/images/editorial-red.jpg"),
  width: 736,
  height: 981,
  alt: "juztmirrors. contemporary acrylic mirror on a wall",
};
