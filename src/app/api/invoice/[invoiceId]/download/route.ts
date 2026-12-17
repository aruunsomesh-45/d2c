import { NextRequest, NextResponse } from "next/server";
import { getInvoiceById } from "@/lib/invoice/invoiceRepository";
import { verifyInvoiceAccessToken } from "@/lib/invoice/security";
import { formatINR } from "@/lib/invoice/taxCalculator";

/** Escapes text before it is placed in HTML, so names or addresses cannot inject markup or scripts. */
const esc = (value: unknown): string =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c] as string));

/** Keeps only letters, digits, dashes and underscores, for use in a download filename. */
const safeFilePart = (value: unknown): string => String(value ?? "").replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 60);

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ invoiceId: string }> }
) {
  const { invoiceId } = await params;
  const token = req.nextUrl.searchParams.get("token");

  const auth = verifyInvoiceAccessToken(token, invoiceId);
  if (!auth.isValid) {
    return new NextResponse("Unauthorized: Invalid or missing invoice access token.", {
      status: 403,
      headers: { "Content-Type": "text/plain" },
    });
  }

  const invoice = await getInvoiceById(invoiceId);
  if (!invoice) {
    return new NextResponse("Invoice not found", {
      status: 404,
      headers: { "Content-Type": "text/plain" },
    });
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Tax Invoice ${esc(invoice.invoiceNumber)} — JuztMirrors</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 15mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "General Sans", sans-serif;
      color: #111;
      margin: 0;
      padding: 0;
      background: #fff;
      font-size: 12px;
      line-height: 1.5;
    }
    .invoice-card { max-width: 800px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 16px; margin-bottom: 20px; }
    .brand-title { font-size: 26px; font-weight: 900; letter-spacing: -0.5px; text-transform: uppercase; margin: 0; }
    .brand-sub { font-size: 11px; color: #555; text-transform: uppercase; letter-spacing: 1px; }
    .doc-meta { text-align: right; }
    .doc-heading { font-size: 18px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin: 0; }
    .status-badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; text-transform: uppercase; background: #E6F7F0; color: #00A86B; border: 1px solid #00A86B; margin-top: 4px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
    .info-block h4 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: #666; margin: 0 0 6px 0; border-bottom: 1px solid #eee; padding-bottom: 4px; }
    .info-block p { margin: 2px 0; color: #222; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th { text-align: left; padding: 8px 6px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: #555; border-bottom: 1.5px solid #111; background: #fcfcfc; }
    td { padding: 8px 6px; border-bottom: 1px solid #eee; font-size: 11px; vertical-align: top; }
    .text-right { text-align: right; }
    .summary-grid { display: flex; justify-content: flex-end; margin-bottom: 24px; }
    .summary-box { width: 280px; }
    .summary-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 11px; }
    .grand-total { font-size: 14px; font-weight: 800; border-top: 1.5px solid #111; border-bottom: 1.5px solid #111; padding: 6px 0; margin-top: 4px; }
    .footer { border-top: 1px solid #eee; padding-top: 16px; margin-top: 30px; font-size: 10px; color: #666; text-align: center; }
  </style>
</head>
<body>
  <div class="invoice-card">
    <div class="header">
      <div>
        <h1 class="brand-title">JUZTMIRRORS</h1>
        <div class="brand-sub">Laser-Profiled Optical Acrylic Studio</div>
        <p style="margin: 6px 0 0 0; font-size: 11px; color: #444;">
          ${esc(invoice.seller.addressLine1)}, ${esc(invoice.seller.city)}, ${esc(invoice.seller.state)} — ${esc(invoice.seller.pincode)}<br>
          GSTIN: <strong>${esc(invoice.seller.gstin)}</strong> | State Code: ${esc(invoice.seller.stateCode)}<br>
          Support: ${esc(invoice.seller.email)} | ${esc(invoice.seller.phone)}
        </p>
      </div>
      <div class="doc-meta">
        <h2 class="doc-heading">TAX INVOICE</h2>
        <div style="font-size: 12px; margin-top: 4px;">Invoice No: <strong>${esc(invoice.invoiceNumber)}</strong></div>
        <div style="font-size: 11px; color: #555;">Date: ${new Date(invoice.issueDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}</div>
        <div style="font-size: 11px; color: #555;">Shopify Order: ${esc(invoice.shopifyOrderNumber)}</div>
        <span class="status-badge">${esc(invoice.financialStatus)}</span>
      </div>
    </div>

    <div class="grid-2">
      <div class="info-block">
        <h4>Billed & Shipped To</h4>
        <p><strong>${esc(invoice.customer.name)}</strong></p>
        <p>${esc(invoice.shippingAddress.addressLine1)}${invoice.shippingAddress.addressLine2 ? ", " + esc(invoice.shippingAddress.addressLine2) : ""}</p>
        <p>${esc(invoice.shippingAddress.city)}, ${esc(invoice.shippingAddress.state)} — ${esc(invoice.shippingAddress.pincode)}</p>
        <p>State Code: ${esc(invoice.shippingAddress.stateCode)} | Phone: ${esc(invoice.customer.phone || "—")}</p>
        <p>Email: ${esc(invoice.customer.email)}</p>
        ${invoice.customer.gstin ? `<p>Customer GSTIN: <strong>${esc(invoice.customer.gstin)}</strong></p>` : ""}
      </div>
      <div class="info-block">
        <h4>Order & Payment Reference</h4>
        <p>Payment Gateway: <strong>${esc(invoice.payment.gateway)}</strong></p>
        <p>Method: ${esc(invoice.payment.method)}</p>
        ${invoice.payment.transactionReference ? `<p>Gateway Ref: <code>${esc(invoice.payment.transactionReference)}</code></p>` : ""}
        <p>Place of Supply: <strong>${esc(invoice.shippingAddress.state)} (${esc(invoice.shippingAddress.stateCode)})</strong></p>
        <p>Reverse Charge: <strong>No</strong></p>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width: 40%;">Item Description</th>
          <th>HSN</th>
          <th class="text-right">Qty</th>
          <th class="text-right">Unit Price</th>
          <th class="text-right">Taxable</th>
          <th class="text-right">GST (${invoice.pricing.isInterState ? "IGST 18%" : "CGST 9% + SGST 9%"})</th>
          <th class="text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        ${invoice.lineItems
          .map(
            (item) => `
          <tr>
            <td>
              <strong>${esc(item.title)}</strong>
              ${item.variantTitle ? `<br><span style="color:#666; font-size:10px;">${esc(item.variantTitle)}</span>` : ""}
              <br><span style="color:#888; font-size:10px;">SKU: ${esc(item.sku)}</span>
            </td>
            <td>${esc(item.hsn)}</td>
            <td class="text-right">${esc(item.quantity)}</td>
            <td class="text-right">${formatINR(item.unitPrice)}</td>
            <td class="text-right">${formatINR(item.taxableAmount)}</td>
            <td class="text-right">${formatINR((item.cgst || 0) + (item.sgst || 0) + (item.igst || 0))}</td>
            <td class="text-right"><strong>${formatINR(item.total)}</strong></td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>

    <div class="summary-grid">
      <div class="summary-box">
        <div class="summary-row">
          <span>Subtotal</span>
          <span>${formatINR(invoice.pricing.subtotal)}</span>
        </div>
        ${
          invoice.pricing.discountTotal > 0
            ? `<div class="summary-row" style="color:#00A86B;">
                <span>Discount</span>
                <span>-${formatINR(invoice.pricing.discountTotal)}</span>
              </div>`
            : ""
        }
        <div class="summary-row">
          <span>Shipping Charges</span>
          <span>${invoice.pricing.shippingTotal === 0 ? "FREE" : formatINR(invoice.pricing.shippingTotal)}</span>
        </div>
        <div class="summary-row">
          <span>Taxable Amount</span>
          <span>${formatINR(invoice.pricing.taxableTotal)}</span>
        </div>
        ${
          invoice.pricing.isInterState
            ? `<div class="summary-row">
                <span>IGST (18%)</span>
                <span>${formatINR(invoice.pricing.igstTotal || 0)}</span>
              </div>`
            : `<div class="summary-row">
                <span>CGST (9%)</span>
                <span>${formatINR(invoice.pricing.cgstTotal || 0)}</span>
              </div>
              <div class="summary-row">
                <span>SGST (9%)</span>
                <span>${formatINR(invoice.pricing.sgstTotal || 0)}</span>
              </div>`
        }
        <div class="summary-row grand-total">
          <span>Grand Total</span>
          <span>${formatINR(invoice.pricing.grandTotal)}</span>
        </div>
        <div class="summary-row" style="color:#00A86B; font-weight:700;">
          <span>Amount Paid</span>
          <span>${formatINR(invoice.pricing.amountPaid)}</span>
        </div>
        ${
          invoice.pricing.outstandingAmount > 0
            ? `<div class="summary-row" style="color:#c00; font-weight:700;">
                <span>Outstanding</span>
                <span>${formatINR(invoice.pricing.outstandingAmount)}</span>
              </div>`
            : ""
        }
      </div>
    </div>

    ${
      invoice.creditNotes && invoice.creditNotes.length > 0
        ? `<div style="margin-bottom: 20px; padding: 12px; background: #fff8f5; border: 1px solid #fed7aa; border-radius: 6px; font-size: 11px;">
            <strong style="color: #c2410c;">Credit Notes / Adjustments Issued:</strong>
            ${invoice.creditNotes
              .map(
                (cn) => `
              <div style="margin-top: 4px;">
                ${esc(cn.creditNoteNumber)} (${new Date(cn.issuedAt).toLocaleDateString("en-IN")}) — <strong>${formatINR(cn.refundAmount)}</strong> (Tax Adj: ${formatINR(cn.taxAdjustment)}) — <em>${esc(cn.reason)}</em>
              </div>`
              )
              .join("")}
          </div>`
        : ""
    }

    <div class="footer">
      <p style="margin: 0 0 4px 0;">
        Thank you for choosing JuztMirrors. Every piece is precision laser-crafted in our Chennai studio.
      </p>
      <p style="margin: 0;">
        <strong>100% Free Transit Guarantee:</strong> In the rare event of transit damage, report within 48 hours to <code>juztmirrors@gmail.com</code> with photos.<br>
        This is a computer-generated tax invoice. Jurisdiction: ${esc(invoice.seller.city)}, ${esc(invoice.seller.state)}, India.
      </p>
    </div>
  </div>

  <script>
    window.addEventListener("DOMContentLoaded", function() {
      // Auto-trigger print dialog if requested
      if (window.location.search.includes("autoprint=true")) {
        window.print();
      }
    });
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `inline; filename="Tax-Invoice-${safeFilePart(invoice.invoiceNumber)}.html"`,
    },
  });
}
