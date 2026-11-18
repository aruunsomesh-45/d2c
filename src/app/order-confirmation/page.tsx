import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, FileText, ArrowRight, Truck, ShieldCheck, Mail, Printer, Clock } from "lucide-react";
import { getInvoiceByShopifyOrderId, getInvoiceByOrderNumber, getAllInvoices } from "@/lib/invoice/invoiceRepository";
import { formatINR } from "@/lib/invoice/taxCalculator";
import { Invoice } from "@/types/invoice";
import { OrderReceiptPrinter } from "@/components/receipt/OrderReceiptPrinter";

export const metadata: Metadata = {
  title: "Order Confirmed — JuztMirrors",
  description: "Thank you for your order. View your order summary, delivery timeline, and access your official GST tax invoice.",
};

interface OrderConfirmationProps {
  searchParams: Promise<{
    order_id?: string;
    order_number?: string;
    token?: string;
  }>;
}

export default async function OrderConfirmationPage({ searchParams }: OrderConfirmationProps) {
  const params = await searchParams;
  const orderId = params.order_id;
  const orderNumber = params.order_number;

  let invoice: Invoice | null = null;

  if (orderId) {
    invoice = await getInvoiceByShopifyOrderId(orderId);
  }
  if (!invoice && orderNumber) {
    invoice = await getInvoiceByOrderNumber(orderNumber);
  }

  // Fallback to latest sample invoice for preview/testing
  if (!invoice) {
    const all = await getAllInvoices();
    invoice = all[0] || null;
  }

  if (!invoice) {
    return (
      <main className="min-h-screen bg-[#07080A] text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md bg-white/[0.04] backdrop-blur-2xl p-8 rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.8)] border border-white/[0.12]">
          <h1 className="text-xl font-serif text-white mb-2">No Order Information Found</h1>
          <p className="text-sm text-neutral-400 mb-6">
            We couldn&apos;t locate an order matching your session parameters. If you recently completed checkout, please check your email for the confirmation link.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#FFC928] to-[#FFD700] text-[#07080A] rounded-xl text-xs uppercase tracking-wider font-bold shadow-[0_0_20px_rgba(255,201,40,0.3)] transition-all"
          >
            Return to Storefront
          </Link>
        </div>
      </main>
    );
  }

  const invoiceUrl = `/invoice/${invoice.id}?token=${invoice.securityToken}`;
  const downloadUrl = `/api/invoice/${invoice.id}/download?token=${invoice.securityToken}&autoprint=true`;

  return (
    <main className="min-h-screen bg-[#07080A] text-white font-sans py-8 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header Breadcrumb & Back */}
        <div className="flex items-center justify-between text-xs text-neutral-400">
          <Link href="/" className="hover:text-[#FFC928] transition-colors">
            &larr; Back to JuztMirrors
          </Link>
          <span className="font-mono text-[#FFC928]">Order {invoice.shopifyOrderNumber}</span>
        </div>

        {/* Hero Success Card */}
        <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/[0.1] p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-full bg-[#FFC928]/20 border border-[#FFC928]/40 text-[#FFC928] shrink-0 mt-0.5">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-widest text-[#FFC928] font-semibold">
                  Payment Confirmed
                </span>
                <h1 className="text-2xl sm:text-3xl font-serif text-white tracking-tight mt-0.5">
                  Thank You, {invoice.customer.name.split(" ")[0]}!
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Your order <strong className="text-white">{invoice.shopifyOrderNumber}</strong> has been received by our Bengaluru studio.
                </p>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-white/10 text-xs">
              <span className="text-neutral-400">Invoice Issued</span>
              <span className="font-mono font-medium text-[#FFC928]">
                {invoice.invoiceNumber}
              </span>
            </div>
          </div>

          {/* Tax Invoice Callout Banner */}
          <div className="mt-6 p-4 sm:p-5 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-white/[0.08] text-white shrink-0 mt-0.5 border border-white/15">
                <FileText className="w-5 h-5 text-[#FFC928]" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Official GST Tax Invoice Ready</h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Generated in compliance with Indian GST &amp; E-Commerce rules. Sent to{" "}
                  <strong className="text-white">{invoice.customer.email}</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Link
                href={invoiceUrl}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-[#FFC928] to-[#FFD700] text-[#07080A] text-xs font-bold rounded-xl transition-all whitespace-nowrap shadow-[0_0_20px_rgba(255,201,40,0.3)] border border-[#FFC928]"
              >
                <span>View Invoice</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Print or Save PDF"
                className="p-2.5 bg-white/[0.06] border border-white/15 hover:border-white/30 text-white rounded-xl text-xs font-medium transition-colors"
              >
                <Printer className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Tactile 3D Thermal Receipt Printer — Prints exact product names & accurate prices */}
        <OrderReceiptPrinter invoice={invoice} />

        {/* Fulfillment Pipeline Timeline */}
        <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/[0.1] p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
          <h2 className="text-xs uppercase tracking-wider text-neutral-400 font-semibold mb-6">
            Production &amp; Delivery Timeline
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-2 relative">
            <div className="space-y-1.5 sm:border-t-2 sm:border-[#FFC928] sm:pt-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFC928] shadow-[0_0_8px_rgba(255,201,40,0.6)]"></span>
                <span className="text-xs font-semibold text-white">1. Confirmed</span>
              </div>
              <p className="text-[11px] text-neutral-400 pl-4 sm:pl-0">Payment settled via {invoice.payment.gateway}</p>
            </div>

            <div className="space-y-1.5 sm:border-t-2 sm:border-[#FFC928] sm:pt-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFC928] shadow-[0_0_8px_rgba(255,201,40,0.6)]"></span>
                <span className="text-xs font-semibold text-white">2. Laser Crafting</span>
              </div>
              <p className="text-[11px] text-neutral-400 pl-4 sm:pl-0">Precision optical edge cut in Bengaluru studio</p>
            </div>

            <div className="space-y-1.5 sm:border-t-2 sm:border-white/20 sm:pt-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-white/30"></span>
                <span className="text-xs font-semibold text-neutral-300">3. 5-Layer Crating</span>
              </div>
              <p className="text-[11px] text-neutral-400 pl-4 sm:pl-0">Corner-locked foam with transit seal</p>
            </div>

            <div className="space-y-1.5 sm:border-t-2 sm:border-white/20 sm:pt-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-white/30"></span>
                <span className="text-xs font-semibold text-neutral-300">4. Express Transit</span>
              </div>
              <p className="text-[11px] text-neutral-400 pl-4 sm:pl-0">Pan-India air cargo delivery (2–4 days)</p>
            </div>
          </div>
        </div>

        {/* Order Details & Items Card */}
        <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/[0.1] p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.6)] space-y-6">
          <h2 className="text-sm font-serif font-semibold text-white border-b border-white/10 pb-3">
            Purchased Mirror Specifications
          </h2>

          <div className="divide-y divide-white/10">
            {invoice.lineItems.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  {item.imageUrl ? (
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-white/[0.05] border border-white/10 shrink-0">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-white/[0.05] border border-white/10 shrink-0 flex items-center justify-center text-neutral-400 text-xs">
                      Mirror
                    </div>
                  )}

                  <div>
                    <h3 className="text-xs sm:text-sm font-medium text-white">{item.title}</h3>
                    {item.variantTitle && (
                      <p className="text-[11px] text-neutral-400">{item.variantTitle}</p>
                    )}
                    <div className="flex items-center gap-2 text-[10px] text-neutral-400 mt-1">
                      <span>SKU: {item.sku}</span>
                      <span>•</span>
                      <span>HSN: {item.hsn}</span>
                      <span>•</span>
                      <span>Qty: {item.quantity}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs sm:text-sm font-semibold text-white">
                    {formatINR(item.total)}
                  </div>
                  <div className="text-[10px] text-neutral-400">
                    Incl. {invoice.pricing.isInterState ? "IGST 18%" : "CGST+SGST"}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Financial Breakdown */}
          <div className="border-t border-white/10 pt-5 space-y-2 text-xs">
            <div className="flex justify-between text-neutral-400">
              <span>Subtotal</span>
              <span className="text-white">{formatINR(invoice.pricing.subtotal)}</span>
            </div>

            {invoice.pricing.discountTotal > 0 && (
              <div className="flex justify-between text-[#FFC928] font-medium">
                <span>Promotional Discount</span>
                <span>-{formatINR(invoice.pricing.discountTotal)}</span>
              </div>
            )}

            <div className="flex justify-between text-neutral-400">
              <span>Pan-India Fragile Crating &amp; Shipping</span>
              <span>
                {invoice.pricing.shippingTotal === 0 ? (
                  <span className="text-[#FFC928] font-medium">FREE (Above ₹1,999)</span>
                ) : (
                  formatINR(invoice.pricing.shippingTotal)
                )}
              </span>
            </div>

            <div className="flex justify-between text-neutral-400 text-[11px]">
              <span>
                Taxable Value ({invoice.pricing.isInterState ? "Inter-State IGST" : "Intra-State CGST+SGST"})
              </span>
              <span className="text-white">{formatINR(invoice.pricing.taxTotal)}</span>
            </div>

            <div className="flex justify-between items-baseline pt-3 border-t border-white/10 text-sm font-semibold text-white">
              <span>Grand Total</span>
              <span className="text-base font-bold text-[#FFC928]">
                {formatINR(invoice.pricing.grandTotal)}
              </span>
            </div>

            <div className="flex justify-between text-xs text-[#FFC928] font-medium pt-1">
              <span>Total Amount Paid</span>
              <span>{formatINR(invoice.pricing.amountPaid)}</span>
            </div>
          </div>
        </div>

        {/* Shipping & Support Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/[0.1] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.6)] space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              <Truck className="w-4 h-4 text-[#FFC928]" />
              <span>Delivery Address</span>
            </div>
            <p className="text-xs font-semibold text-white">{invoice.shippingAddress.name}</p>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {invoice.shippingAddress.addressLine1}
              {invoice.shippingAddress.addressLine2 ? `, ${invoice.shippingAddress.addressLine2}` : ""}
              <br />
              {invoice.shippingAddress.city}, {invoice.shippingAddress.state} — {invoice.shippingAddress.pincode}
              <br />
              Phone: {invoice.shippingAddress.phone || "—"}
            </p>
          </div>

          <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/[0.1] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.6)] space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              <ShieldCheck className="w-4 h-4 text-[#FFC928]" />
              <span>100% Free Transit Guarantee</span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Your mirror is covered under our zero-risk transit warranty. If your package arrives damaged, take unboxing photos and notify us within 48 hours for an immediate complimentary remake.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[11px] text-neutral-400">
              <Mail className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>concierge@juztmirrors.com</span>
            </div>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-neutral-400" />
            <span>Order Date: {new Date(invoice.orderDate).toLocaleDateString("en-IN", { dateStyle: "long" })}</span>
          </div>

          <div className="flex items-center gap-4">
            <Link href={invoiceUrl} className="font-medium text-neutral-300 underline underline-offset-4 hover:text-[#FFC928]">
              Open Tax Invoice
            </Link>
            <span>•</span>
            <Link href="/" className="font-medium text-neutral-300 underline underline-offset-4 hover:text-[#FFC928]">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
