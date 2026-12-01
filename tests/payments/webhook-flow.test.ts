import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";

const generate = vi.fn();
const credit = vi.fn();
const findByOrder = vi.fn();

vi.mock("@/lib/invoice/invoiceService", () => ({
  generateInvoiceFromShopifyOrder: (...a: unknown[]) => generate(...a),
  issueCreditNoteForRefund: (...a: unknown[]) => credit(...a),
}));
vi.mock("@/lib/invoice/invoiceRepository", () => ({
  getInvoiceByShopifyOrderId: (...a: unknown[]) => findByOrder(...a),
}));
vi.mock("@/lib/invoice/shopifyAdmin", () => ({
  fetchShopifyAdminOrder: vi.fn(async () => null),
}));

import { POST } from "@/app/api/webhooks/shopify/orders/paid/route";

const SECRET = "whsec_flow_test";

function signedRequest(body: object, topic = "orders/paid") {
  const raw = JSON.stringify(body);
  const hmac = createHmac("sha256", SECRET).update(raw).digest("base64");
  return new Request("http://localhost/api/webhooks/shopify/orders/paid", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-shopify-hmac-sha256": hmac, "x-shopify-topic": topic },
    body: raw,
  }) as never;
}

const paidOrder = {
  id: 5001,
  name: "#1001",
  order_number: 1001,
  financial_status: "paid",
  line_items: [{ id: 1, title: "Classic Convex", quantity: 1, price: "999.00" }],
};

beforeEach(() => {
  process.env.SHOPIFY_WEBHOOK_SECRET = SECRET;
  generate.mockReset();
  credit.mockReset();
  findByOrder.mockReset();
});
afterEach(() => {
  delete process.env.SHOPIFY_WEBHOOK_SECRET;
});

describe("orders/paid webhook flow", () => {
  it("creates an invoice for a paid order", async () => {
    generate.mockResolvedValue({ invoice: { id: "inv_1", invoiceNumber: "JM/2026/0001", financialStatus: "paid" }, isExisting: false });
    const res = await POST(signedRequest(paidOrder));
    expect(res.status).toBe(200);
    expect(generate).toHaveBeenCalledTimes(1);
    const body = await res.json();
    expect(body).toMatchObject({ action: "invoice_generated", invoiceId: "inv_1" });
    expect(body).not.toHaveProperty("secureAccessToken");
  });

  it("returns the cached invoice when the same order arrives twice (idempotent)", async () => {
    generate.mockResolvedValue({ invoice: { id: "inv_1", invoiceNumber: "JM/2026/0001", financialStatus: "paid" }, isExisting: true });
    const body = await (await POST(signedRequest(paidOrder))).json();
    expect(body.action).toBe("idempotent_cached");
  });

  it("does not create an invoice for an unpaid order", async () => {
    const res = await POST(signedRequest({ ...paidOrder, financial_status: "pending" }));
    expect(res.status).toBe(200);
    expect((await res.json()).status).toBe("deferred");
    expect(generate).not.toHaveBeenCalled();
  });

  it("issues a credit note for a refund of a known order", async () => {
    findByOrder.mockResolvedValue({ id: "inv_1" });
    credit.mockResolvedValue({ creditNoteNumber: "CN/2026/0001" });
    const res = await POST(signedRequest({ id: 9, order_id: 5001, transactions: [{ amount: "500.00" }] }, "refunds/create"));
    expect(res.status).toBe(200);
    expect(credit).toHaveBeenCalledWith("inv_1", 500, expect.any(String), "9");
    expect((await res.json()).creditNoteNumber).toBe("CN/2026/0001");
  });

  it("returns 404 for a refund whose original invoice does not exist", async () => {
    findByOrder.mockResolvedValue(null);
    const res = await POST(signedRequest({ id: 9, order_id: 9999, transactions: [{ amount: "500.00" }] }, "refunds/create"));
    expect(res.status).toBe(404);
    expect(credit).not.toHaveBeenCalled();
  });

  it("rejects a tampered body even when the secret is configured", async () => {
    const good = signedRequest(paidOrder) as Request;
    const hmac = good.headers.get("x-shopify-hmac-sha256")!;
    const tampered = new Request(good.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-shopify-hmac-sha256": hmac, "x-shopify-topic": "orders/paid" },
      body: JSON.stringify({ ...paidOrder, financial_status: "paid", id: 6666 }),
    }) as never;
    const res = await POST(tampered);
    expect(res.status).toBe(401);
    expect(generate).not.toHaveBeenCalled();
  });
});
