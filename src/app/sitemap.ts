import { getShopifyArticles } from "@/lib/shopify/blogs";
import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/site";
import { getProducts } from "@/lib/shopify/products";

/** Pages plus every product, so crawlers find each product and its image. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/collections/all"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/pages/shipping-policy"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/pages/refund-policy"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/pages/privacy-policy"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/pages/terms-of-service"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const [products, articles] = await Promise.all([getProducts(250),getShopifyArticles()]);
  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: absoluteUrl(`/products/${p.handle}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...pages, ...productPages, {url:absoluteUrl("/blogs")}, ...articles.map(a=>({url:absoluteUrl("/blogs/"+a.handle)}))];
}
