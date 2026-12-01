import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { POST } from "@/app/api/webhooks/shopify/orders/paid/route";

beforeEach(() => {
  delete process.env.SHOPIFY_WEBHOOK_SECRET;
});
afterEach(() => {
  delete process.env.SHOPIFY_WEBHOOK_SECRET;
});

const req = (hmac?: string) =>
  new Request("http://localhost/api/webhooks/shopify/orders/paid", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-shopify-topic": "orders/paid", ...(hmac ? { "x-shopify-hmac-sha256": hmac } : {}) },
    body: JSON.stringify({ id: 1, order_id: 1 }),
  });

describe("POST /api/webhooks/shopify/orders/paid", () => {
  it("refuses every request when the webhook secret is not configured (no unauthenticated processing)", async () => {
    const res = await POST(req() as never);
    expect(res.status).toBe(503);
  });

  it("rejects an unsigned request when the secret is configured", async () => {
    process.env.SHOPIFY_WEBHOOK_SECRET = "whsec_test";
    const res = await POST(req() as never);
    expect(res.status).toBe(401);
  });

  it("rejects a request signed with the wrong secret", async () => {
    process.env.SHOPIFY_WEBHOOK_SECRET = "whsec_test";
    const res = await POST(req("bm90LXRoZS1yaWdodC1zaWc=") as never);
    expect(res.status).toBe(401);
  });
});
