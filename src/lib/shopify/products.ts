import { shopifyFetch } from "./client";
import {
  GET_PRODUCTS_QUERY,
  GET_PRODUCT_BY_HANDLE_QUERY,
  GET_COLLECTIONS_QUERY,
  GET_COLLECTION_PRODUCTS_QUERY,
} from "./queries";
import { ShopifyProduct } from "@/types/shopify";

export interface ShopifyCollectionSummary {
  id: string;
  title: string;
  handle: string;
  description: string;
  image: {
    url: string;
    altText: string | null;
  } | null;
}

// Shopify is the only source of products. The Storefront API returns only products that are
// Active and published to this channel, so drafts and unpublished items never reach the site.
// There is no mock catalog fallback: if a product is not in Shopify, it is not shown.

export async function getProducts(limit: number = 20, search?: string): Promise<ShopifyProduct[]> {
  try {
    const res = await shopifyFetch<{
      products: {
        edges: {
          node: ShopifyProduct;
        }[];
      };
    }>({
      query: GET_PRODUCTS_QUERY,
      variables: { first: limit, ...(search ? { search } : {}) },
      cache: "no-store",
    });

    return res.data?.products?.edges?.map((e) => e.node) || [];
  } catch (error) {
    console.warn("Shopify product fetch failed:", error);
    return [];
  }
}

export async function getProductByHandle(handle: string): Promise<ShopifyProduct | null> {
  try {
    const res = await shopifyFetch<{
      product: ShopifyProduct | null;
    }>({
      query: GET_PRODUCT_BY_HANDLE_QUERY,
      variables: { handle },
      cache: "no-store",
    });

    return res.data?.product ?? null;
  } catch (error) {
    console.warn(`Shopify fetch for handle "${handle}" failed:`, error);
    return null;
  }
}

export async function getCollections(limit: number = 10): Promise<ShopifyCollectionSummary[]> {
  try {
    const res = await shopifyFetch<{
      collections: {
        edges: {
          node: ShopifyCollectionSummary;
        }[];
      };
    }>({
      query: GET_COLLECTIONS_QUERY,
      variables: { first: limit },
      cache: "no-store",
    });

    const edges = res.data?.collections?.edges ?? [];
    return edges
      .map((e) => e.node)
      .filter((c) => c.handle !== "frontpage");
  } catch (error) {
    console.warn("Shopify collections fetch failed:", error);
    return [];
  }
}

export async function getCollectionProducts(handle: string): Promise<{
  title: string;
  description: string;
  seo?: { title?: string | null; description?: string | null };
  image: { url: string; altText: string | null } | null;
  products: ShopifyProduct[];
}> {
  try {
    const res = await shopifyFetch<{
      collection: {
        title: string;
        description: string;
        seo?: { title?: string | null; description?: string | null };
        image: { url: string; altText: string | null } | null;
        products: {
          edges: {
            node: ShopifyProduct;
          }[];
        };
      } | null;
    }>({
      query: GET_COLLECTION_PRODUCTS_QUERY,
      variables: { handle },
      cache: "no-store",
    });

    if (res.data?.collection) {
      return {
        title: res.data.collection.title,
        description: res.data.collection.description,
        seo: res.data.collection.seo,
        image: res.data.collection.image,
        products: res.data.collection.products.edges.map((e) => e.node),
      };
    }
  } catch (error) {
    console.warn(`Shopify fetch for collection "${handle}" failed:`, error);
  }

  // Collection not found in Shopify: show an empty page under a readable title, not other products.
  return {
    title: handle.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    description: "",
    image: null,
    products: [],
  };
}
