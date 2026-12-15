import { createHmac } from "node:crypto";
import fs from "node:fs/promises";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ShopifyAdminOrder } from "@/lib/invoice/shopifyAdmin";
import type { CreditNote } from "@/types/invoice";

vi.mock("fs/promises", () => ({ default: { mkdir: vi.fn(), readFile: vi.fn(), writeFile: vi.fn(), rename: vi.fn() } }));

const signingKey = "fixture-signing-key-at-least-32-characters";
const order: ShopifyAdminOrder = {
  id: 601, name: "#1001", order_number: 1001, email: "asha@example.test", financial_status: "paid",
  created_at: "2030-01-01T00:00:00Z", currency: "INR", subtotal_price: "100.00", total_discounts: "10.00",
  total_tax: "16.20", total_price: "106.20",
  shipping_address: { first_name: "Asha", address1: "Fixture Road", city: "Chennai", province: "Tamil Nadu", province_code: "TN", zip: "600001", country: "India" },
  line_items: [{ id: 78, title: "Mirror", quantity: 1, price: "100.00", total_discount: "10.00" }],
};

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.stubEnv("INVOICE_SECURITY_SECRET", signingKey);
  vi.useFakeTimers({ now: new Date("2030-01-01T12:00:00Z") });
  vi.mocked(fs.readFile).mockResolvedValue("[]");
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("generates an invoice once per order, signs its token with HMAC-SHA256, and persists it atomically", async () => {
  const { generateInvoiceFromShopifyOrder } = await import("@/lib/invoice/invoiceService");
  const repo = await import("@/lib/invoice/invoiceRepository");
  const initial = await generateInvoiceFromShopifyOrder(order);
  const { invoice } = initial;
  expect(initial.isExisting).toBe(false);
  expect(invoice).toMatchObject({
    invoiceNumber: "JM-2030-001001", shopifyOrderId: "601", financialStatus: "paid",
    pricing: { subtotal: 100, discountTotal: 10, taxableTotal: 90, igstTotal: 16.2, amountPaid: 106.2, outstandingAmount: 0 },
  });
  const [payload, signature] = invoice.securityToken.split(".");
  expect(signature).toBe(createHmac("sha256", signingKey).update(payload).digest("base64url"));
  expect(JSON.parse(Buffer.from(payload, "base64url").toString())).toMatchObject({ invoiceId: invoice.id, shopifyOrderId: "601" });
  expect(vi.mocked(fs.rename).mock.calls[0].map(String)).toEqual([
    expect.stringMatching(/invoices\.json\.tmp\.\d+$/), expect.stringMatching(/invoices\.json$/),
  ]);
  expect(JSON.stringify(vi.mocked(fs.writeFile).mock.calls)).not.toContain(signingKey);
  await expect(generateInvoiceFromShopifyOrder(order)).resolves.toEqual({ invoice, isExisting: true });
  expect(fs.rename).toHaveBeenCalledTimes(1);
  await expect(repo.getInvoiceById(invoice.id)).resolves.toEqual(invoice);
  await expect(repo.getInvoiceByNumber(invoice.invoiceNumber.toLowerCase())).resolves.toEqual(invoice);
  await expect(repo.getInvoiceByShopifyOrderId("601")).resolves.toEqual(invoice);
  await expect(repo.getInvoiceByOrderNumber("1001")).resolves.toEqual(invoice);
  await expect(repo.getAllInvoices()).resolves.toEqual([invoice]);
  await expect(repo.getNextInvoiceNumber()).resolves.toBe("JM-2030-001002");
});

