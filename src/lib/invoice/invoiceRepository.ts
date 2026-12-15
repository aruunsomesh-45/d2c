import { shopifyStorage, readInvoice, invoiceForNumber, saveInvoice } from "./shopifyStorage";
import { databaseEnabled, allocateNumber, persistInvoice, persistAudit, queryInvoices } from "./database";
import fs from "fs/promises";
import path from "path";
import { Invoice, CreditNote, AuditLogEntry } from "@/types/invoice";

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
  } catch (error) {
    // Only a missing file represents a new store. Preserve unreadable records for recovery.
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  } finally {
    isInitializing = false;
  }

  inMemoryInvoices = map;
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
  if (shopifyStorage()) return; // Shopify retains the invoice and its credit notes together.
  if (databaseEnabled()) return persistAudit({ ...entry, timestamp: new Date().toISOString() });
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
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    logs.push(fullEntry);
    await fs.writeFile(AUDIT_FILE, JSON.stringify(logs, null, 2), "utf-8");
  } catch (err) {
    console.error("Audit log write error:", err);
  }
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  if (shopifyStorage()) return /^inv_jm_\d+$/.test(id) ? readInvoice(id.slice(7)) : null;
  if (databaseEnabled()) return (await queryInvoices("id", id))[0] ?? null;
  const invoices = await loadInvoices();
  return invoices.get(id) || null;
}

export async function getInvoiceByNumber(invoiceNumber: string): Promise<Invoice | null> {
  if (shopifyStorage()) return /^JM-\d+$/.test(invoiceNumber) ? invoiceForNumber(invoiceNumber.slice(3)) : null;
  if (databaseEnabled()) return (await queryInvoices("number", invoiceNumber.toUpperCase()))[0] ?? null;
  const invoices = await loadInvoices();
  for (const inv of invoices.values()) {
    if (inv.invoiceNumber.toLowerCase() === invoiceNumber.toLowerCase()) {
      return inv;
    }
  }
  return null;
}

export async function getInvoiceByShopifyOrderId(shopifyOrderId: string): Promise<Invoice | null> {
  if (shopifyStorage()) return readInvoice(shopifyOrderId.replace(/^gid:\/\/shopify\/Order\//, ""));
  if (databaseEnabled()) return (await queryInvoices("order_id", shopifyOrderId))[0] ?? null;
  const invoices = await loadInvoices();
  for (const inv of invoices.values()) {
    if (inv.shopifyOrderId === shopifyOrderId) {
      return inv;
    }
  }
  return null;
}

export async function getInvoiceByOrderNumber(orderNumber: string): Promise<Invoice | null> {
  if (shopifyStorage()) return invoiceForNumber(orderNumber);
  if (databaseEnabled()) return (await queryInvoices("order_number", orderNumber.replace(/^#/, "").trim()))[0] ?? null;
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
  if (shopifyStorage()) throw new Error("Use an individual Shopify order lookup");
  if (databaseEnabled()) return queryInvoices();
  const invoices = await loadInvoices();
  return Array.from(invoices.values()).sort(
    (a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
  );
}

/**
 * Persist a new invoice with atomic sequential numbering.
 */
export async function saveNewInvoice(invoice: Invoice): Promise<Invoice> {
  if (shopifyStorage()) await saveInvoice(invoice);
  else if (databaseEnabled()) await persistInvoice(invoice);
  else {
    const invoices = await loadInvoices();
    await saveInvoices(new Map(invoices).set(invoice.id, invoice));
    invoices.set(invoice.id, invoice);
  }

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
  const current = await getInvoiceById(invoiceId);
  const invoice = shopifyStorage() ? current : structuredClone(current);
  if (!invoice) return null;

  const existingNotes = invoice.creditNotes || [];
  if (creditNote.shopifyRefundId && existingNotes.some(n => n.shopifyRefundId === creditNote.shopifyRefundId)) return invoice;
  if (shopifyStorage() && creditNote.refundAmount > invoice.pricing.amountPaid) throw new Error("Refund exceeds remaining balance");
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

  if (shopifyStorage()) await saveInvoice(invoice);
  else if (databaseEnabled()) await persistInvoice(invoice);
  else {
    const invoices = await loadInvoices();
    await saveInvoices(new Map(invoices).set(invoice.id, invoice));
    invoices.set(invoice.id, invoice);
  }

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
  const year = new Date().getFullYear();
  const prefix = `JM-${year}-`;

  if (databaseEnabled()) return allocateNumber(prefix, 1001, 6);
  const invoices = await loadInvoices();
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
  const year = new Date().getFullYear();
  const prefix = `CN-${year}-`;

  if (databaseEnabled()) return allocateNumber(prefix, 1, 4);
  const invoices = await loadInvoices();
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
