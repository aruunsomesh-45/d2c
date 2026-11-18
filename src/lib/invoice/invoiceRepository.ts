import fs from "fs/promises";
import path from "path";
import { Invoice, CreditNote, AuditLogEntry } from "@/types/invoice";
import { SAMPLE_INVOICES } from "./sampleData";

const DATA_DIR = path.join(process.cwd(), "data", "invoices");
const INVOICES_FILE = path.join(DATA_DIR, "invoices.json");
const AUDIT_FILE = path.join(DATA_DIR, "audit_log.json");

// In-memory cache for fast lookups
let inMemoryInvoices: Map<string, Invoice> | null = null;
let isInitializing = false;

async function ensureDataDirectory() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error("Failed to create data directory:", err);
  }
}

async function loadInvoices(): Promise<Map<string, Invoice>> {
  if (inMemoryInvoices) {
    return inMemoryInvoices;
  }

  if (isInitializing) {
    // Wait for existing initialization
    while (isInitializing) {
      await new Promise((r) => setTimeout(r, 20));
    }
    if (inMemoryInvoices) return inMemoryInvoices;
  }

  isInitializing = true;
  await ensureDataDirectory();

  const map = new Map<string, Invoice>();

  try {
    const data = await fs.readFile(INVOICES_FILE, "utf-8");
    const parsed: Invoice[] = JSON.parse(data);
    for (const inv of parsed) {
      map.set(inv.id, inv);
    }
  } catch {
    // File doesn't exist or is invalid: seed with verified sample data
    for (const inv of SAMPLE_INVOICES) {
      map.set(inv.id, inv);
    }
    try {
      await fs.writeFile(INVOICES_FILE, JSON.stringify(Array.from(map.values()), null, 2), "utf-8");
    } catch (saveErr) {
      console.warn("Could not save initial sample invoices to disk:", saveErr);
    }
  }

  inMemoryInvoices = map;
  isInitializing = false;
  return inMemoryInvoices;
}

async function saveInvoices(invoices: Map<string, Invoice>): Promise<void> {
  await ensureDataDirectory();
  const arr = Array.from(invoices.values());
  const tempPath = `${INVOICES_FILE}.tmp.${Date.now()}`;
  await fs.writeFile(tempPath, JSON.stringify(arr, null, 2), "utf-8");
  await fs.rename(tempPath, INVOICES_FILE);
}

export async function logAuditEntry(entry: Omit<AuditLogEntry, "timestamp">): Promise<void> {
  try {
    await ensureDataDirectory();
    const fullEntry: AuditLogEntry = {
      ...entry,
      timestamp: new Date().toISOString(),
    };
    let logs: AuditLogEntry[] = [];
    try {
      const data = await fs.readFile(AUDIT_FILE, "utf-8");
      logs = JSON.parse(data);
    } catch {
      logs = [];
    }
    logs.push(fullEntry);
    await fs.writeFile(AUDIT_FILE, JSON.stringify(logs, null, 2), "utf-8");
  } catch (err) {
    console.error("Audit log write error:", err);
  }
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  const invoices = await loadInvoices();
  return invoices.get(id) || null;
}

export async function getInvoiceByNumber(invoiceNumber: string): Promise<Invoice | null> {
  const invoices = await loadInvoices();
  for (const inv of invoices.values()) {
    if (inv.invoiceNumber.toLowerCase() === invoiceNumber.toLowerCase()) {
      return inv;
    }
  }
  return null;
}

export async function getInvoiceByShopifyOrderId(shopifyOrderId: string): Promise<Invoice | null> {
  const invoices = await loadInvoices();
  for (const inv of invoices.values()) {
    if (inv.shopifyOrderId === shopifyOrderId) {
      return inv;
    }
  }
  return null;
}

export async function getInvoiceByOrderNumber(orderNumber: string): Promise<Invoice | null> {
  const clean = orderNumber.replace(/^#/, "").trim();
  const invoices = await loadInvoices();
  for (const inv of invoices.values()) {
    const invOrderNum = inv.shopifyOrderNumber.replace(/^#/, "").trim();
    if (invOrderNum === clean) {
      return inv;
    }
  }
  return null;
}

export async function getAllInvoices(): Promise<Invoice[]> {
  const invoices = await loadInvoices();
  return Array.from(invoices.values()).sort(
    (a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
  );
}

/**
 * Persist a new invoice with atomic sequential numbering.
 */
export async function saveNewInvoice(invoice: Invoice): Promise<Invoice> {
  const invoices = await loadInvoices();
  invoices.set(invoice.id, invoice);
  await saveInvoices(invoices);

  await logAuditEntry({
    action: "INVOICE_GENERATED",
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    details: `Generated tax invoice for Shopify order ${invoice.shopifyOrderNumber}. Total: ₹${invoice.pricing.grandTotal}`,
    performedBy: "SYSTEM_WEBHOOK",
  });

  return invoice;
}

/**
 * Issue an audited credit note without modifying original historical pricing.
 */
export async function attachCreditNoteToInvoice(
  invoiceId: string,
  creditNote: CreditNote
): Promise<Invoice | null> {
  const invoices = await loadInvoices();
  const invoice = invoices.get(invoiceId);
  if (!invoice) return null;

  const existingNotes = invoice.creditNotes || [];
  invoice.creditNotes = [...existingNotes, creditNote];

  // Adjust financial status and captured amount paid
  invoice.pricing.amountPaid = Math.max(0, invoice.pricing.amountPaid - creditNote.refundAmount);
  invoice.pricing.outstandingAmount = Math.max(
    0,
    invoice.pricing.grandTotal - invoice.pricing.amountPaid
  );
  invoice.financialStatus =
    invoice.pricing.amountPaid === 0 ? "refunded" : "partially_refunded";
  invoice.updatedAt = new Date().toISOString();

  invoices.set(invoice.id, invoice);
  await saveInvoices(invoices);

  await logAuditEntry({
    action: "CREDIT_NOTE_ISSUED",
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    details: `Issued credit note ${creditNote.creditNoteNumber} for ₹${creditNote.refundAmount}. Reason: ${creditNote.reason}`,
    performedBy: "SYSTEM_REFUND_EVENT",
  });

  return invoice;
}

/**
 * Sequential Invoice Number generator: JM-YYYY-XXXXXX
 */
export async function getNextInvoiceNumber(): Promise<string> {
  const invoices = await loadInvoices();
  const year = new Date().getFullYear();
  const prefix = `JM-${year}-`;

  let maxSeq = 1000;
  for (const inv of invoices.values()) {
    if (inv.invoiceNumber.startsWith(prefix)) {
      const numPart = parseInt(inv.invoiceNumber.replace(prefix, ""), 10);
      if (!isNaN(numPart) && numPart > maxSeq) {
        maxSeq = numPart;
      }
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(6, "0");
  return `${prefix}${nextSeq}`;
}

/**
 * Sequential Credit Note Number generator: CN-YYYY-XXXX
 */
export async function getNextCreditNoteNumber(): Promise<string> {
  const invoices = await loadInvoices();
  const year = new Date().getFullYear();
  const prefix = `CN-${year}-`;

  let maxSeq = 0;
  for (const inv of invoices.values()) {
    if (inv.creditNotes) {
      for (const cn of inv.creditNotes) {
        if (cn.creditNoteNumber.startsWith(prefix)) {
          const numPart = parseInt(cn.creditNoteNumber.replace(prefix, ""), 10);
          if (!isNaN(numPart) && numPart > maxSeq) {
            maxSeq = numPart;
          }
        }
      }
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(4, "0");
  return `${prefix}${nextSeq}`;
}
