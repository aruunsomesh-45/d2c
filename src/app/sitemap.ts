import { getShopifyArticles } from "@/lib/shopify/blogs";
import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/site";
import { getProducts } from "@/lib/shopify/products";

/** Pages plus every product, so crawlers find each product and its image. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/about") },
    ...["convex-selfie", "the-custom-edit", "on-repeat-artist-edition", "beverage-silhouettes"].map(handle => ({ url: absoluteUrl("/collections/" + handle) })),
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/collections/all"), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/contact"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/pages/shipping-policy"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/pages/refund-policy"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/pages/privacy-policy"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/pages/terms-of-service"), changeFrequency: "yearly", priority: 0.3 },
  ];

  const [products, articles] = await Promise.all([getProducts(250),getShopifyArticles()]);
  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: absoluteUrl(`/products/${p.handle}`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...pages, ...productPages, {url:absoluteUrl("/blogs")}, ...articles.map(a=>({url:absoluteUrl("/blogs/"+a.handle)}))];
}