it("handles empty orders and IDs and fails if the invoice signing key is unavailable", async () => {
  const { generateInvoiceFromShopifyOrder } = await import("@/lib/invoice/invoiceService");
  const repo = await import("@/lib/invoice/invoiceRepository");
  await expect(repo.getAllInvoices()).resolves.toEqual([]);
  await expect(repo.getInvoiceById("")).resolves.toBeNull();
  await expect(repo.getInvoiceByNumber("")).resolves.toBeNull();
  await expect(repo.getInvoiceByShopifyOrderId("")).resolves.toBeNull();
  await expect(repo.getInvoiceByOrderNumber("")).resolves.toBeNull();
  vi.stubEnv("INVOICE_SECURITY_SECRET", undefined);
  await expect(generateInvoiceFromShopifyOrder(order)).rejects.toThrow(/not configured/);
  expect(fs.writeFile).not.toHaveBeenCalled();
  vi.stubEnv("INVOICE_SECURITY_SECRET", signingKey);
  const result = await generateInvoiceFromShopifyOrder({
    ...order, total_price: "", line_items: [], shipping_address: undefined, financial_status: "pending",
  });
  expect(result.invoice).toMatchObject({
    lineItems: [], shippingAddress: { name: "Customer", stateCode: "29" },
    pricing: { grandTotal: 0, amountPaid: 0, outstandingAmount: 0 },
  });
});

it("audits a credit note, preserves historical totals, and makes audit I/O failure non-fatal", async () => {
  const { generateInvoiceFromShopifyOrder } = await import("@/lib/invoice/invoiceService");
  const repo = await import("@/lib/invoice/invoiceRepository");
  const { invoice } = await generateInvoiceFromShopifyOrder(order);
  await expect(repo.getNextCreditNoteNumber()).resolves.toBe("CN-2030-0001");
  const credit: CreditNote = {
    id: "credit-1", creditNoteNumber: "CN-2030-0001", issuedAt: new Date().toISOString(),
    originalInvoiceNumber: invoice.invoiceNumber, reason: "Returned", refundAmount: 106.2, taxAdjustment: 16.2,
  };
  await expect(repo.attachCreditNoteToInvoice("", credit)).resolves.toBeNull();
  await expect(repo.attachCreditNoteToInvoice(invoice.id, credit)).resolves.toMatchObject({
    creditNotes: [credit], financialStatus: "refunded", pricing: { grandTotal: 106.2, amountPaid: 0 },
  });
  await expect(repo.getNextCreditNoteNumber()).resolves.toBe("CN-2030-0002");
  const auditWrite = vi.mocked(fs.writeFile).mock.calls.at(-1);
  expect(String(auditWrite?.[0])).toMatch(/audit_log\.json$/);
  expect(JSON.parse(String(auditWrite?.[1]))).toMatchObject([{ action: "CREDIT_NOTE_ISSUED", invoiceId: invoice.id, timestamp: expect.any(String) }]);
  vi.mocked(fs.writeFile).mockRejectedValueOnce(new Error("disk unavailable"));
  await expect(repo.logAuditEntry({
    action: "INVOICE_GENERATED", invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber, details: "", performedBy: "SYSTEM",
  })).resolves.toBeUndefined();
  expect(console.error).toHaveBeenCalledWith("Audit log write error:", expect.any(Error));
});

it("requires a scoped, signed, unexpired token before returning invoice data", async () => {
  const { GET } = await import("@/app/api/invoice/[invoiceId]/route");
  const { generateInvoiceFromShopifyOrder } = await import("@/lib/invoice/invoiceService");
  const { generateInvoiceAccessToken } = await import("@/lib/invoice/security");
  const run = (invoiceId: string, token?: string, query = false) => GET(
    new NextRequest("http://localhost/api/invoice/" + invoiceId + (query ? "?token=" + encodeURIComponent(token ?? "") : ""), {
      headers: token && !query ? { "x-invoice-token": token } : {},
    }), { params: Promise.resolve({ invoiceId }) },
  );
  expect((await run("missing")).status).toBe(403);
  expect((await run("missing", "malformed")).status).toBe(403);
  expect(fs.readFile).not.toHaveBeenCalled();
  const { invoice } = await generateInvoiceFromShopifyOrder(order);
  expect((await run("other-invoice", invoice.securityToken)).status).toBe(403);
  expect((await run(invoice.id, invoice.securityToken + "x")).status).toBe(403);
  expect((await run("missing", generateInvoiceAccessToken("missing", "0").token)).status).toBe(404);
  for (const query of [false, true]) {
    const result = await run(invoice.id, invoice.securityToken, query);
    expect(result.status).toBe(200);
    const body = await result.text();
    expect(JSON.parse(body)).toMatchObject({ invoice: { id: invoice.id, invoiceNumber: invoice.invoiceNumber } });
    expect(body).not.toContain(signingKey);
  }
  vi.setSystemTime(new Date("2030-02-01T00:00:00Z"));
  expect((await run(invoice.id, invoice.securityToken)).status).toBe(403);
});

