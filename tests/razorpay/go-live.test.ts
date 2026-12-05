import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

// Checkout, verification and the webhook share one fulfilment path. It is stubbed here so each test sets the outcome.
vi.mock("@/lib/checkout/fulfil", () => ({
  fulfilPaidPayment: vi.fn(),
  liveFulfilDeps: () => ({}),
}));
vi.mock("@/lib/shopify/cart", () => ({ createShopifyCart: vi.fn(), fetchCartForOrder: vi.fn() }));
// The webhook also reads the linked Razorpay order to confirm it is a checkout order. A checkout order carries a cart reference.
vi.mock("@/lib/razorpay/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/razorpay/api")>()),
  fetchRazorpayOrder: vi.fn(async () => ({ id: "order_1", notes: { cart_id: "gid://shopify/Cart/c?key=1" } })),
}));

import { fulfilPaidPayment } from "@/lib/checkout/fulfil";
import { POST as createOrder } from "@/app/api/razorpay/order/route";
import { POST as verify } from "@/app/api/razorpay/verify/route";
import { POST as webhook } from "@/app/api/webhooks/razorpay/route";

const KEY_ID = "rzp_test_unit_key";
const KEY_SECRET = "unit_key_secret_do_not_leak";
const WEBHOOK_SECRET = "unit_webhook_secret";

const jsonReq = (body: unknown) =>
  new Request("http://localhost/api", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const signPayment = (o: string, p: string) => createHmac("sha256", KEY_SECRET).update(`${o}|${p}`).digest("hex");
const signWebhook = (raw: string) => createHmac("sha256", WEBHOOK_SECRET).update(raw).digest("hex");

const capturedEvent = (paymentId = "pay_1", orderId = "order_1") =>
  JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: paymentId, order_id: orderId } } } });

beforeEach(() => {
  process.env.RAZORPAY_KEY_ID = KEY_ID;
  process.env.RAZORPAY_KEY_SECRET = KEY_SECRET;
  process.env.RAZORPAY_WEBHOOK_SECRET = WEBHOOK_SECRET;
  vi.mocked(fulfilPaidPayment).mockReset();
  vi.mocked(fulfilPaidPayment).mockResolvedValue({ ok: true, order: { id: "gid://shopify/Order/1", name: "#1001" } } as never);
});

afterEach(() => {
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;
  delete process.env.RAZORPAY_WEBHOOK_SECRET;
});

describe("missing live keys", () => {
  it("checkout refuses to start without keys, and says so in a customer-safe way", async () => {
    delete process.env.RAZORPAY_KEY_ID;
    const res = await createOrder(jsonReq({ items: [] }));
    expect(res.status).toBe(500);
    const body = await res.text();
    expect(body).toContain("Payments are not available");
    expect(body).not.toContain("RAZORPAY");
  });

  it("verify refuses to run without the secret, and never calls fulfilment", async () => {
    delete process.env.RAZORPAY_KEY_SECRET;
    const res = await verify(jsonReq({ razorpay_order_id: "order_1", razorpay_payment_id: "pay_1", razorpay_signature: "x" }));
    expect(res.status).toBe(500);
    expect(fulfilPaidPayment).not.toHaveBeenCalled();
  });

  it("the webhook is unavailable without its secret (503), so unsigned events are never trusted", async () => {
    delete process.env.RAZORPAY_WEBHOOK_SECRET;
    const raw = capturedEvent();
    const res = await webhook(new Request("http://localhost/api", { method: "POST", body: raw, headers: { "x-razorpay-signature": signWebhook(raw) } }));
    expect(res.status).toBe(503);
    expect(fulfilPaidPayment).not.toHaveBeenCalled();
  });
});

