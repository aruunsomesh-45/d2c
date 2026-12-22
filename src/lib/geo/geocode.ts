// Turns Delhivery location names ("Chennai_Hub (Tamil Nadu)") into map coordinates using OpenStreetMap's Nominatim.
// Usage policy: at most one request per second, an identifying User-Agent, and results cached. Server-side only.

export interface Point {
  name: string;
  lat: number;
  lon: number;
}

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MIN_INTERVAL_MS = 1100;
const USER_AGENT = "JuztMirrors-Tracking/1.0 (order tracking map)";

// Successful lookups and confirmed "not found" answers are cached. Network failures are not, so they are retried.
const cache = new Map<string, { at: number; point: Point | null }>();
let lastCall = 0;
let queue: Promise<unknown> = Promise.resolve();

/** "Chennai_Hub (Tamil Nadu)" → "Chennai Hub, Tamil Nadu, India". Delhivery hub names use underscores and brackets. */
export function cleanLocationName(raw: string): string {
  const parts = raw
    .replace(/_/g, " ")
    .replace(/\(([^)]*)\)/g, ", $1")
    .split(",")
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (parts.length === 0) return "";
  if (!/india$/i.test(parts[parts.length - 1])) parts.push("India");
  return parts.join(", ");
}

/** Runs tasks one at a time, at least MIN_INTERVAL_MS apart. */
function throttled<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = lastCall + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastCall = Date.now();
    return task();
  });
  queue = run.catch(() => undefined);
  return run;
}

/**
 * Places to try, most specific first. "Chennai_Hub (Tamil Nadu)" is tried as a hub name, then as the city
 * "Chennai, Tamil Nadu, India", because hub names are often not in OpenStreetMap.
 */
export function candidatesFor(raw: string): string[] {
  const full = cleanLocationName(raw);
  const city = raw.match(/^([^_(]+)/)?.[1]?.trim();
  const state = raw.match(/\(([^)]+)\)/)?.[1]?.trim();
  const out: string[] = [];
  // Delhivery hubs often encode a service region, locality, then a facility code.
  const locality = raw.match(/^[^_]+_([^_]+)_[A-Z]{1,3}\s*\(/)?.[1]?.replace(/\d+$/, "");
  if (locality && state) out.push(locality + ", " + state + ", India");
  out.push(full);
  if (city && state) out.push(`${city}, ${state}, India`);
  // Delhivery often provides a city followed by a generic hub label, without a state.
  const hubCity = !state && raw.trim().match(/^(.+?) +hub$/i)?.[1]?.trim();
  if (hubCity) out.push(cleanLocationName(hubCity));
  return [...new Set(out.filter((c) => c && c !== "India"))];
}

async function lookup(name: string, fetchImpl: typeof fetch): Promise<{ lat: number; lon: number } | null> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", name);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "in");
  const res = await fetchImpl(url.toString(), {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`Geocoder responded with ${res.status}`);
  const rows = (await res.json()) as { lat: string; lon: string }[];
  if (!rows.length) return null;
  return { lat: parseFloat(rows[0].lat), lon: parseFloat(rows[0].lon) };
}

/** Coordinates for a location name, or null if it cannot be found. Results are cached for a week. */
export async function geocodeLocation(raw: string, fetchImpl: typeof fetch = fetch): Promise<Point | null> {
  const key = cleanLocationName(raw);
  if (!key || key === "India") return null;

  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.point;

  try {
    let found: { lat: number; lon: number } | null = null;
    for (const candidate of candidatesFor(raw)) {
      found = await throttled(() => lookup(candidate, fetchImpl));
      if (found) break;
    }
    const point = found ? { name: raw, ...found } : null;
    cache.set(key, { at: Date.now(), point });
    return point;
  } catch {
    return null; // not cached: the next request tries again
  }
}