it("emits the invoice dispatch diagnostic with the invoice reference without logging the signing key", async () => {
  const { generateInvoiceFromShopifyOrder, dispatchInvoiceEmail } = await import("@/lib/invoice/invoiceService");
  const { invoice } = await generateInvoiceFromShopifyOrder(order);
  vi.mocked(console.log).mockClear();
  expect(dispatchInvoiceEmail(invoice)).toBeUndefined();
  expect(console.log).toHaveBeenCalledOnce();
  expect(vi.mocked(console.log).mock.calls[0][0]).toContain(invoice.invoiceNumber);
  expect(vi.mocked(console.log).mock.calls[0][0]).not.toContain(signingKey);
});

it("keeps the customer invoice bearer token out of dispatch logs", async () => {
  const { generateInvoiceFromShopifyOrder, dispatchInvoiceEmail } = await import("@/lib/invoice/invoiceService");
  const { invoice } = await generateInvoiceFromShopifyOrder(order);
  vi.mocked(console.log).mockClear();
  dispatchInvoiceEmail(invoice);
  const loggedToken = vi.mocked(console.log).mock.calls.some((args) =>
    args.some((value) => String(value).includes(invoice.securityToken)),
  );
  expect(loggedToken).toBe(false);
});

it("retrieves the intended Shopify order and handles invalid IDs, rejected requests, and outages", async () => {
  vi.stubEnv("SHOPIFY_CLIENT_ID", "invoice");
  vi.stubEnv("SHOPIFY_CLIENT_SECRET", "fixture");
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", "fixtures.myshopify.com");
  const request = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", request);
  const { fetchShopifyAdminOrder } = await import("@/lib/invoice/shopifyAdmin");
  await expect(fetchShopifyAdminOrder("invalid")).resolves.toBeNull();
  expect(request).not.toHaveBeenCalled();
  request.mockResolvedValueOnce(Response.json({ access_token: "fixture-shopify-admin", expires_in: 86399 }));
  request.mockResolvedValueOnce(Response.json({ order }));
  await expect(fetchShopifyAdminOrder("gid://shopify/Order/601")).resolves.toEqual(order);
  expect(request.mock.calls[1][0]).toMatch(/^https:\/\/fixtures\.myshopify\.com\/admin\/api\/.+\/orders\/601\.json$/);
  expect(new Headers(request.mock.calls[1][1]?.headers).get("x-shopify-access-token")).toBe("fixture-shopify-admin");
  request.mockResolvedValueOnce(new Response(null, { status: 404 }));
  await expect(fetchShopifyAdminOrder(601)).resolves.toBeNull();
  request.mockRejectedValueOnce(new Error("network unavailable"));
  await expect(fetchShopifyAdminOrder(601)).resolves.toBeNull();
  vi.stubEnv("SHOPIFY_CLIENT_SECRET", undefined);
  vi.resetModules();
  const unconfigured = await import("@/lib/invoice/shopifyAdmin");
  await expect(unconfigured.fetchShopifyAdminOrder(601)).resolves.toBeNull();
  expect(request).toHaveBeenCalledTimes(4);
});

it("keeps unreadable invoice files intact and permits a subsequent read", async () => {
  const repo = await import("@/lib/invoice/invoiceRepository");
  vi.mocked(fs.readFile).mockResolvedValueOnce("[broken");
  await expect(repo.getAllInvoices()).rejects.toThrow();
  expect(fs.writeFile).not.toHaveBeenCalled();
  await expect(repo.getAllInvoices()).resolves.toEqual([]);
});

it("starts an empty invoice store without seeding example customers", async () => {
  const repo = await import("@/lib/invoice/invoiceRepository");
  vi.mocked(fs.readFile).mockRejectedValueOnce(Object.assign(new Error("missing"), { code: "ENOENT" }));
  await expect(repo.getAllInvoices()).resolves.toEqual([]);
  expect(fs.writeFile).not.toHaveBeenCalled();
});
