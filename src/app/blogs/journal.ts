import { cache } from "react";
import { getShopifyArticles } from "@/lib/shopify/blogs";

// Share a single public Storefront response between metadata and rendering.
export const journal = cache(getShopifyArticles);
export const findStory = async (handle: string) => (await journal()).find((a) => a.handle === handle);