describe("POST /api/razorpay/verify outcomes", () => {
  const body = (o = "order_1", p = "pay_1") => ({ razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: signPayment(o, p) });

  it("returns 503 with a payment reference when fulfilment can retry", async () => {
    vi.mocked(fulfilPaidPayment).mockResolvedValue({ ok: false, reason: "gateway_error", retryable: true, message: "timeout" } as never);
    const res = await verify(jsonReq(body()));
    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json).toMatchObject({ verified: false, paymentId: "pay_1" });
    expect(json.error).toContain("Keep your payment reference");
  });

  it("returns 409 and asks the customer to contact us when a person must check", async () => {
    vi.mocked(fulfilPaidPayment).mockResolvedValue({ ok: false, reason: "amount_mismatch", retryable: false, message: "x" } as never);
    const res = await verify(jsonReq(body()));
    expect(res.status).toBe(409);
    expect((await res.json()).error).toContain("contact us");
  });

  it("never returns the key secret in any response", async () => {
    const ok = await verify(jsonReq(body()));
    vi.mocked(fulfilPaidPayment).mockResolvedValue({ ok: false, reason: "gateway_error", retryable: true, message: KEY_SECRET } as never);
    const failed = await verify(jsonReq(body()));
    for (const res of [ok, failed]) expect(await res.text()).not.toContain(KEY_SECRET);
  });
});

describe("POST /api/webhooks/razorpay", () => {
  const post = (raw: string, sig: string | null) =>
    webhook(new Request("http://localhost/api", { method: "POST", body: raw, headers: sig ? { "x-razorpay-signature": sig } : {} }));

  it("rejects a bad signature (401) and does not create anything", async () => {
    const res = await post(capturedEvent(), "not-the-signature");
    expect(res.status).toBe(401);
    expect(fulfilPaidPayment).not.toHaveBeenCalled();
  });

  it("rejects a missing signature header", async () => {
    expect((await post(capturedEvent(), null)).status).toBe(401);
  });

  it("creates the order for a correctly signed payment.captured event", async () => {
    const raw = capturedEvent("pay_9", "order_9");
    const res = await post(raw, signWebhook(raw));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ handled: true, orderName: "#1001" });
    expect(fulfilPaidPayment).toHaveBeenCalledWith({ razorpayOrderId: "order_9", razorpayPaymentId: "pay_9" }, expect.anything());
  });

  it("ignores events other than payment.captured", async () => {
    const raw = JSON.stringify({ event: "payment.failed", payload: {} });
    const res = await post(raw, signWebhook(raw));
    expect(await res.json()).toMatchObject({ received: true, handled: false });
    expect(fulfilPaidPayment).not.toHaveBeenCalled();
  });

  it("asks Razorpay to resend when fulfilment can retry (500)", async () => {
    vi.mocked(fulfilPaidPayment).mockResolvedValue({ ok: false, reason: "shopify_error", retryable: true, message: "x" } as never);
    const raw = capturedEvent();
    expect((await post(raw, signWebhook(raw))).status).toBe(500);
  });

  it("does not ask for a resend when the failure is final (200, logged for review)", async () => {
    vi.mocked(fulfilPaidPayment).mockResolvedValue({ ok: false, reason: "amount_mismatch", retryable: false, message: "x" } as never);
    const raw = capturedEvent();
    expect((await post(raw, signWebhook(raw))).status).toBe(200);
  });

  it("rejects malformed JSON only after the signature is valid", async () => {
    const raw = "{not json";
    expect((await post(raw, signWebhook(raw))).status).toBe(400);
    expect((await post(raw, "bad")).status).toBe(401);
  });
});

describe("the key secret stays on the server", () => {
  // Scans the built client bundle for the secret value. Skipped until `next build` has run.
  const staticDir = join(process.cwd(), ".next", "static");

  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path) : [path];
    });

  it("does not appear in any client JavaScript", () => {
    const secret = process.env.RAZORPAY_KEY_SECRET_FOR_SCAN;
    if (!existsSync(staticDir) || !secret) return; // nothing to scan: build and set the variable to run this check
    const leaks = walk(staticDir).filter((f) => f.endsWith(".js") && readFileSync(f, "utf8").includes(secret));
    expect(leaks).toEqual([]);
  });

  it("is not exposed through a NEXT_PUBLIC_ variable name", () => {
    const publicSecretNames = Object.keys(process.env).filter((k) => k.startsWith("NEXT_PUBLIC_") && /RAZORPAY.*SECRET/.test(k));
    expect(publicSecretNames).toEqual([]);
  });
});
