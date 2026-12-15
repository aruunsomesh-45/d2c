import { verifyInvoiceAccessToken } from "@/lib/invoice/security";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, FileText, ArrowRight, Truck, ShieldCheck, Mail, Printer, Clock } from "lucide-react";
import { getInvoiceByShopifyOrderId, getInvoiceByOrderNumber } from "@/lib/invoice/invoiceRepository";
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

  if (orderId && params.token) {
    invoice = await getInvoiceByShopifyOrderId(orderId);
  }
  if (!invoice && orderNumber && params.token) {
    invoice = await getInvoiceByOrderNumber(orderNumber);
  }

  // Only the emailed link, carrying the invoice secret token, may show an order. Never show another customer's order.
  if (invoice && (params.token !== invoice.securityToken || !verifyInvoiceAccessToken(params.token, invoice.id).isValid)) invoice = null;

  if (!invoice) {
    return (
      <main className="min-h-screen bg-[#EDEBDD] text-[#1B1717] flex items-center justify-center p-6 text-center font-sans">
        <div className="max-w-md bg-[#F5F3E9] p-8 rounded-2xl shadow-sm border border-[#C9C4B5]">
          <h1 className="text-xl font-serif text-[#1B1717] mb-2">No Order Information Found</h1>
          <p className="text-sm text-[#5D5552] mb-6">
            We couldn&apos;t locate an order matching your session parameters. If you recently completed checkout, please check your email for the confirmation link.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] rounded-xl text-xs uppercase tracking-wider font-bold shadow-sm transition-all"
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
    <main className="min-h-screen bg-[#EDEBDD] text-[#1B1717] font-sans py-8 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header Breadcrumb & Back */}
        <div className="flex items-center justify-between text-xs text-[#5D5552]">
          <Link href="/" className="hover:text-[#810100] transition-colors font-medium">
            &larr; Back to JuztMirrors
          </Link>
          <span className="font-mono text-[#810100] font-semibold">Order {invoice.shopifyOrderNumber}</span>
        </div>

        {/* Hero Success Card */}
        <div className="bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#C9C4B5]/60">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-full bg-[#810100]/10 border border-[#810100]/30 text-[#810100] shrink-0 mt-0.5">
                <CheckCircle2 className="w-6 h-6 text-[#810100]" />
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-widest text-[#810100] font-semibold">
                  Payment Confirmed
                </span>
                <h1 className="text-2xl sm:text-3xl font-serif text-[#1B1717] tracking-tight mt-0.5">
                  Thank You, {invoice.customer.name.split(" ")[0]}!
                </h1>
                <p className="text-xs sm:text-sm text-[#5D5552] mt-1">
                  Your order <strong className="text-[#1B1717]">{invoice.shopifyOrderNumber}</strong> has been received by our Bengaluru studio.
                </p>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-[#C9C4B5]/60 text-xs">
              <span className="text-[#5D5552]">Invoice Issued</span>
              <span className="font-mono font-medium text-[#810100]">
                {invoice.invoiceNumber}
              </span>
            </div>
          </div>

          {/* Tax Invoice Callout Banner */}
          <div className="mt-6 p-4 sm:p-5 rounded-xl bg-[#EDEBDD] border border-[#C9C4B5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-[#F5F3E9] text-[#810100] shrink-0 mt-0.5 border border-[#C9C4B5]">
                <FileText className="w-5 h-5 text-[#810100]" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#1B1717]">Official GST Tax Invoice Ready</h2>
                <p className="text-xs text-[#5D5552] mt-0.5">
                  Generated in compliance with Indian GST &amp; E-Commerce rules. Sent to{" "}
                  <strong className="text-[#1B1717]">{invoice.customer.email}</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Link
                href={invoiceUrl}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] text-xs font-bold rounded-xl transition-all whitespace-nowrap shadow-xs"
              >
                <span>View Invoice</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Print or Save PDF"
                className="p-2.5 bg-[#F5F3E9] border border-[#C9C4B5] hover:border-[#810100] text-[#1B1717] rounded-xl text-xs font-medium transition-colors"
              >
                <Printer className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Tactile 3D Thermal Receipt Printer */}
        <OrderReceiptPrinter invoice={invoice} />

        {/* Fulfillment Pipeline Timeline */}
        <div className="bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5] p-6 sm:p-7 shadow-xs">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs uppercase tracking-wider text-[#5D5552] font-semibold">
              Production &amp; Delivery Timeline
            </h2>
            <Link href="/track" className="text-sm font-semibold text-[#810100] underline">
              Track shipment
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-2 relative">
            <div className="space-y-1.5 sm:border-t-2 sm:border-[#810100] sm:pt-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#810100]" />
                <span className="text-xs font-semibold text-[#810100]">Order Placed</span>
              </div>
              <p className="text-[11px] text-[#5D5552]">Payment secured &amp; order verified</p>
            </div>

            <div className="space-y-1.5 sm:border-t-2 sm:border-[#810100] sm:pt-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#810100]" />
                <span className="text-xs font-semibold text-[#810100]">Atelier Prep</span>
              </div>
              <p className="text-[11px] text-[#5D5552]">Optical cutting &amp; edge polish (24h)</p>
            </div>

            <div className="space-y-1.5 sm:border-t-2 sm:border-[#C9C4B5] sm:pt-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C9C4B5]" />
                <span className="text-xs font-semibold text-[#5D5552]">Express Dispatch</span>
              </div>
              <p className="text-[11px] text-[#5D5552]">Airway bill &amp; live tracking SMS</p>
            </div>

            <div className="space-y-1.5 sm:border-t-2 sm:border-[#C9C4B5] sm:pt-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C9C4B5]" />
                <span className="text-xs font-semibold text-[#5D5552]">Delivery</span>
              </div>
              <p className="text-[11px] text-[#5D5552]">3–5 business days nationwide</p>
            </div>
          </div>
        </div>

        {/* Order Details & Summary Card */}
        <div className="bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5] p-6 sm:p-7 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#C9C4B5]/60">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#1B1717]">
              Items in this Consignment ({invoice.lineItems.length})
            </h2>
            <span className="text-xs text-[#5D5552]">GST Tax Invoice Attached</span>
          </div>

          {/* Line items list */}
          <div className="space-y-4">
            {invoice.lineItems.map((item, idx) => (
              <div key={idx} className="flex items-start justify-between gap-4 pb-4 border-b border-[#C9C4B5]/40 last:border-b-0 last:pb-0">
                <div className="flex items-start gap-3">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-[#EDEBDD] border border-[#C9C4B5] shrink-0">
                    <Image
                      src={item.imageUrl || "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=400&q=80"}
                      alt={item.title}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-semibold text-[#1B1717]">{item.title}</h3>
                    {item.variantTitle && (
                      <p className="text-[11px] text-[#5D5552]">{item.variantTitle}</p>
                    )}
                    <p className="text-[10px] text-[#5D5552] font-mono mt-0.5">
                      HSN: {item.hsn} • Qty: {item.quantity} × {formatINR(item.unitPrice)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs sm:text-sm font-semibold text-[#1B1717]">
                    {formatINR(item.total)}
                  </span>
                  <div className="text-[10px] text-[#5D5552]">
                    GST incl. ({item.taxRate <= 1 ? Math.round(item.taxRate * 100) : item.taxRate}%)
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Financial Breakdown */}
          <div className="border-t border-[#C9C4B5]/60 pt-5 space-y-2 text-xs">
            <div className="flex justify-between text-[#5D5552]">
              <span>Subtotal</span>
              <span className="text-[#1B1717] font-medium">{formatINR(invoice.pricing.subtotal)}</span>
            </div>

            {invoice.pricing.discountTotal > 0 && (
              <div className="flex justify-between text-[#810100] font-medium">
                <span>Promotional Discount</span>
                <span>-{formatINR(invoice.pricing.discountTotal)}</span>
              </div>
            )}

            <div className="flex justify-between text-[#5D5552]">
              <span>Pan-India Fragile Crating &amp; Shipping</span>
              <span>
                {invoice.pricing.shippingTotal === 0 ? (
                  <span className="text-[#810100] font-semibold">FREE (Above ₹1,999)</span>
                ) : (
                  formatINR(invoice.pricing.shippingTotal)
                )}
              </span>
            </div>

            <div className="flex justify-between text-[#5D5552] text-[11px]">
              <span>
                Taxable Value ({invoice.pricing.isInterState ? "Inter-State IGST" : "Intra-State CGST+SGST"})
              </span>
              <span className="text-[#1B1717]">{formatINR(invoice.pricing.taxTotal)}</span>
            </div>

            <div className="flex justify-between items-baseline pt-3 border-t border-[#C9C4B5]/60 text-sm font-semibold text-[#1B1717]">
              <span>Grand Total</span>
              <span className="text-base font-bold text-[#810100]">
                {formatINR(invoice.pricing.grandTotal)}
              </span>
            </div>

            <div className="flex justify-between text-xs text-[#810100] font-semibold pt-1">
              <span>Total Amount Paid</span>
              <span>{formatINR(invoice.pricing.amountPaid)}</span>
            </div>
          </div>
        </div>

        {/* Shipping & Support Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5] p-5 shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5D5552]">
              <Truck className="w-4 h-4 text-[#810100]" />
              <span>Delivery Address</span>
            </div>
            <p className="text-xs font-semibold text-[#1B1717]">{invoice.shippingAddress.name}</p>
            <p className="text-xs text-[#5D5552] leading-relaxed">
              {invoice.shippingAddress.addressLine1}
              {invoice.shippingAddress.addressLine2 ? `, ${invoice.shippingAddress.addressLine2}` : ""}
              <br />
              {invoice.shippingAddress.city}, {invoice.shippingAddress.state} — {invoice.shippingAddress.pincode}
              <br />
              Phone: {invoice.shippingAddress.phone || "—"}
            </p>
          </div>

          <div className="bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5] p-5 shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5D5552]">
              <ShieldCheck className="w-4 h-4 text-[#810100]" />
              <span>100% Free Transit Guarantee</span>
            </div>
            <p className="text-xs text-[#5D5552] leading-relaxed">
              Your mirror is covered under our zero-risk transit warranty. If your package arrives damaged, take unboxing photos and notify us within 48 hours for an immediate complimentary remake.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[11px] text-[#5D5552]">
              <Mail className="w-3.5 h-3.5 text-[#810100]" />
              <span className="text-[#810100] font-medium">juztmirrors@gmail.com</span>
            </div>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5D5552]">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#5D5552]" />
            <span>Order Date: {new Date(invoice.orderDate).toLocaleDateString("en-IN", { dateStyle: "long" })}</span>
          </div>

          <div className="flex items-center gap-4">
            <Link href={invoiceUrl} className="font-semibold text-[#1B1717] underline underline-offset-4 hover:text-[#810100]">
              Open Tax Invoice
            </Link>
            <span>•</span>
            <Link href="/" className="font-semibold text-[#1B1717] underline underline-offset-4 hover:text-[#810100]">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
