import React from "react";
import Link from "next/link";
import { ShieldCheck, CreditCard } from "lucide-react";

export function FooterLegalLinks() {
  return (
    <div className="border-t border-neutral-800/80 py-3.5 sm:py-4 bg-transparent text-[11px] sm:text-xs font-sans text-neutral-400">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        {/* Copyright */}
        <p suppressHydrationWarning className="shrink-0 text-neutral-400">
          &copy; {new Date().getFullYear()} JuztMirrors. All rights reserved. Precision-crafted in Bengaluru, India.
        </p>

        {/* Verified Payment Methods */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-neutral-400 text-[11px]">
          <span className="flex items-center gap-1.5 text-neutral-400 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FFC928]" />
            <span>Razorpay Secured</span>
          </span>
          <span className="text-neutral-700">•</span>
          <span className="flex items-center gap-1">
            <CreditCard className="w-3 h-3 text-neutral-500" />
            <span>UPI • RuPay • Visa • Mastercard • NetBanking</span>
          </span>
        </div>

        {/* Inline Policies */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-neutral-400">
          <Link href="/pages/privacy-policy" className="hover:text-[#FFC928] transition-colors underline-offset-4 hover:underline">
            Privacy
          </Link>
          <span className="text-neutral-700">•</span>
          <Link href="/pages/terms-of-service" className="hover:text-[#FFC928] transition-colors underline-offset-4 hover:underline">
            Terms
          </Link>
          <span className="text-neutral-700">•</span>
          <Link href="/pages/refund-policy" className="hover:text-[#FFC928] transition-colors underline-offset-4 hover:underline">
            Refunds
          </Link>
          <span className="text-neutral-700">•</span>
          <Link href="/pages/shipping-policy" className="hover:text-[#FFC928] transition-colors underline-offset-4 hover:underline">
            Shipping
          </Link>
        </div>
      </div>
    </div>
  );
}
