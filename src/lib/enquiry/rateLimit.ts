// Fixed-window rate limit per client IP. Held in memory: each server instance keeps its own counts,
// so this is a first line of defence, not a global limit.

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, { count: number; resetAt: number }>();

// Expired windows are removed once the store grows past this size, so memory stays bounded under many clients.
const PRUNE_ABOVE = 5000;

function pruneExpired(now: number) {
  if (hits.size <= PRUNE_ABOVE) return;
  for (const [key, entry] of hits) {
    if (now >= entry.resetAt) hits.delete(key);
  }
}

/** Number of clients currently tracked. Exposed for tests. */
export function rateLimitStoreSize(): number {
  return hits.size;
}

export function checkRateLimit(ip: string, now: number = Date.now(), max = MAX_PER_WINDOW): { allowed: boolean; retryAfterSec: number } {
  pruneExpired(now);
  const entry = hits.get(ip);
  if (!entry || now >= entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= max) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Read-only check: is this client blocked right now? Does not count the request. Use it before doing the work,
 * then call recordRateLimitFailure only for attempts that failed, so valid requests never use up the allowance.
 */
export function isRateLimited(
  ip: string,
  now: number = Date.now(),
  max: number = MAX_PER_WINDOW
): { limited: boolean; retryAfterSec: number } {
  const entry = hits.get(ip);
  if (!entry || now >= entry.resetAt) return { limited: false, retryAfterSec: 0 };
  if (entry.count >= max) return { limited: true, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  return { limited: false, retryAfterSec: 0 };
}

/** Counts one failed attempt for this client, starting a window if needed. */
export function recordRateLimitFailure(ip: string, now: number = Date.now()): void {
  pruneExpired(now);
  const entry = hits.get(ip);
  if (!entry || now >= entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}
