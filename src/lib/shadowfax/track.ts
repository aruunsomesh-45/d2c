import "server-only";
import type { TrackingResult } from "@/lib/delhivery/track";

export const SHADOWFAX_COMPANY = "Shadowfax";

export class ShadowfaxError extends Error {
  constructor(message: string, public readonly retryable: boolean) {
    super(message);
    this.name = "ShadowfaxError";
  }
}

export function isShadowfaxAwb(awb: string): boolean {
  return /^SF[A-Z0-9]{6,28}$/i.test(awb.trim());
}

export function shadowfaxConfigured(): boolean {
  return Boolean(process.env.SHADOWFAX_API_TOKEN?.trim() && process.env.SHADOWFAX_BASE_URL?.trim());
}

export function field(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

async function request(path: string, fetchImpl: typeof fetch, body?: ForwardShipment) {
  if (!shadowfaxConfigured()) throw new ShadowfaxError("Shadowfax tracking is not configured.", false);
  const base = new URL(process.env.SHADOWFAX_BASE_URL!);
  if (base.protocol !== "https:" || base.username || base.password) {
    throw new ShadowfaxError("Shadowfax requires a secure API URL.", false);
  }
  let response: Response;
  try {
    response = await fetchImpl(new URL(`/api/${path}`, base), {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Token ${process.env.SHADOWFAX_API_TOKEN!.trim()}`,
        Accept: "application/json",
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body && JSON.stringify(body),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new ShadowfaxError("Could not reach Shadowfax. Please try again shortly.", true);
  }

  if (!body && [400, 404].includes(response.status)) return null;
  if (!response.ok) {
    throw new ShadowfaxError("Shadowfax could not complete the request.", response.status === 429 || response.status >= 500);
  }
  try {
    return record(await response.json());
  } catch {
    throw new ShadowfaxError("Unexpected response from Shadowfax.", true);
  }
}

export interface ShadowfaxAddress {
  name: string;
  contact: string;
  address_line_1: string;
  city: string;
  state?: string;
  pincode: number;
}

export interface ForwardShipment {
  order_details: {
    client_order_id: string;
    product_value: number;
    payment_mode: "prepaid";
    cod_amount: 0;
    actual_weight: number;
    order_service: "Regular";
  };
  customer_details: ShadowfaxAddress;
  pickup_details: ShadowfaxAddress & { pickup_type: "seller" };
  return_details: ShadowfaxAddress & { return_type: "seller" };
  product_details: { sku_id: string; sku_name: string; category: string; price: number; additional_details: { quantity: number } }[];
}

export async function createShadowfaxShipment(shipment: ForwardShipment, fetchImpl: typeof fetch = fetch): Promise<string> {
  const result = await request("v3/clients/orders/", fetchImpl, shipment);
  const awb = field(record(result?.data).awb_number);
  if (result?.message === "Success" && isShadowfaxAwb(awb)) return awb;

  // Shadowfax returns the original shipment on a repeated client reference within its deduplication window.
  const existingAwb = field(result?.AWB);
  if (result?.message === "Failure" && result.COID === shipment.order_details.client_order_id && isShadowfaxAwb(existingAwb)) {
    return existingAwb;
  }
  throw new ShadowfaxError("Shadowfax did not confirm shipment creation.", result?.message !== "Failure");
}

export async function trackShadowfaxShipment(awb: string, fetchImpl: typeof fetch = fetch): Promise<TrackingResult & {
  company: typeof SHADOWFAX_COMPANY;
  estimatedDelivery: string;
  orderReceivedAt: string;
}> {
  const number = awb.trim().toUpperCase();
  if (!isShadowfaxAwb(number)) throw new ShadowfaxError("Enter a valid Shadowfax tracking number.", false);
  const response = await request(`v4/clients/orders/${encodeURIComponent(number)}/track/`, fetchImpl);
  const order = record(response?.order_details);
  const returnedAwb = field(order.awb_number);
  const found = response?.message === "Success" && returnedAwb.toUpperCase() === number;
  if (response && response.message !== "Failure" && !found) {
    throw new ShadowfaxError("Unexpected tracking response from Shadowfax.", true);
  }

  const scans = (found && Array.isArray(response.tracking_details) ? response.tracking_details : [])
    .map(record)
    .filter((scan) => field(scan.status) || field(scan.status_id))
    .map((scan) => ({
      dateTime: field(scan.created),
      location: field(scan.location),
      status: field(scan.status) || field(scan.status_id).replaceAll("_", " "),
      statusCode: field(scan.status_id),
      // Free-text carrier remarks can contain delivery contact details.
      instructions: "",
    }))
    .sort((a, b) => (Date.parse(b.dateTime) || 0) - (Date.parse(a.dateTime) || 0));
  return {
    found,
    awb: returnedAwb || number,
    company: SHADOWFAX_COMPANY,
    status: field(order.status_display) || scans[0]?.status || field(order.status).replaceAll("_", " "),
    statusCode: field(order.status),
    statusDateTime: scans[0]?.dateTime ?? "",
    location: scans.find((scan) => scan.location)?.location ?? "",
    estimatedDelivery: field(order.promised_delivery_date),
    orderReceivedAt: field(order.order_date),
    scans,
  };
}
