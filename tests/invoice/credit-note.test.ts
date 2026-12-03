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

const invoice = (creditNotes: unknown[] = []) => ({ id: "inv_1", pricing: { grandTotal: 1000 }, creditNotes });

beforeEach(() => {
  vi.mocked(attachCreditNoteToInvoice).mockClear();
  vi.mocked(getInvoiceById).mockResolvedValue(invoice() as never);
});

describe("credit notes for refunds", () => {
  it("issues one credit note for a refund", async () => {
    const note = await issueCreditNoteForRefund("inv_1", 200, "returned", "refund_1");
    expect(note).toMatchObject({ creditNoteNumber: "CN-0001", refundAmount: 200, shopifyRefundId: "refund_1" });
    expect(attachCreditNoteToInvoice).toHaveBeenCalledTimes(1);
  });

  it("does not issue a second credit note for the same Shopify refund (repeated webhook)", async () => {
    const first = { creditNoteNumber: "CN-0001", refundAmount: 200, shopifyRefundId: "refund_1" };
    vi.mocked(getInvoiceById).mockResolvedValue(invoice([first]) as never);
    const again = await issueCreditNoteForRefund("inv_1", 200, "returned", "refund_1");
    expect(again).toEqual(first);
    expect(attachCreditNoteToInvoice).not.toHaveBeenCalled();
  });

  it("allows a separate refund on the same order (partial refunds)", async () => {
    const first = { creditNoteNumber: "CN-0001", refundAmount: 200, shopifyRefundId: "refund_1" };
    vi.mocked(getInvoiceById).mockResolvedValue(invoice([first]) as never);
    await issueCreditNoteForRefund("inv_1", 300, "second item", "refund_2");
    expect(attachCreditNoteToInvoice).toHaveBeenCalledTimes(1);
  });

  it("refuses credit notes that add up to more than the invoice total", async () => {
    const first = { creditNoteNumber: "CN-0001", refundAmount: 900, shopifyRefundId: "refund_1" };
    vi.mocked(getInvoiceById).mockResolvedValue(invoice([first]) as never);
    await expect(issueCreditNoteForRefund("inv_1", 200, "too much", "refund_2")).rejects.toThrow(/exceeds/);
    expect(attachCreditNoteToInvoice).not.toHaveBeenCalled();
  });

  it("refuses a zero or negative refund", async () => {
    await expect(issueCreditNoteForRefund("inv_1", 0, "x", "r")).rejects.toThrow(/positive/);
    await expect(issueCreditNoteForRefund("inv_1", -5, "x", "r")).rejects.toThrow(/positive/);
  });

  it("returns null when the invoice does not exist", async () => {
    vi.mocked(getInvoiceById).mockResolvedValue(null);
    expect(await issueCreditNoteForRefund("missing", 100, "x", "r")).toBeNull();
  });

  it("calculates the tax adjustment at the 18% rate (flat, not per line: flagged for tax review)", async () => {
    const note = await issueCreditNoteForRefund("inv_1", 118, "returned", "refund_9");
    expect(note?.taxAdjustment).toBe(18);
  });
});
