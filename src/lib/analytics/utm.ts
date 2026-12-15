export interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  landing_page?: string;
  captured_at?: string;
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const STORAGE_KEY = "jm_utm_attribution";

/**
 * Captures UTM parameters from the current URL on first landing.
 * Preserves existing attribution unless new UTM parameters are explicitly present.
 */
export function captureUtmFromUrl(search: string, pathname: string): UtmParams | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(search);
  const incoming: UtmParams = {};
  let hasUtm = false;

  for (const key of UTM_KEYS) {
    const val = params.get(key)?.trim();
    if (val) {
      incoming[key] = val.slice(0, 120);
      hasUtm = true;
    }
  }

  if (!hasUtm) return getStoredUtm();

  const existing = getStoredUtm();
  if (existing && existing.utm_source) {
    return existing;
  }

  const record: UtmParams = {
    ...incoming,
    landing_page: pathname,
    captured_at: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
  return record;
}

export function getStoredUtm(): UtmParams | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmParams) : null;
  } catch {
    return null;
  }
}
