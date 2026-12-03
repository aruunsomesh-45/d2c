// Browser-safe helpers for the order number that the checkout passes to the tracking page (/track?order=1042).
// Kept free of server imports so client components can use them.

/** "#1042" or "1042" → "1042". Anything that is not 3 to 10 digits returns null. */
export function orderDigits(raw: string | null | undefined): string | null {
  const digits = (raw ?? "").trim().replace(/^#/, "");
  return /^\d{3,10}$/.test(digits) ? digits : null;
}

/** Builds the tracking link for a placed order. Only the order number goes in the URL, never the email or address. */
export function trackingLinkFor(orderName: string): string {
  const digits = orderDigits(orderName);
  return digits ? `/track?order=${digits}` : "/track";
}

/** Reads a prefilled order number from a query string such as "?order=1042". */
export function orderFromSearch(search: string): string | null {
  return orderDigits(new URLSearchParams(search).get("order"));
}
