import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import {
  generateInvoiceAccessToken,
  verifyInvoiceAccessToken,
  verifyShopifyWebhookHmac,
} from "@/lib/invoice/security";

const SECRET = "x".repeat(40);
const OLD_LITERAL = "juztmirrors_default_invoice_hmac_secret_2026";

beforeEach(() => {
  process.env.INVOICE_SECURITY_SECRET = SECRET;
  delete process.env.SHOPIFY_WEBHOOK_SECRET;
});
afterEach(() => {
  delete process.env.INVOICE_SECURITY_SECRET;
  delete process.env.SHOPIFY_WEBHOOK_SECRET;
  vi.useRealTimers();
});

describe("invoice access tokens", () => {
  it("round-trips a valid token for its own invoice", () => {
    const { token } = generateInvoiceAccessToken("inv_1", "gid://shopify/Order/1", 1);
    expect(verifyInvoiceAccessToken(token, "inv_1").isValid).toBe(true);
  });

  it("rejects a token for a different invoice", () => {
    const { token } = generateInvoiceAccessToken("inv_1", "gid://shopify/Order/1", 1);
    expect(verifyInvoiceAccessToken(token, "inv_2").isValid).toBe(false);
  });

  it("rejects a tampered payload", () => {
    const { token } = generateInvoiceAccessToken("inv_1", "gid://shopify/Order/1", 1);
    const [, sig] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ invoiceId: "inv_1", shopifyOrderId: "x", exp: Date.now() + 1e9 })).toString("base64url");
    expect(verifyInvoiceAccessToken(`${forged}.${sig}`, "inv_1").isValid).toBe(false);
  });

  it("rejects an expired token", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const { token } = generateInvoiceAccessToken("inv_1", "gid://shopify/Order/1", 1);
    vi.setSystemTime(new Date("2026-01-03T00:00:00Z"));
    expect(verifyInvoiceAccessToken(token, "inv_1").isValid).toBe(false);
  });

  it("rejects a token signed with the old hardcoded secret", () => {
    const payload = Buffer.from(JSON.stringify({ invoiceId: "inv_1", shopifyOrderId: "x", exp: Date.now() + 1e9 })).toString("base64url");
    const sig = createHmac("sha256", OLD_LITERAL).update(payload).digest("base64url");
    expect(verifyInvoiceAccessToken(`${payload}.${sig}`, "inv_1").isValid).toBe(false);
  });

  it("fails closed when no signing secret is configured", () => {
    delete process.env.INVOICE_SECURITY_SECRET;
    expect(() => generateInvoiceAccessToken("inv_1", "gid://shopify/Order/1", 1)).toThrow(/not configured/);
    expect(verifyInvoiceAccessToken("a.b", "inv_1").isValid).toBe(false);
  });

  it("refuses a secret shorter than 32 characters", () => {
    process.env.INVOICE_SECURITY_SECRET = "short";
    expect(() => generateInvoiceAccessToken("inv_1", "gid://shopify/Order/1", 1)).toThrow();
  });
});

describe("Shopify webhook HMAC", () => {
  const body = '{"id":1}';
  const sign = (secret: string) => createHmac("sha256", secret).update(body).digest("base64");

  it("accepts a correctly signed body", () => {
    expect(verifyShopifyWebhookHmac(body, sign("whsec_test"), "whsec_test")).toBe(true);
  });

  it("rejects a body signed with another secret", () => {
    expect(verifyShopifyWebhookHmac(body, sign("wrong"), "whsec_test")).toBe(false);
  });

  it("rejects a missing header", () => {
    expect(verifyShopifyWebhookHmac(body, null, "whsec_test")).toBe(false);
  });

  it("fails closed when no webhook secret exists, even for a body signed with the old literal", () => {
    expect(verifyShopifyWebhookHmac(body, sign(OLD_LITERAL))).toBe(false);
  });
});
