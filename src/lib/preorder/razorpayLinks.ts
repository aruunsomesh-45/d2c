// Razorpay Payment Links for pre-order balances. Razorpay emails and texts the link to the customer itself.
// Server-only. The key secret is used here and never sent to the browser.
import type { RazorpayCredentials } from "@/lib/razorpay/api";

export const BALANCE_NOTE_KIND = "preorder_balance";

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

export interface BalanceLinkInput {
  orderGid: string;
  orderName: string;
  amountPaise: number;
  customerName: string;
  email: string | null;
  phone: string | null;
}

/** Indian mobile numbers to E.164 (+91...). Anything else returns undefined, so no SMS is attempted. */
export function toIndianContact(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, "");
  if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  return undefined;
}

/** Builds the Payment Link request. Pure, so the rules can be tested without a network call. */
export function buildBalanceLinkBody(input: BalanceLinkInput) {
  const contact = toIndianContact(input.phone);
  const email = input.email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email) ? input.email : undefined;
  const numericId = input.orderGid.split("/").pop() ?? "0";
  return {
    amount: input.amountPaise,
    currency: "INR",
    accept_partial: false,
    description: `Balance for pre-order ${input.orderName} (JuztMirrors)`,
    // Razorpay allows up to 40 characters here. Identifies the order if a link is ever looked up by reference.
    reference_id: `pobal-${numericId}`.slice(0, 40),
    customer: {
      name: input.customerName || "JuztMirrors customer",
      ...(email ? { email } : {}),
      ...(contact ? { contact } : {}),
    },
    notify: { email: Boolean(email), sms: Boolean(contact) },
    reminder_enable: true,
    // The webhook reads these notes to find the Shopify order the balance belongs to.
    notes: { kind: BALANCE_NOTE_KIND, shopify_order_id: input.orderGid, order_name: input.orderName },
  };
}

/** Creates the Payment Link. Resolves with the link ID and the short URL the customer opens. */
export async function createBalanceLink(
  input: BalanceLinkInput,
  creds: RazorpayCredentials,
  fetchImpl: FetchLike = fetch
): Promise<{ id: string; shortUrl: string }> {
  const auth = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString("base64");
  const res = await fetchImpl("https://api.razorpay.com/v1/payment_links", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify(buildBalanceLinkBody(input)),
    cache: "no-store",
  });
  const body = (await res.json().catch(() => ({}))) as { id?: string; short_url?: string; error?: { description?: string } };
  if (!res.ok || !body.id || !body.short_url) {
    throw new Error(`Payment link not created: ${body.error?.description ?? `status ${res.status}`}`);
  }
  return { id: body.id, shortUrl: body.short_url };
}

export interface BalancePayment {
  orderGid: string;
  paymentId: string;
  amountPaise: number;
}

/**
 * Reads a verified payment_link.paid event. Returns null for any other event, or for a payment link that
 * is not a pre-order balance, so the webhook ignores those.
 */
export function balancePaymentFromEvent(event: unknown): BalancePayment | null {
  const e = event as {
    event?: string;
    payload?: {
      payment_link?: { entity?: { notes?: Record<string, string> } };
      payment?: { entity?: { id?: string; amount?: number; status?: string } };
    };
  };
  if (e?.event !== "payment_link.paid") return null;
  const notes = e.payload?.payment_link?.entity?.notes ?? {};
  const payment = e.payload?.payment?.entity;
  if (notes.kind !== BALANCE_NOTE_KIND || !notes.shopify_order_id) return null;
  if (!payment?.id || typeof payment.amount !== "number" || !Number.isInteger(payment.amount) || payment.amount <= 0) return null;
  if (payment.status !== "captured") return null;
  return { orderGid: notes.shopify_order_id, paymentId: payment.id, amountPaise: payment.amount };
}
