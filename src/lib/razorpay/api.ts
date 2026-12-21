// Server-only Razorpay REST calls. The key secret is used here and never leaves the server.

export interface RazorpayCredentials {
  keyId: string;
  keySecret: string;
}

export interface RazorpayOrderEntity {
  id: string;
  amount: number;
  amount_paid: number;
  currency: string;
  receipt: string | null;
  status: string;
  notes: Record<string, string>;
  customer_details?: unknown;
  /** Delivery charge Razorpay added at checkout, in paise (set by Magic Checkout). */
  shipping_fee?: number;
  /** COD charge in paise, present only for cash-on-delivery orders. */
  cod_fee?: number;
}

export interface RazorpayPaymentEntity {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  method?: string;
  amount_refunded?: number;
  refund_status?: string | null;
  email?: string;
  contact?: string;
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

export class RazorpayRequestError extends Error {
  constructor(public readonly status: number) {
    super(`Razorpay request failed with status ${status}`);
    this.name = "RazorpayRequestError";
  }
}

async function razorpayGet<T>(path: string, creds: RazorpayCredentials, fetchImpl: FetchLike): Promise<T> {
  const auth = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString("base64");
  const res = await fetchImpl(`https://api.razorpay.com/v1${path}`, {
    method: "GET",
    headers: { Authorization: `Basic ${auth}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new RazorpayRequestError(res.status);
  return (await res.json()) as T;
}

/** Fetches the order as Razorpay stores it: amount, currency and the notes we attached at creation. */
export function fetchRazorpayOrder(orderId: string, creds: RazorpayCredentials, fetchImpl: FetchLike = fetch) {
  return razorpayGet<RazorpayOrderEntity>(`/orders/${encodeURIComponent(orderId)}`, creds, fetchImpl);
}

/** Fetches the payment from Razorpay, so the amount and status are not taken from the browser. */
export function fetchRazorpayPayment(paymentId: string, creds: RazorpayCredentials, fetchImpl: FetchLike = fetch) {
  return razorpayGet<RazorpayPaymentEntity>(`/payments/${encodeURIComponent(paymentId)}`, creds, fetchImpl);
}
