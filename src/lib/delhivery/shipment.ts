// Delhivery shipment creation (server-only): turns a paid order into a forward shipment and returns its AWB (waybill).
//
// Confirmed from Delhivery's docs: POST-style order creation at /api/cmu/create.json with a form body
// `format=json&data=<JSON>`; pin, phone and address are mandatory; payment_mode is "COD" or "Prepaid"; the pickup
// location name must exactly match a registered warehouse.
//
// NOT confirmed from the docs and must be checked on Delhivery's staging server before go-live:
//   - the HTTP method, and the Authorization header format (assumed "POST" and "Token <key>");
//   - the field names other than the mandatory ones above (name, add, city, state, order, ...);
//   - the response field holding the waybill (assumed packages[0].waybill).
// If the response does not contain a waybill, this throws instead of guessing, so no unverified AWB is stored.

import { DelhiveryError } from "./track";

export interface ShipmentOrder {
  /** Shopify order name, for example "#1042". Used as Delhivery's order reference. */
  orderName: string;
  customerName: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  pin: string;
  /** Total the courier collects: 0 for prepaid orders. */
  codAmountRupees: number;
  totalRupees: number;
  paymentMode: "Prepaid" | "COD";
  productsDesc: string;
  quantity: number;
  weightGrams: number;
}

export interface ShipmentEnv {
  apiToken: string;
  baseUrl: string;
  pickupLocation: string;
}

export interface ShipmentResult {
  waybill: string;
  orderReference: string;
}

/** Ten-digit Indian mobile number, with an optional +91 or 0 prefix removed. */
export function normaliseIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const local = digits.length > 10 ? digits.slice(-10) : digits;
  return /^[6-9]\d{9}$/.test(local) ? local : null;
}

/** Throws a non-retryable error for anything the courier would reject. Mandatory fields first. */
export function validateShipmentOrder(order: ShipmentOrder): string {
  const phone = normaliseIndianPhone(order.phone);
  if (!phone) throw new DelhiveryError("A valid 10-digit Indian mobile number is required", false);
  if (!/^[1-9]\d{5}$/.test(order.pin)) throw new DelhiveryError("A valid 6-digit PIN code is required", false);
  if (!order.address1.trim()) throw new DelhiveryError("Address is required", false);
  if (!order.customerName.trim()) throw new DelhiveryError("Customer name is required", false);
  if (!order.city.trim() || !order.state.trim()) throw new DelhiveryError("City and state are required", false);
  if (!Number.isInteger(order.quantity) || order.quantity < 1) throw new DelhiveryError("Quantity must be at least 1", false);
  if (order.weightGrams <= 0) throw new DelhiveryError("Package weight must be positive", false);
  if (order.paymentMode === "COD" && order.codAmountRupees !== order.totalRupees) {
    throw new DelhiveryError("COD amount must equal the order total", false);
  }
  return phone;
}

/** The JSON that goes into the `data` form field. Pickup name is case sensitive and must match the registered warehouse. */
export function buildShipmentData(order: ShipmentOrder, pickupLocation: string): Record<string, unknown> {
  const phone = validateShipmentOrder(order);
  return {
    pickup_location: { name: pickupLocation },
    shipments: [
      {
        name: order.customerName.trim(),
        add: [order.address1, order.address2].filter(Boolean).join(", ").trim(),
        pin: order.pin,
        city: order.city.trim(),
        state: order.state.trim(),
        country: "India",
        phone,
        order: order.orderName,
        payment_mode: order.paymentMode,
        cod_amount: order.codAmountRupees,
        total_amount: order.totalRupees,
        products_desc: order.productsDesc,
        quantity: order.quantity,
        weight: order.weightGrams,
        fragile_shipment: false,
      },
    ],
  };
}

/** Form body as the docs describe it: format=json and a URL-encoded JSON string in `data`. */
export function buildShipmentBody(data: Record<string, unknown>): string {
  return `format=json&data=${encodeURIComponent(JSON.stringify(data))}`;
}

/** Reads the waybill from the response. Missing or malformed data is an error, never a guess. */
export function parseShipmentResponse(json: unknown, orderReference: string): ShipmentResult {
  if (!json || typeof json !== "object") throw new DelhiveryError("Unexpected shipment response", true);
  const data = json as { success?: unknown; error?: unknown; rmk?: unknown; packages?: unknown };
  if (data.success === false || typeof data.error === "string") {
    const reason = typeof data.error === "string" ? data.error : typeof data.rmk === "string" ? data.rmk : "rejected";
    throw new DelhiveryError(`Delhivery did not create the shipment: ${reason}`, false);
  }
  const first = Array.isArray(data.packages) ? (data.packages[0] as { waybill?: unknown; status?: unknown } | undefined) : undefined;
  if (!first || typeof first.waybill !== "string" || first.waybill.trim() === "") {
    throw new DelhiveryError("Delhivery response did not include a waybill", false);
  }
  return { waybill: first.waybill.trim(), orderReference };
}

/** Reads configuration from the environment. Missing values fail loudly before any request is sent. */
export function shipmentEnvFrom(env: Record<string, string | undefined> = process.env): ShipmentEnv {
  const apiToken = env.DELHIVERY_API_TOKEN ?? "";
  const pickupLocation = env.DELHIVERY_PICKUP_LOCATION ?? "";
  if (!apiToken) throw new DelhiveryError("DELHIVERY_API_TOKEN is not set", false);
  if (!pickupLocation) throw new DelhiveryError("DELHIVERY_PICKUP_LOCATION is not set", false);
  return { apiToken, baseUrl: env.DELHIVERY_BASE_URL || "https://track.delhivery.com", pickupLocation };
}

/**
 * Creates the forward shipment and returns its AWB. Network failures and server errors are retryable;
 * rejected or malformed requests are not, because a retry would send the same bad data again.
 */
export async function createDelhiveryShipment(
  order: ShipmentOrder,
  env: ShipmentEnv,
  fetchImpl: typeof fetch = fetch
): Promise<ShipmentResult> {
  const data = buildShipmentData(order, env.pickupLocation);
  let res: Response;
  try {
    res = await fetchImpl(`${env.baseUrl.replace(/\/$/, "")}/api/cmu/create.json`, {
      method: "POST",
      headers: {
        Authorization: `Token ${env.apiToken}`,
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: buildShipmentBody(data),
      cache: "no-store",
    });
  } catch (error) {
    throw new DelhiveryError(error instanceof Error ? error.message : "Could not reach Delhivery", true);
  }
  if (res.status >= 500 || res.status === 429) {
    throw new DelhiveryError(`Delhivery responded with ${res.status}`, true);
  }
  if (!res.ok) throw new DelhiveryError(`Delhivery rejected the request (${res.status})`, false);

  const json = await res.json().catch(() => null);
  return parseShipmentResponse(json, order.orderName);
}
