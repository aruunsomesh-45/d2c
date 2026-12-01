"use client";

import { useState } from "react";
import Link from "next/link";
import { Printer, Download, Share2, Check, ArrowLeft } from "lucide-react";

interface InvoiceActionsProps {
  invoiceNumber: string;
  downloadUrl: string;
}

export function InvoiceActions({ invoiceNumber, downloadUrl }: InvoiceActionsProps) {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="print:hidden w-full max-w-4xl mx-auto mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-4 sm:px-6 bg-[#F5F3E9] border border-[#C9C4B5] rounded-2xl shadow-xs">
      <Link
        href="/order-confirmation"
        className="inline-flex items-center gap-1.5 text-xs text-[#5D5552] hover:text-[#810100] font-medium transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Order</span>
      </Link>

      <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1B1717] bg-[#EDEBDD] hover:bg-[#F5F3E9] border border-[#C9C4B5] rounded-lg transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#810100]" />
              <span className="text-[#810100] font-semibold">Link Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-[#5D5552]" />
              <span>Share Link</span>
            </>
          )}
        </button>

        <a
          href={downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1B1717] bg-[#EDEBDD] hover:bg-[#F5F3E9] border border-[#C9C4B5] rounded-lg transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-[#5D5552]" />
          <span>Download</span>
        </a>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#EDEBDD] bg-[#810100] hover:bg-[#630000] rounded-lg transition-colors cursor-pointer shadow-xs"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print / PDF</span>
        </button>
      </div>
    </div>
  );
}
