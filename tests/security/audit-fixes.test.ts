import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/invoice/security", () => ({ verifyInvoiceAccessToken: vi.fn(() => ({ isValid: true })) }));
vi.mock("@/lib/invoice/invoiceRepository", () => ({ getInvoiceById: vi.fn() }));

import { getInvoiceById } from "@/lib/invoice/invoiceRepository";
import { verifyInvoiceAccessToken } from "@/lib/invoice/security";
import { GET as downloadInvoice } from "@/app/api/invoice/[invoiceId]/download/route";
import nextConfig from "../../next.config";

const address = {
  name: "Asha Rao",
  addressLine1: "12 MG Road",
  addressLine2: "",
  city: "Chennai",
  state: "Tamil Nadu",
  stateCode: "33",
  pincode: "600001",
  phone: "9876543210",
};

const invoice = (overrides: Record<string, unknown> = {}) => ({
  id: "inv_1",
  invoiceNumber: "INV-1042",
  issueDate: "2026-12-01T10:00:00Z",
  shopifyOrderNumber: "#1042",
  financialStatus: "paid",
  seller: { addressLine1: "Studio", city: "Bengaluru", state: "Karnataka", pincode: "560001", gstin: "29ABCDE1234F1Z5", stateCode: "29", email: "hi@example.com", phone: "0000000000" },
  customer: { name: "Asha Rao", email: "asha@example.com", phone: "9876543210", gstin: "" },
  shippingAddress: address,
  payment: { gateway: "razorpay", method: "upi", transactionReference: "pay_1" },
  lineItems: [],
  pricing: { subtotal: 0, discountTotal: 0, shippingTotal: 0, taxableTotal: 0, grandTotal: 0, amountPaid: 0, outstandingAmount: 0, igstTotal: 0, cgstTotal: 0, sgstTotal: 0, isInterState: false },
  creditNotes: [],
  ...overrides,
});

const download = (id = "inv_1") =>
  downloadInvoice(new NextRequest(`http://localhost/api/invoice/${id}/download?token=t`), {
    params: Promise.resolve({ invoiceId: id }),
  });

beforeEach(() => {
  vi.mocked(getInvoiceById).mockClear();
  vi.mocked(verifyInvoiceAccessToken).mockReturnValue({ isValid: true } as never);
});

describe("invoice download: order text is escaped", () => {
  it("neutralises script tags in the customer name", async () => {
    vi.mocked(getInvoiceById).mockResolvedValue(
      invoice({ customer: { name: "<script>alert(1)</script>", email: "a@b.com", phone: "", gstin: "" } }) as never
    );
    const html = await (await download()).text();
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("escapes quotes and HTML in the shipping address and payment reference", async () => {
    vi.mocked(getInvoiceById).mockResolvedValue(
      invoice({
        shippingAddress: { ...address, addressLine1: `"><img src=x onerror=alert(1)>` },
        payment: { gateway: "razorpay", method: "upi", transactionReference: `<b>pay_1</b>` },
      }) as never
    );
    const html = await (await download()).text();
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<b>pay_1</b>");
    expect(html).toContain("&lt;b&gt;pay_1&lt;/b&gt;");
  });

  it("keeps ordinary names readable", async () => {
    vi.mocked(getInvoiceById).mockResolvedValue(invoice() as never);
    const html = await (await download()).text();
    expect(html).toContain("Asha Rao");
    expect(html).toContain("INV-1042");
  });

  it("makes the download filename safe", async () => {
    vi.mocked(getInvoiceById).mockResolvedValue(invoice({ invoiceNumber: `INV"; evil=1` }) as never);
    const res = await download();
    const disposition = res.headers.get("Content-Disposition") ?? "";
    expect(disposition).not.toContain('"; evil');
    expect(disposition).toMatch(/filename="Tax-Invoice-INV---evil-1\.html"/);
  });

  it("still refuses without a valid token", async () => {
    vi.mocked(verifyInvoiceAccessToken).mockReturnValue({ isValid: false } as never);
    expect((await download()).status).toBe(403);
    expect(getInvoiceById).not.toHaveBeenCalled();
  });
});

describe("security headers", () => {
  it("sends the baseline browser protections on every path", async () => {
    const rules = await (nextConfig as { headers: () => Promise<{ source: string; headers: { key: string; value: string }[] }[]> }).headers();
    const all = rules.find((r) => r.source === "/:path*");
    expect(all).toBeDefined();
    const get = (key: string) => all!.headers.find((h) => h.key === key)?.value;
    expect(get("X-Content-Type-Options")).toBe("nosniff");
    expect(get("X-Frame-Options")).toBe("SAMEORIGIN");
    expect(get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(get("Permissions-Policy")).toContain("camera=()");
  });
});
