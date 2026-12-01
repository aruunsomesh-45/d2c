// Server-only Shopify Admin GraphQL client. The access token is read from the environment and never
// sent to the browser. Import this module only from server code (route handlers, server components).

export class ShopifyAdminError extends Error {
  constructor(message: string, public readonly retryable: boolean) {
    super(message);
    this.name = "ShopifyAdminError";
  }
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

export async function adminGraphql<T>(
  query: string,
  variables: Record<string, unknown>,
  fetchImpl: FetchLike = fetch
): Promise<T> {
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const version = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || "2025-01";
  if (!token || !domain) {
    throw new ShopifyAdminError("Shopify Admin access is not configured", false);
  }

  let res: Response;
  try {
    res = await fetchImpl(`https://${domain}/admin/api/${version}/graphql.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });
  } catch {
    throw new ShopifyAdminError("Could not reach Shopify", true);
  }

  if (res.status === 429 || res.status >= 500) {
    throw new ShopifyAdminError(`Shopify temporarily unavailable (${res.status})`, true);
  }
  if (!res.ok) {
    throw new ShopifyAdminError(`Shopify rejected the request (${res.status})`, false);
  }

  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) {
    throw new ShopifyAdminError(`Shopify error: ${json.errors[0].message}`, false);
  }
  if (!json.data) throw new ShopifyAdminError("Empty response from Shopify", true);
  return json.data;
}
