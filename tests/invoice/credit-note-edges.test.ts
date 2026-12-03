import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/invoice/invoiceRepository", () => ({
  getInvoiceByShopifyOrderId: vi.fn(),
  saveNewInvoice: vi.fn(),
  getNextInvoiceNumber: vi.fn(),
  attachCreditNoteToInvoice: vi.fn(async (_id: string, note: unknown) => ({ id: "inv_1", note })),
  getNextCreditNoteNumber: vi.fn(async () => "CN-0001"),
  getInvoiceById: vi.fn(),
}));

import { issueCreditNoteForRefund } from "@/lib/invoice/invoiceService";
import { getInvoiceById, attachCreditNoteToInvoice } from "@/lib/invoice/invoiceRepository";

const invoice = (creditNotes: unknown[] = [], grandTotal = 1000) => ({ id: "inv_1", pricing: { grandTotal }, creditNotes });

beforeEach(() => {
  vi.mocked(attachCreditNoteToInvoice).mockClear();
  vi.mocked(getInvoiceById).mockResolvedValue(invoice() as never);
});

describe("credit note edge cases", () => {
  it("refunding exactly the remaining balance is allowed", async () => {
    vi.mocked(getInvoiceById).mockResolvedValue(invoice([{ refundAmount: 600, shopifyRefundId: "r1" }]) as never);
    await issueCreditNoteForRefund("inv_1", 400, "rest", "r2");
    expect(attachCreditNoteToInvoice).toHaveBeenCalledTimes(1);
  });

  it("one paisa over the remaining balance is refused", async () => {
    vi.mocked(getInvoiceById).mockResolvedValue(invoice([{ refundAmount: 600, shopifyRefundId: "r1" }]) as never);
    await expect(issueCreditNoteForRefund("inv_1", 400.01, "over", "r2")).rejects.toThrow(/exceeds/);
  });

  it("tolerates half-a-paisa rounding at the boundary", async () => {
    vi.mocked(getInvoiceById).mockResolvedValue(invoice([{ refundAmount: 600, shopifyRefundId: "r1" }]) as never);
    await issueCreditNoteForRefund("inv_1", 400.004, "rounding", "r2");
    expect(attachCreditNoteToInvoice).toHaveBeenCalledTimes(1);
  });

  it("a refund with no Shopify refund ID cannot be matched as a duplicate, so it is still recorded", async () => {
    vi.mocked(getInvoiceById).mockResolvedValue(invoice([{ refundAmount: 100, shopifyRefundId: undefined }]) as never);
    await issueCreditNoteForRefund("inv_1", 100, "manual", undefined);
    expect(attachCreditNoteToInvoice).toHaveBeenCalledTimes(1);
  });

  it("a duplicate is recognised even when it is the only credit note on the invoice", async () => {
    const dup = { creditNoteNumber: "CN-0009", refundAmount: 100, shopifyRefundId: "r9" };
    vi.mocked(getInvoiceById).mockResolvedValue(invoice([dup]) as never);
    const r = await issueCreditNoteForRefund("inv_1", 100, "again", "r9");
    expect(r).toBe(dup);
    expect(attachCreditNoteToInvoice).not.toHaveBeenCalled();
  });

  it("refuses NaN and infinite refund amounts", async () => {
    await expect(issueCreditNoteForRefund("inv_1", NaN, "x", "r")).rejects.toThrow(/positive/);
    await expect(issueCreditNoteForRefund("inv_1", Infinity, "x", "r")).rejects.toThrow();
  });

  it("the tax adjustment is rounded to paise", async () => {
    const note = await issueCreditNoteForRefund("inv_1", 100, "round", "r");
    expect(Number.isInteger(Math.round((note?.taxAdjustment ?? 0) * 100))).toBe(true);
    expect(note?.taxAdjustment).toBe(15.25);
  });
});
