import { generateInvoiceAccessToken } from "@/lib/invoice/security";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const invoice = {
  id: "inv_1",
  shopifyOrderNumber: "#1042",
  invoiceNumber: "INV-1042",
  securityToken: "secret-token-abc",
  customer: { name: "Asha Rao", email: "asha@example.com" },
  orderDate: "2026-12-01T10:00:00Z",
  lineItems: [],
  pricing: { subtotal: 0, discountTotal: 0, shippingTotal: 0, taxTotal: 0, grandTotal: 0, amountPaid: 0, isInterState: false },
  shippingAddress: { name: "Asha Rao", addressLine: "12 MG Road", city: "Chennai", state: "Tamil Nadu", pincode: "600001", phone: "9876543210" },
};

vi.mock("@/lib/invoice/invoiceRepository", () => ({
  getInvoiceByShopifyOrderId: vi.fn(async () => invoice),
  getInvoiceByOrderNumber: vi.fn(async () => invoice),
  getAllInvoices: vi.fn(async () => [{ ...invoice, id: "someone_else", shopifyOrderNumber: "#9999", customer: { name: "Other Person", email: "x@example.com" } }]),
}));
vi.mock("@/components/receipt/OrderReceiptPrinter", () => ({ OrderReceiptPrinter: () => null }));

import OrderConfirmationPage from "@/app/order-confirmation/page";
import { getAllInvoices } from "@/lib/invoice/invoiceRepository";

const render = async (params: Record<string, string>) => {
  const el = await OrderConfirmationPage({ searchParams: Promise.resolve(params) });
  return renderToStaticMarkup(el as React.ReactElement);
};

afterEach(() => vi.unstubAllEnvs());
beforeEach(() => {
  vi.stubEnv("INVOICE_SECURITY_SECRET","fixture".repeat(8));
  invoice.securityToken = generateInvoiceAccessToken(invoice.id,"1",1).token;
  vi.mocked(getAllInvoices).mockClear();
});

describe("order confirmation page: only the emailed link shows an order", () => {
  it("shows an order when the correct secret token is present", async () => {
    const html = await render({ order_id: "gid://shopify/Order/1", token: invoice.securityToken });
    expect(html).toContain("#1042");
    expect(html).not.toContain("No Order Information Found");
  });

  it("refuses an order without a token, even when the order ID is right", async () => {
    const html = await render({ order_id: "gid://shopify/Order/1" });
    expect(html).toContain("No Order Information Found");
    expect(html).not.toContain("asha@example.com");
  });

  it("refuses a wrong token", async () => {
    const html = await render({ order_id: "gid://shopify/Order/1", token: "guess" });
    expect(html).toContain("No Order Information Found");
  });

  it("never falls back to another customer's order when nothing matches", async () => {
    const html = await render({});
    expect(html).toContain("No Order Information Found");
    expect(html).not.toContain("Other Person");
    expect(getAllInvoices).not.toHaveBeenCalled();
  });
});
