// Server-side, read-only Delhivery tracking. Shopify owns fulfillment.
export interface TrackingScan {
  statusCode?: string;
  dateTime: string;
  location: string;
  status: string;
  instructions: string;
}

export interface TrackingResult {
  pickedUpAt?: string;
  found: boolean;
  awb: string;
  status: string;
  statusCode: string;
  statusDateTime: string;
  location: string;
  scans: TrackingScan[];
}

export class DelhiveryError extends Error {
  constructor(message: string, public readonly retryable: boolean) {
    super(message);
    this.name = "DelhiveryError";
  }
}

const AWB_PATTERN = /^[A-Za-z0-9]{8,20}$/;

export function isValidAwb(awb: string): boolean {
  return AWB_PATTERN.test(awb.trim());
}

// Keep credentials out of URLs and restrict requests to official tracking endpoints.
export function buildTrackingUrl(awb: string, env: NodeJS.ProcessEnv = process.env): string {
  const base = env.DELHIVERY_BASE_URL || "https://track.delhivery.com";
  const path = env.DELHIVERY_TRACK_PATH || "/api/v1/packages/json/";
  if (!isValidAwb(awb)) throw new DelhiveryError("Invalid waybill", false);
  const url = new URL(path, base);
  if (!["https://track.delhivery.com", "https://staging-express.delhivery.com"].includes(url.origin)
      || url.pathname !== "/api/v1/packages/json/" || url.search || url.hash || url.username || url.password) {
    throw new DelhiveryError("Invalid tracking endpoint", false);
  }
  url.searchParams.set("waybill", awb.trim());

  return url.toString();
}

/** Newest first. Scans with the same time, or a time we cannot read, keep their original order. */
function newestFirst(a: TrackingScan, b: TrackingScan): number {
  const ta = Date.parse(a.dateTime);
  const tb = Date.parse(b.dateTime);
  if (Number.isNaN(ta) || Number.isNaN(tb)) return 0;
  return tb - ta;
}

/**
 * Reads Delhivery's response. Expected shape: { ShipmentData: [ { Shipment: { AWB, Status: {...}, Scans: [ { ScanDetail: {...} } ] } } ] }.
 * An empty ShipmentData list means no shipment was found. Anything else unexpected is an error, not a guess.
 */
export function parseTrackingResponse(json: unknown, awb: string): TrackingResult {
  const notFound: TrackingResult = { found: false, awb, status: "", statusCode: "", statusDateTime: "", location: "", scans: [] };
  if (!json || typeof json !== "object") throw new DelhiveryError("Unexpected tracking response", true);
  const data = json as { ShipmentData?: unknown; Error?: unknown };
  if (typeof data.Error === "string") throw new DelhiveryError("The courier rejected this tracking request", false);
  if (!Array.isArray(data.ShipmentData)) throw new DelhiveryError("Unexpected tracking response", true);
  if (data.ShipmentData.length === 0) return notFound;

  if (data.ShipmentData.length !== 1) throw new DelhiveryError("Ambiguous shipment response", true);
  const shipment = (data.ShipmentData[0] as { Shipment?: Record<string, unknown> })?.Shipment;
  if (!shipment) return notFound;

  const status = (shipment.Status ?? {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");
  if (shipment.AWB != null && str(shipment.AWB).trim() !== awb.trim()) {
    throw new DelhiveryError("Unexpected shipment reference", true);
  }
  const rawScans = Array.isArray(shipment.Scans) ? shipment.Scans : [];
  const scans: TrackingScan[] = rawScans
    .map((s) => ((s as { ScanDetail?: Record<string, unknown> }).ScanDetail ?? {}) as Record<string, unknown>)
    .map((d) => ({
      dateTime: str(d.ScanDateTime) || str(d.StatusDateTime),
      location: str(d.ScannedLocation),
      status: d.StatusCode === "X-DDD3FD" && d.Scan === "Dispatched" ? "Out for delivery" : str(d.Scan) || str(d.ScanType),
      statusCode: str(d.StatusCode),
      instructions: "", // Courier notes can contain private delivery instructions.
    }))
    .sort(newestFirst);

  return {
    found: true,
    awb: str(shipment.AWB) || awb,
    pickedUpAt: str(shipment.PickUpDate) || scans.find(scan => scan.statusCode === "X-PPOM")?.dateTime,
    status: status.StatusCode === "X-DDD3FD" && status.Status === "Dispatched" ? "Out for delivery" : str(status.Status),
    statusCode: str(status.StatusCode),
    statusDateTime: str(status.StatusDateTime),
    location: str(status.StatusLocation),
    scans,
  };
}

/** Calls Delhivery server-side. Never expose the token to the browser. */
export async function trackShipment(awb: string, fetchImpl: typeof fetch = fetch): Promise<TrackingResult> {
  const token = process.env.DELHIVERY_API_TOKEN?.trim();
  if (!token) throw new DelhiveryError("Tracking is not configured", false);
  const url = buildTrackingUrl(awb);
  let res: Response;
  try {
    res = await fetchImpl(url, {
      method: "GET", cache: "no-store", redirect: "error",
      headers: { Authorization: "Token " + token, Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new DelhiveryError("Could not reach the courier right now", true);
  }
  if (res.status === 401) throw new DelhiveryError("Tracking is not authorised", false);
  if (res.status === 429 || res.status >= 500) throw new DelhiveryError("The courier is busy. Please try again shortly.", true);
  if (!res.ok) throw new DelhiveryError(`Courier responded with ${res.status}`, false);
  let json: unknown;
  try {
    json = await res.json();
  } catch {
    throw new DelhiveryError("Unexpected tracking response", true);
  }
  return parseTrackingResponse(json, awb);
}
