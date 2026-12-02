import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site";

/** Lets search engines and AI crawlers read the storefront, including its images. Private routes stay out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/checkout", "/order-confirmation", "/invoice", "/dev/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
