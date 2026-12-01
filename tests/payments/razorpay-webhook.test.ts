import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay/payment";

const SECRET = "whsec_razorpay_test";
const body = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: "pay_1", order_id: "order_1" } } } });
const sign = (b: string, s: string = SECRET) => createHmac("sha256", s).update(b).digest("hex");

describe("Razorpay webhook signature", () => {
  it("accepts a body signed with the webhook secret", () => {
    expect(verifyRazorpayWebhookSignature(body, sign(body), SECRET)).toBe(true);
  });

  it("rejects a tampered body", () => {
    expect(verifyRazorpayWebhookSignature(body.replace("pay_1", "pay_2"), sign(body), SECRET)).toBe(false);
  });

  it("rejects a missing signature header", () => {
    expect(verifyRazorpayWebhookSignature(body, null, SECRET)).toBe(false);
  });

  it("accepts nothing when no webhook secret is configured", () => {
    expect(verifyRazorpayWebhookSignature(body, sign(body), undefined)).toBe(false);
  });
});

describe("POST /api/webhooks/razorpay", () => {
  beforeEach(() => {
    process.env.RAZORPAY_WEBHOOK_SECRET = SECRET;
    process.env.RAZORPAY_KEY_ID = "rzp_test_key";
    process.env.RAZORPAY_KEY_SECRET = "rzp_secret";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.RAZORPAY_WEBHOOK_SECRET;
  });

  it("refuses a request with a wrong signature (401), and calls neither Razorpay nor Shopify", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("@/app/api/webhooks/razorpay/route");
    const res = await POST(new Request("http://localhost/api/webhooks/razorpay", { method: "POST", headers: { "x-razorpay-signature": "bad" }, body }) as never);
    expect(res.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses everything when the webhook secret is not configured (503)", async () => {
    delete process.env.RAZORPAY_WEBHOOK_SECRET;
    const { POST } = await import("@/app/api/webhooks/razorpay/route");
    const res = await POST(new Request("http://localhost/api/webhooks/razorpay", { method: "POST", headers: { "x-razorpay-signature": sign(body) }, body }) as never);
    expect(res.status).toBe(503);
  });

  it("ignores events other than payment.captured", async () => {
    const other = JSON.stringify({ event: "refund.created", payload: {} });
    const { POST } = await import("@/app/api/webhooks/razorpay/route");
    const res = await POST(new Request("http://localhost/api/webhooks/razorpay", { method: "POST", headers: { "x-razorpay-signature": sign(other) }, body: other }) as never);
    expect(res.status).toBe(200);
    expect((await res.json()).handled).toBe(false);
  });
});
