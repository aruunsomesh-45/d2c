import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ShieldAlert, CheckCircle2, AlertCircle, HelpCircle } from "lucide-react";
import { getInvoiceById, getAllInvoices } from "@/lib/invoice/invoiceRepository";
import { verifyInvoiceAccessToken } from "@/lib/invoice/security";
import { formatINR } from "@/lib/invoice/taxCalculator";
import { InvoiceActions } from "@/components/invoice/InvoiceActions";

interface InvoicePageProps {
  params: Promise<{ invoiceId: string }>;
  searchParams: Promise<{ token?: string; demo?: string }>;
}

export async function generateMetadata({ params }: InvoicePageProps): Promise<Metadata> {
  const { invoiceId } = await params;
  const invoice = await getInvoiceById(invoiceId);

  return {
    title: invoice
      ? `Tax Invoice ${invoice.invoiceNumber} — JuztMirrors`
      : "Tax Invoice — JuztMirrors",
    description: "Official GST Tax Invoice for your JuztMirrors optical acrylic mirror purchase.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function InvoiceDetailPage({ params, searchParams }: InvoicePageProps) {
  const { invoiceId } = await params;
  const { token, demo } = await searchParams;

  const invoice = await getInvoiceById(invoiceId);
  if (!invoice) {
    notFound();
  }

  // Verify expiring HMAC access token (or allow dev preview if demo=true)
  const isDemoBypass = demo === "true" && process.env.NODE_ENV !== "production";
  const auth = isDemoBypass ? { isValid: true } : verifyInvoiceAccessToken(token, invoice.id);

  // If unauthorized: render strict, secure access verification screen
  if (!auth.isValid) {
    return (
      <main className="min-h-screen bg-[#EDEBDD] text-[#1B1717] flex items-center justify-center p-4 sm:p-6 font-sans">
        <div className="max-w-md w-full bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5] p-6 sm:p-8 shadow-sm text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#810100]/10 border border-[#810100]/30 flex items-center justify-center mx-auto text-[#810100]">
            <ShieldAlert className="w-6 h-6 text-[#810100]" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-serif text-[#1B1717] tracking-tight">
              Invoice Access Verification Required
            </h1>
            <p className="text-xs text-[#5D5552] leading-relaxed">
              Tax invoices contain sensitive customer data, GSTINs, and billing addresses. To protect your privacy, access requires a valid, expiring security token.
            </p>
          </div>

          <div className="p-3.5 bg-[#EDEBDD] rounded-xl border border-[#C9C4B5] text-left text-xs space-y-1 text-[#1B1717]">
            <p className="font-semibold text-[#1B1717]">Reason: {auth.reason || "Missing access token"}</p>
            <p className="text-[#5D5552]">
              Please click the direct invoice link sent to your registered checkout email, or access it from your order confirmation screen.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Link
              href="/order-confirmation"
              className="block w-full py-2.5 px-4 bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] rounded-lg text-xs font-semibold transition-colors"
            >
              Go to Order Confirmation
            </Link>
            <Link
              href="/"
              className="block w-full py-2 text-xs text-[#5D5552] hover:text-[#810100] transition-colors"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const downloadUrl = `/api/invoice/${invoice.id}/download?token=${invoice.securityToken}`;

  return (
    <div className="min-h-screen bg-[#EDEBDD] text-[#1B1717] font-sans py-6 sm:py-12 px-3 sm:px-6 print:bg-white print:p-0">
      {/* Screen-Only Action Header */}
      <InvoiceActions invoiceNumber={invoice.invoiceNumber} downloadUrl={downloadUrl} />

      {/* The Printable A4 Invoice Document Card */}
      <main
        id="invoice-document"
        className="w-full max-w-4xl mx-auto bg-[#F5F3E9] border border-[#C9C4B5] rounded-2xl shadow-sm p-6 sm:p-12 print:bg-white print:border-none print:shadow-none print:p-0 print:max-w-none print:rounded-none"
      >
        {/* Document Header */}
        <header className="border-b-2 border-neutral-950 pb-6 mb-8 flex flex-col sm:flex-row justify-between items-start gap-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-sans font-black tracking-tight text-2xl sm:text-3xl uppercase text-neutral-950">
                JUZTMIRRORS
              </span>
              <span className="text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 border border-neutral-200">
                Studio
              </span>
            </div>
            <p className="text-xs text-neutral-500 uppercase tracking-widest mt-1">
              Laser-Profiled Optical Acrylic Studio
            </p>

            <div className="text-xs text-neutral-600 mt-3 leading-relaxed">
              <p className="font-medium text-neutral-800">{invoice.seller.registeredName}</p>
              <p>{invoice.seller.addressLine1}, {invoice.seller.addressLine2 ? `${invoice.seller.addressLine2}, ` : ""}</p>
              <p>{invoice.seller.city}, {invoice.seller.state} — {invoice.seller.pincode}, India</p>
              <p className="mt-1">
                GSTIN: <strong className="text-neutral-900 font-mono">{invoice.seller.gstin}</strong> | State Code: {invoice.seller.stateCode}
              </p>
              <p>Email: {invoice.seller.email} | WhatsApp: {invoice.seller.phone}</p>
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <h1 className="text-xl sm:text-2xl font-serif font-bold uppercase tracking-wide text-neutral-950">
              {invoice.invoiceType === "TAX_INVOICE" ? "TAX INVOICE" : "BILL OF SUPPLY"}
            </h1>
            <div className="mt-2 text-xs space-y-1">
              <p className="text-neutral-500">
                Invoice No: <strong className="font-mono text-neutral-950 text-sm">{invoice.invoiceNumber}</strong>
              </p>
              <p className="text-neutral-500">
                Issue Date: <span className="text-neutral-900 font-medium">{new Date(invoice.issueDate).toLocaleDateString("en-IN", { dateStyle: "long" })}</span>
              </p>
              <p className="text-neutral-500">
                Shopify Order: <span className="font-mono text-neutral-900 font-medium">{invoice.shopifyOrderNumber}</span>
              </p>
              <p className="text-neutral-500">
                Place of Supply: <span className="text-neutral-900 font-medium">{invoice.shippingAddress.state} ({invoice.shippingAddress.stateCode})</span>
              </p>
            </div>

            {/* Financial Status Badge */}
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-xs text-xs font-semibold uppercase tracking-wider border">
              {invoice.financialStatus === "paid" && (
                <span className="flex items-center gap-1.5 text-[#00A86B] bg-[#E6F7F0] border-[#00A86B]/30 px-2.5 py-0.5 rounded-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Payment Settled</span>
                </span>
              )}
              {invoice.financialStatus === "partially_refunded" && (
                <span className="flex items-center gap-1.5 text-amber-700 bg-amber-50 border-amber-300 px-2.5 py-0.5 rounded-xs">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Partially Refunded (Credit Note Attached)</span>
                </span>
              )}
              {invoice.financialStatus === "pending" && (
                <span className="flex items-center gap-1.5 text-neutral-700 bg-neutral-100 border-neutral-300 px-2.5 py-0.5 rounded-xs">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Payment Pending</span>
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Customer & Payment Meta Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 pb-8 mb-8 border-b border-neutral-200 text-xs">
          {/* Customer / Billed To */}
          <div className="space-y-1.5">
            <h2 className="text-[11px] uppercase tracking-wider font-semibold text-neutral-400 border-b border-neutral-100 pb-1 mb-2">
              Billed &amp; Shipped To
            </h2>
            <p className="text-sm font-semibold text-neutral-950">{invoice.customer.name}</p>
            {invoice.billingAddress.company && (
              <p className="text-neutral-700 font-medium">{invoice.billingAddress.company}</p>
            )}
            <p className="text-neutral-600 leading-relaxed">
              {invoice.shippingAddress.addressLine1}
              {invoice.shippingAddress.addressLine2 ? `, ${invoice.shippingAddress.addressLine2}` : ""}
              <br />
              {invoice.shippingAddress.city}, {invoice.shippingAddress.state} — {invoice.shippingAddress.pincode}
              <br />
              Country: {invoice.shippingAddress.country} | State Code: {invoice.shippingAddress.stateCode}
            </p>
            <div className="pt-1 text-neutral-500 space-y-0.5">
              <p>Email: <span className="text-neutral-800">{invoice.customer.email}</span></p>
              {invoice.customer.phone && (
                <p>Contact: <span className="text-neutral-800">{invoice.customer.phone}</span></p>
              )}
              {invoice.customer.gstin && (
                <p className="font-semibold text-neutral-900">
                  Customer GSTIN: <span className="font-mono">{invoice.customer.gstin}</span>
                </p>
              )}
            </div>
          </div>

          {/* Payment & Order Context */}
          <div className="space-y-1.5">
            <h2 className="text-[11px] uppercase tracking-wider font-semibold text-neutral-400 border-b border-neutral-100 pb-1 mb-2">
              Payment &amp; Gateway Details
            </h2>
            <div className="space-y-1 text-neutral-600">
              <p>
                Payment Gateway: <strong className="text-neutral-900">{invoice.payment.gateway}</strong>
              </p>
              <p>
                Instrument: <span className="text-neutral-900">{invoice.payment.method}</span>
              </p>
              {invoice.payment.transactionReference && (
                <p>
                  Razorpay Transaction Ref: <code className="bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-900 font-mono text-[11px]">{invoice.payment.transactionReference}</code>
                </p>
              )}
              <p>
                Reverse Charge Applicable: <strong className="text-neutral-900">No</strong>
              </p>
              <p>
                Tax Type: <strong className="text-neutral-900">{invoice.pricing.isInterState ? "Inter-State (IGST 18%)" : "Intra-State (CGST 9% + SGST 9%)"}</strong>
              </p>
            </div>
          </div>
        </section>

        {/* Product Line Items Table */}
        <section className="mb-8 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-neutral-950 text-[10px] uppercase tracking-wider text-neutral-500 font-semibold bg-neutral-50/70">
                <th className="py-2.5 px-3" style={{ width: "36%" }}>Item Description</th>
                <th className="py-2.5 px-2 text-center">HSN</th>
                <th className="py-2.5 px-2 text-center">Qty</th>
                <th className="py-2.5 px-2 text-right">Unit Price</th>
                <th className="py-2.5 px-2 text-right">Taxable</th>
                <th className="py-2.5 px-2 text-right">
                  {invoice.pricing.isInterState ? "IGST (18%)" : "CGST + SGST"}
                </th>
                <th className="py-2.5 px-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {invoice.lineItems.map((item) => (
                <tr key={item.id} className="align-top hover:bg-neutral-50/40 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-start gap-3">
                      {item.imageUrl && (
                        <div className="relative w-10 h-10 rounded border border-neutral-200 overflow-hidden shrink-0 print:hidden">
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-neutral-950">{item.title}</div>
                        {item.variantTitle && (
                          <div className="text-[11px] text-neutral-500">{item.variantTitle}</div>
                        )}
                        <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                          SKU: {item.sku}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center font-mono text-neutral-600">{item.hsn}</td>
                  <td className="py-3 px-2 text-center font-medium text-neutral-900">{item.quantity}</td>
                  <td className="py-3 px-2 text-right text-neutral-700">{formatINR(item.unitPrice)}</td>
                  <td className="py-3 px-2 text-right font-medium text-neutral-800">{formatINR(item.taxableAmount)}</td>
                  <td className="py-3 px-2 text-right text-neutral-600">
                    {formatINR((item.cgst || 0) + (item.sgst || 0) + (item.igst || 0))}
                  </td>
                  <td className="py-3 px-3 text-right font-semibold text-neutral-950">
                    {formatINR(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Financial Calculation Summary */}
        <section className="flex flex-col sm:flex-row justify-between items-start gap-8 pb-8 mb-8 border-b border-neutral-200">
          {/* Notes and Transit Assurance */}
          <div className="max-w-md text-xs text-neutral-500 space-y-2">
            <h3 className="text-[11px] uppercase tracking-wider font-semibold text-neutral-400">
              Artisan Notes &amp; Transit Assurance
            </h3>
            <p className="leading-relaxed">
              Every mirror is precision laser-cut from high-impact optical cast acrylic in our Chennai studio and packaged in multi-layer protective bracing. Protected under our <strong>100% Free Transit Guarantee</strong>.
            </p>
            {invoice.notes && (
              <p className="italic text-neutral-600">Note: {invoice.notes}</p>
            )}
          </div>

          {/* Totals Table */}
          <div className="w-full sm:w-80 space-y-2 text-xs">
            <div className="flex justify-between text-neutral-600">
              <span>Items Subtotal</span>
              <span>{formatINR(invoice.pricing.subtotal)}</span>
            </div>

            {invoice.pricing.discountTotal > 0 && (
              <div className="flex justify-between text-[#00A86B] font-medium">
                <span>Promotional Discount</span>
                <span>-{formatINR(invoice.pricing.discountTotal)}</span>
              </div>
            )}

            <div className="flex justify-between text-neutral-600">
              <span>Shipping &amp; Industrial Packaging</span>
              <span>
                {invoice.pricing.shippingTotal === 0 ? (
                  <span className="text-[#00A86B] font-medium">FREE</span>
                ) : (
                  formatINR(invoice.pricing.shippingTotal)
                )}
              </span>
            </div>

            <div className="flex justify-between text-neutral-600">
              <span>Taxable Value of Supply</span>
              <span>{formatINR(invoice.pricing.taxableTotal)}</span>
            </div>

            {invoice.pricing.isInterState ? (
              <div className="flex justify-between text-neutral-600">
                <span>Integrated GST (IGST 18%)</span>
                <span>{formatINR(invoice.pricing.igstTotal || 0)}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between text-neutral-600">
                  <span>Central GST (CGST 9%)</span>
                  <span>{formatINR(invoice.pricing.cgstTotal || 0)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>State GST (SGST 9%)</span>
                  <span>{formatINR(invoice.pricing.sgstTotal || 0)}</span>
                </div>
              </>
            )}

            <div className="flex justify-between items-baseline pt-2 border-t-2 border-neutral-950 text-sm font-bold text-neutral-950">
              <span>Grand Total</span>
              <span className="text-base">{formatINR(invoice.pricing.grandTotal)}</span>
            </div>

            <div className="flex justify-between text-xs text-[#00A86B] font-semibold pt-1">
              <span>Total Amount Paid</span>
              <span>{formatINR(invoice.pricing.amountPaid)}</span>
            </div>

            {invoice.pricing.outstandingAmount > 0 && (
              <div className="flex justify-between text-xs text-red-600 font-semibold pt-1">
                <span>Balance Due</span>
                <span>{formatINR(invoice.pricing.outstandingAmount)}</span>
              </div>
            )}
          </div>
        </section>

        {/* Credit Notes Section (if refunds exist) */}
        {invoice.creditNotes && invoice.creditNotes.length > 0 && (
          <section className="mb-8 p-4 rounded-xl bg-orange-50/60 border border-orange-200 text-xs text-neutral-800 space-y-2">
            <div className="flex items-center gap-2 text-orange-900 font-semibold uppercase tracking-wider text-[11px]">
              <AlertCircle className="w-4 h-4 text-orange-700" />
              <span>Credit Notes / Adjustment Records Issued</span>
            </div>
            <p className="text-[11px] text-neutral-600">
              In compliance with the CGST Act, 2017, the original invoice is preserved intact. The following credit adjustments have been issued against this invoice:
            </p>
            <div className="space-y-1.5 pt-1">
              {invoice.creditNotes.map((cn) => (
                <div key={cn.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2 bg-white rounded-lg border border-orange-200/80">
                  <div>
                    <span className="font-mono font-bold text-neutral-950">{cn.creditNoteNumber}</span>
                    <span className="text-neutral-400 mx-2">•</span>
                    <span className="text-neutral-500">{new Date(cn.issuedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
                    <p className="text-[11px] text-neutral-600 mt-0.5">{cn.reason}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-red-700">-{formatINR(cn.refundAmount)}</span>
                    <div className="text-[10px] text-neutral-400">GST Adj: -{formatINR(cn.taxAdjustment)}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Legal Footer */}
        <footer className="pt-6 border-t border-neutral-200 text-center text-[10px] text-neutral-500 space-y-2">
          <p className="text-neutral-700 font-medium text-xs">
            Thank you for bringing JuztMirrors into your space.
          </p>
          <p className="max-w-xl mx-auto leading-relaxed">
            This is a computer-generated tax invoice issued by {invoice.seller.registeredName}.{invoice.seller.cin ? ` CIN: ${invoice.seller.cin}.` : ""} No physical signature is required. Disputes are subject to the exclusive jurisdiction of the competent courts in {invoice.seller.city}, {invoice.seller.state}, India.
          </p>
          <p className="text-neutral-400">
            For care guides, mounting instructions, or transit assistance: <code>{invoice.seller.email}</code>
          </p>
        </footer>
      </main>
    </div>
  );
}
