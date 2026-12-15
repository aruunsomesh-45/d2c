import "server-only";

type AdminFetch = (url: string, init: RequestInit) => Promise<Response>;

export class ShopifyAdminError extends Error {
  constructor(message: string, public readonly retryable: boolean) {
    super(message);
    this.name = "ShopifyAdminError";
  }
}

type Token = { value: string; refreshAt: number };
let state: { domain: string; id: string; secret: string; token?: Token; pending?: Promise<Token> } | undefined;

async function exchange(domain: string, id: string, secret: string, send: AdminFetch): Promise<Token> {
  const now = Date.now();
  const response = await send(`https://${domain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new ShopifyAdminError(`Shopify token exchange failed (${response.status})`, response.status === 429 || response.status >= 500);
  }
  const { access_token, expires_in } = await response.json();
  if (typeof access_token !== "string" || !access_token || !Number.isFinite(expires_in) || expires_in <= 0) {
    throw new ShopifyAdminError("Invalid Shopify token response", true);
  }
  return { value: access_token, refreshAt: now + expires_in * 1000 - Math.min(300000, expires_in * 100) };
}

// Share one renewal per server process. Never replay a request on ambiguous network failures.
export async function withAdminToken(domain: string, send: AdminFetch, request: (token: string) => Promise<Response>) {
  const id = process.env.SHOPIFY_CLIENT_ID?.trim();
  const secret = process.env.SHOPIFY_CLIENT_SECRET?.trim();
  if (!id || !secret || !/^[a-z0-9-]+\.myshopify\.com$/i.test(domain)) {
    throw new ShopifyAdminError("Check Shopify client ID, client secret and store domain", false);
  }
  if (!state || state.domain !== domain || state.id !== id || state.secret !== secret) {
    state = { domain, id, secret };
  }
  const cache = state;
  function getToken() {
    if (cache.token && cache.token.refreshAt > Date.now()) return cache.token;
    return cache.pending ??= exchange(domain, id!, secret!, send)
      .then(token => (cache.token = token))
      .finally(() => { cache.pending = undefined; });
  }
  const used = await getToken();
  const response = await request(used.value);
  if (response.status !== 401) return response;
  if (cache.token === used) cache.token = undefined;
  return request((await getToken()).value);
}
