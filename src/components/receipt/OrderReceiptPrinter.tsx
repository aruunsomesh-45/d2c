"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ReceiptPrinter, ReceiptPrinterStage } from "./ReceiptPrinter";
import { Invoice } from "@/types/invoice";
import { formatINR } from "@/lib/invoice/taxCalculator";
import { RotateCcw, FileText, Download, ShieldCheck, CheckCircle2 } from "lucide-react";

interface OrderReceiptPrinterProps {
  invoice: Invoice;
}

export function OrderReceiptPrinter({ invoice }: OrderReceiptPrinterProps) {
  const [stage, setStage] = useState<ReceiptPrinterStage>("processing");

  useEffect(() => {
    // 1. Processing stage (1.2s) -> 2. Printing paper stage (2.2s) -> 3. Complete
    const timer1 = setTimeout(() => {
      setStage("printing");
    }, 1200);

    const timer2 = setTimeout(() => {
      setStage("complete");
    }, 3600);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const handleReplay = () => {
    setStage("processing");
    setTimeout(() => {
      setStage("printing");
    }, 800);
    setTimeout(() => {
      setStage("complete");
    }, 3200);
  };

  const invoiceUrl = `/invoice/${invoice.id}?token=${invoice.securityToken}`;
  const downloadUrl = `/api/invoice/${invoice.id}/download?token=${invoice.securityToken}&autoprint=true`;

  const formattedDate = new Date(invoice.orderDate || Date.now()).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <div className="w-full flex flex-col items-center justify-center my-6 sm:my-10">
      {/* Printer Wrapper */}
      <ReceiptPrinter.Root stage={stage} feedMotion="stepped" className="w-full max-w-[380px] sm:max-w-md">
        <ReceiptPrinter.Machine className="border border-[#C9C4B5]/40 bg-[#1B1717] shadow-xl">
          <ReceiptPrinter.Header>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#810100] animate-pulse" />
              <span className="font-mono text-[11px] font-bold tracking-widest text-[#EDEBDD] uppercase">
                JUZTMIRRORS THERMAL POS
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#EDEBDD]/60 uppercase tracking-wider">
              RZP-PAY-2026
            </span>
          </ReceiptPrinter.Header>

          <ReceiptPrinter.Screen className="border border-white/10 bg-[#0B0C0E] text-white">
            <ReceiptPrinter.Status />
          </ReceiptPrinter.Screen>
        </ReceiptPrinter.Machine>

        {/* Output Paper */}
        <ReceiptPrinter.Output className="w-[calc(90%+1rem)] h-[38rem]">
          <ReceiptPrinter.Paper className="bg-[#FAF9F5] text-[#121316] dark:bg-[#FAF9F5] dark:text-[#121316] shadow-2xl border-x border-[#E2DFD2] font-mono text-xs px-5 pt-6 pb-10">
            {/* Store Branding Header */}
            <div className="text-center border-b border-dashed border-[#121316]/30 pb-3 mb-3">
              <h3 className="font-serif text-lg font-bold tracking-tight text-[#121316]">
                juztmirrors<span className="text-[#810100]">.</span>
              </h3>
              <p className="text-[10px] uppercase tracking-wider text-[#121316]/70 mt-0.5">
                Optical Acrylic Design Studio
              </p>
              <p className="text-[9.5px] text-[#121316]/60">
                EA Chambers, 7th Floor, Express Avenue Chamber 2 (No. 49/50L), Whites Road, Express Estate, Royapettah, Chennai, Tamil Nadu 600014
              </p>
              {invoice.seller.gstin && (
                <p className="text-[9.5px] text-[#121316]/60">
                  GSTIN: {invoice.seller.gstin}
                </p>
              )}
            </div>

            {/* Transaction Metadata */}
            <div className="text-[10.5px] leading-relaxed border-b border-dashed border-[#121316]/30 pb-3 mb-3">
              <div className="flex justify-between">
                <span className="text-[#121316]/70">RECEIPT NO :</span>
                <span className="font-bold">{invoice.shopifyOrderNumber || "#1048"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#121316]/70">TAX INVOICE:</span>
                <span className="font-semibold">{invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#121316]/70">TIMESTAMP  :</span>
                <span>{formattedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#121316]/70">PAYMENT    :</span>
                <span className="font-bold text-emerald-800">Razorpay Verified</span>
              </div>
              {invoice.payment?.transactionReference && (
                <div className="flex justify-between">
                  <span className="text-[#121316]/70">TXN REF    :</span>
                  <span className="truncate max-w-[180px] text-right font-mono">
                    {invoice.payment.transactionReference}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#121316]/70">CUSTOMER   :</span>
                <span className="truncate max-w-[180px] text-right font-medium">
                  {invoice.customer.name}
                </span>
              </div>
            </div>

            {/* Line Items with Exact Product Names and Accurate Prices */}
            <div className="mb-3">
              <div className="flex justify-between text-[10px] font-bold border-b border-[#121316]/40 pb-1 mb-2 uppercase text-[#121316]/80">
                <span>QTY &amp; PRODUCT DESCRIPTION</span>
                <span>AMOUNT</span>
              </div>

              <div className="space-y-2.5">
                {invoice.lineItems.map((item) => (
                  <div key={item.id} className="text-[11px]">
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-bold text-[#121316] leading-tight flex-1">
                        {item.quantity}x {item.title}
                      </span>
                      <span className="font-bold shrink-0 text-[#121316]">
                        {formatINR(item.total)}
                      </span>
                    </div>

                    {item.variantTitle && (
                      <div className="text-[9.5px] text-[#121316]/75 mt-0.5">
                        Format: {item.variantTitle}
                      </div>
                    )}

                    <div className="flex justify-between text-[9px] text-[#121316]/60">
                      <span>HSN: {item.hsn || "70099200"}</span>
                      <span>Unit: {formatINR(item.unitPrice)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Breakdown / Accurate Prices */}
            <div className="border-t border-dashed border-[#121316]/30 pt-2.5 mb-3 text-[10.5px] space-y-1">
              <div className="flex justify-between text-[#121316]/80">
                <span>ITEMS SUBTOTAL</span>
                <span>{formatINR(invoice.pricing.subtotal)}</span>
              </div>

              {invoice.pricing.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-800 font-medium">
                  <span>DISCOUNT (CODE APPLIED)</span>
                  <span>-{formatINR(invoice.pricing.discountTotal)}</span>
                </div>
              )}

              <div className="flex justify-between text-[#121316]/80">
                <span>FRAGILE CRATING &amp; FREIGHT</span>
                <span>
                  {invoice.pricing.shippingTotal === 0 ? "FREE" : formatINR(invoice.pricing.shippingTotal)}
                </span>
              </div>

              <div className="flex justify-between text-[9.5px] text-[#121316]/65">
                <span>
                  GST INCLUDED ({invoice.pricing.isInterState ? "IGST 18%" : "CGST 9% + SGST 9%"})
                </span>
                <span>{formatINR(invoice.pricing.taxTotal)}</span>
              </div>

              <div className="flex justify-between text-sm font-bold text-[#121316] pt-2 border-t border-[#121316] mt-1">
                <span>TOTAL PAID</span>
                <span className="text-base font-extrabold">{formatINR(invoice.pricing.grandTotal)}</span>
              </div>
            </div>

            {/* Bottom Barcode / Security Stamp */}
            <div className="text-center pt-3 border-t border-dashed border-[#121316]/30">
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-emerald-900 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>PAYMENT SETTLED VIA RAZORPAY GATEWAY</span>
              </div>
              <p className="text-[9px] text-[#121316]/70 leading-relaxed">
                Covered under 100% Zero-Damage Transit Guarantee.
                <br />
                Retain digital receipt for doorstep remake claims.
              </p>

              {/* Decorative Thermal Barcode */}
              <div className="mt-3 flex items-center justify-center gap-[2px] h-7 opacity-80" aria-hidden="true">
                {[3, 1, 4, 1, 5, 2, 1, 3, 2, 4, 1, 2, 5, 1, 3, 2, 4, 1, 2, 1, 4, 3, 2, 1, 5, 2, 3, 1, 4, 2].map(
                  (width, i) => (
                    <span
                      key={i}
                      className="h-full bg-[#121316]"
                      style={{ width: `${width}px` }}
                    />
                  )
                )}
              </div>
              <span className="text-[8.5px] tracking-[0.25em] text-[#121316]/60 mt-1 block">
                * RZP-{invoice.shopifyOrderNumber?.replace("#", "") || "1048"}-JM-VERIFIED *
              </span>
            </div>
          </ReceiptPrinter.Paper>
        </ReceiptPrinter.Output>
      </ReceiptPrinter.Root>

      {/* Action Controls beneath Printer */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5F3E9] hover:bg-[#EDEBDD] border border-[#C9C4B5] text-[#1B1717] text-xs font-sans font-medium transition-all cursor-pointer shadow-xs"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#810100]" />
          <span>Re-print Animation</span>
        </button>

        <Link
          href={invoiceUrl}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] text-xs font-sans font-bold shadow-xs transition-all"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>View Tax Invoice</span>
        </Link>

        <a
          href={downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5F3E9] hover:bg-[#EDEBDD] border border-[#C9C4B5] text-[#1B1717] text-xs font-sans font-medium transition-all shadow-xs"
        >
          <Download className="w-3.5 h-3.5 text-[#810100]" />
          <span>Download PDF</span>
        </a>
      </div>
    </div>
  );
}
