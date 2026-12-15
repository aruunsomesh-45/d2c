const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || "qwqrk9-d0.myshopify.com";
const storefrontAccessToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const apiVersion = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || "2024-01";

const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;

export async function shopifyFetch<T>({
  query,
  variables = {},
  cache = "force-cache",
  revalidate = 60,
}: {
  query: string;
  variables?: Record<string, unknown>;
  cache?: RequestCache;
  revalidate?: number;
}): Promise<{ data: T; errors?: { message: string }[] }> {
  if (!storefrontAccessToken) {
    throw new Error("NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN is not set");
  }
  const request = () => fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
      },
      body: JSON.stringify({ query, variables }),
      ...(cache === "no-store" ? {} : { next: { revalidate } }),
      cache,
    });

  try {
    const response = await request().catch((error) => {
      // Replay reads and absolute discount replacement only. Never retry additive mutations.
      const safe = /^\s*(?:query\b|mutation\s+cartDiscountCodesUpdate\b)/.test(query);
      if (safe && ["ECONNRESET", "UND_ERR_SOCKET"].includes(error?.cause?.code)) return request();
      throw error;
    });
    if (!response.ok) {
      throw new Error(`Shopify GraphQL HTTP error: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    return json;
  } catch (error) {
    console.error("Error communicating with Shopify Storefront API:", error);
    throw error;
  }
}
