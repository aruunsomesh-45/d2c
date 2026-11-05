import { shopifyFetch } from "./client";
import { GET_PRODUCTS_QUERY, GET_PRODUCT_BY_HANDLE_QUERY, GET_COLLECTION_PRODUCTS_QUERY } from "./queries";
import { ShopifyProduct } from "@/types/shopify";
import { MOCK_PRODUCTS } from "../mockData";

export async function getProducts(limit: number = 20): Promise<ShopifyProduct[]> {
  try {
    const res = await shopifyFetch<{
      products: {
        edges: {
          node: ShopifyProduct;
        }[];
      };
    }>({
      query: GET_PRODUCTS_QUERY,
      variables: { first: limit },
      revalidate: 60,
    });

    const liveProducts = res.data?.products?.edges?.map((e) => e.node) || [];

    if (liveProducts.length > 0) {
      // Merge live products with mock products so the catalog has full variety
      // Live products come first
      const liveHandles = new Set(liveProducts.map((p) => p.handle));
      const remainingMock = MOCK_PRODUCTS.filter((p) => !liveHandles.has(p.handle));
      return [...liveProducts, ...remainingMock];
    }

    return MOCK_PRODUCTS;
  } catch (error) {
    console.warn("Shopify fetch failed, falling back to cached catalog:", error);
    return MOCK_PRODUCTS;
  }
}

export async function getProductByHandle(handle: string): Promise<ShopifyProduct | null> {
  try {
    const res = await shopifyFetch<{
      product: ShopifyProduct | null;
    }>({
      query: GET_PRODUCT_BY_HANDLE_QUERY,
      variables: { handle },
      revalidate: 60,
    });

    if (res.data?.product) {
      return res.data.product;
    }
  } catch (error) {
    console.warn(`Shopify fetch for handle "${handle}" failed:`, error);
  }

  // Fallback to mock product
  const mock = MOCK_PRODUCTS.find((p) => p.handle === handle);
  return mock || null;
}

export async function getCollectionProducts(handle: string): Promise<{
  title: string;
  description: string;
  products: ShopifyProduct[];
}> {
  try {
    const res = await shopifyFetch<{
      collection: {
        title: string;
        description: string;
        products: {
          edges: {
            node: ShopifyProduct;
          }[];
        };
      } | null;
    }>({
      query: GET_COLLECTION_PRODUCTS_QUERY,
      variables: { handle },
      revalidate: 60,
    });

    if (res.data?.collection) {
      return {
        title: res.data.collection.title,
        description: res.data.collection.description,
        products: res.data.collection.products.edges.map((e) => e.node),
      };
    }
  } catch (error) {
    console.warn(`Shopify fetch for collection "${handle}" failed:`, error);
  }

  // Fallback filter
  const all = await getProducts();
  return {
    title: handle.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    description: "Curated architectural mirrors engineered from high-grade reflective acrylic.",
    products: all,
  };
}
