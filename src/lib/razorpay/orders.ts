export interface RazorpayOrder {
  id: string;
  entity: "order";
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export interface RazorpayLineItem {
  sku: string;
  variant_id: string;
  price: number; // paise, before adjustments
  offer_price: number; // paise, final price for the line
  quantity: number;
  name: string;
  description: string;
  image_url?: string;
}

export interface CreateOrderInput {
  amountPaise: number;
  currency: "INR";
  receipt: string;
  /** Magic Checkout requires line items and their total; without them Razorpay shows the standard checkout. */
  lineItems: RazorpayLineItem[];
  lineItemsTotalPaise: number;
  notes?: Record<string, string>;
}

export interface RazorpayCredentials {
  keyId: string;
  keySecret: string;
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

const ORDERS_URL = "https://api.razorpay.com/v1/orders";

/**
 * Creates an order through the Razorpay Orders API (server-side only, Basic auth with the key secret).
 * Magic Checkout requires line_items_total, which here equals the full amount (no separate shipping or discount lines).
 */
export async function createRazorpayOrder(
  input: CreateOrderInput,
  credentials: RazorpayCredentials,
  fetchImpl: FetchLike = fetch
): Promise<RazorpayOrder> {
  const auth = Buffer.from(`${credentials.keyId}:${credentials.keySecret}`).toString("base64");
  const res = await fetchImpl(ORDERS_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: input.currency,
      receipt: input.receipt,
      line_items_total: input.lineItemsTotalPaise,
      line_items: input.lineItems,
      notes: input.notes ?? {},
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new RazorpayApiError(res.status, await res.text().catch(() => ""));
  }
  return (await res.json()) as RazorpayOrder;
}

export class RazorpayApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: string
  ) {
    super(`Razorpay Orders API responded with ${status}`);
    this.name = "RazorpayApiError";
  }
}
