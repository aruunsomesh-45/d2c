import React from "react";
import Link from "next/link";
import { ShieldCheck, CreditCard } from "lucide-react";

export function FooterLegalLinks() {
  return (
    <div className="border-t border-[#EDEBDD]/15 py-4 bg-transparent text-[11px] sm:text-xs font-sans text-[#EDEBDD]/70">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        {/* Copyright */}
        <p suppressHydrationWarning className="shrink-0 text-[#EDEBDD]/75">
          &copy; {new Date().getFullYear()} JuztMirrors. All rights reserved. Studio in Chennai, India.
        </p>

        {/* Verified Payment Methods */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[#EDEBDD]/70 text-[11px]">
          <span className="flex items-center gap-1.5 text-[#EDEBDD]/85 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C9C4B5]" />
            <span>Razorpay Secured</span>
          </span>
          <span className="text-[#EDEBDD]/30">•</span>
          <span className="flex items-center gap-1">
            <CreditCard className="w-3 h-3 text-[#EDEBDD]/55" />
            <span>UPI • RuPay • Visa • Mastercard • NetBanking</span>
          </span>
        </div>

        {/* Inline Policies */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[#EDEBDD]/75">
          <Link href="/pages/privacy-policy" className="hover:text-[#EDEBDD] transition-colors underline-offset-4 hover:underline">
            Privacy
          </Link>
          <span className="text-[#EDEBDD]/30">•</span>
          <Link href="/pages/terms-of-service" className="hover:text-[#EDEBDD] transition-colors underline-offset-4 hover:underline">
            Terms
          </Link>
          <span className="text-[#EDEBDD]/30">•</span>
          <Link href="/pages/refund-policy" className="hover:text-[#EDEBDD] transition-colors underline-offset-4 hover:underline">
            Refunds
          </Link>
          <span className="text-[#EDEBDD]/30">•</span>
          <Link href="/pages/shipping-policy" className="hover:text-[#EDEBDD] transition-colors underline-offset-4 hover:underline">
            Shipping
          </Link>
        </div>
      </div>
    </div>
  );
}
