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

export function checkRateLimit(ip: string, now: number = Date.now()): { allowed: boolean; retryAfterSec: number } {
  pruneExpired(now);
  const entry = hits.get(ip);
  if (!entry || now >= entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_PER_WINDOW) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
