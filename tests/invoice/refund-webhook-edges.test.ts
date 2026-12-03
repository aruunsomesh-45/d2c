import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";

const credit = vi.fn();
const findByOrder = vi.fn();

vi.mock("@/lib/invoice/invoiceService", () => ({
  generateInvoiceFromShopifyOrder: vi.fn(),
  issueCreditNoteForRefund: (...a: unknown[]) => credit(...a),
}));
vi.mock("@/lib/invoice/invoiceRepository", () => ({
  getInvoiceByShopifyOrderId: (...a: unknown[]) => findByOrder(...a),
}));
vi.mock("@/lib/invoice/shopifyAdmin", () => ({ fetchShopifyAdminOrder: vi.fn(async () => null) }));

import { POST } from "@/app/api/webhooks/shopify/orders/paid/route";

const SECRET = "whsec_refund_edges";
const sign = (raw: string) => createHmac("sha256", SECRET).update(raw).digest("base64");

function refundRequest(body: object, opts: { hmac?: string | null; topic?: string } = {}) {
  const raw = JSON.stringify(body);
  const headers: Record<string, string> = { "Content-Type": "application/json", "x-shopify-topic": opts.topic ?? "refunds/create" };
  const h = opts.hmac === undefined ? sign(raw) : opts.hmac;
  if (h) headers["x-shopify-hmac-sha256"] = h;
  return new Request("http://localhost/api/webhooks/shopify/orders/paid", { method: "POST", headers, body: raw }) as never;
}

const refund = (over: Record<string, unknown> = {}) => ({
  id: 7001,
  order_id: 5001,
  amount: "200.00",
  transactions: [{ amount: "200.00" }],
  refund_line_items: [{ quantity: 1 }],
  note: "Returned",
  ...over,
});

beforeEach(() => {
  process.env.SHOPIFY_WEBHOOK_SECRET = SECRET;
  credit.mockReset();
  findByOrder.mockReset();
  findByOrder.mockResolvedValue({ id: "inv_1", shopifyOrderNumber: "#1001" });
});
afterEach(() => {
  delete process.env.SHOPIFY_WEBHOOK_SECRET;
});

describe("refund webhook: security edges", () => {
  it("rejects a refund with no signature and creates nothing", async () => {
    const res = await POST(refundRequest(refund(), { hmac: null }));
    expect(res.status).toBe(401);
    expect(credit).not.toHaveBeenCalled();
  });

  it("rejects a refund with a tampered amount (signature no longer matches)", async () => {
    const good = refund();
    const raw = JSON.stringify({ ...good, amount: "9999.00", transactions: [{ amount: "9999.00" }] });
    const res = await POST(refundRequest(JSON.parse(raw), { hmac: sign(JSON.stringify(good)) }));
    expect(res.status).toBe(401);
    expect(credit).not.toHaveBeenCalled();
  });
});

describe("refund webhook: credit note edges", () => {
  it("issues the credit note with the refunded amount and Shopify refund ID", async () => {
    credit.mockResolvedValue({ creditNoteNumber: "CN-0001" });
    const res = await POST(refundRequest(refund()));
    expect(res.status).toBe(200);
    expect(credit).toHaveBeenCalledWith("inv_1", 200, "Returned", "7001");
    expect(await res.json()).toMatchObject({ action: "credit_note_issued", creditNoteNumber: "CN-0001" });
  });

  it("uses a default reason when the refund has no note", async () => {
    credit.mockResolvedValue({ creditNoteNumber: "CN-0002" });
    await POST(refundRequest(refund({ note: undefined })));
    expect(credit.mock.calls[0][2]).toBe("Customer return / goodwill adjustment");
  });

  it("falls back to the top-level amount when no transaction amount is present", async () => {
    credit.mockResolvedValue({ creditNoteNumber: "CN-0003" });
    await POST(refundRequest(refund({ transactions: undefined, amount: "150.50" })));
    expect(credit.mock.calls[0][1]).toBe(150.5);
  });

  it("treats a missing or garbage amount as zero, and the credit-note function then refuses it", async () => {
    credit.mockRejectedValue(new Error("Refund amount must be positive"));
    const res = await POST(refundRequest(refund({ transactions: undefined, amount: undefined })));
    expect(credit.mock.calls[0][1]).toBe(0);
    expect(res.status).toBe(200);
  });

  it("returns 404 when the original invoice is not found, so Shopify can report it", async () => {
    findByOrder.mockResolvedValue(null);
    const res = await POST(refundRequest(refund()));
    expect(res.status).toBe(404);
    expect(credit).not.toHaveBeenCalled();
  });

  it("answers 200 and does not retry when a refund cannot be credited (over-refund)", async () => {
    credit.mockRejectedValue(new Error("Refund exceeds the amount still refundable on this invoice"));
    const res = await POST(refundRequest(refund({ amount: "5000.00", transactions: [{ amount: "5000.00" }] })));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ action: "credit_note_not_issued" });
  });

  it("answers the same way to a repeated delivery of the same refund (idempotency is inside the credit-note function)", async () => {
    credit.mockResolvedValue({ creditNoteNumber: "CN-0001" });
    const r1 = await POST(refundRequest(refund()));
    const r2 = await POST(refundRequest(refund()));
    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(credit).toHaveBeenCalledTimes(2);
    expect(credit.mock.calls[0][3]).toBe(credit.mock.calls[1][3]);
  });
});
