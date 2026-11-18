"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";

interface PolicyItem {
  title: string;
  href: string;
  description: string;
}

const ALL_POLICIES: PolicyItem[] = [
  {
    title: "Privacy Policy",
    href: "/pages/privacy-policy",
    description: "Data handling, DPDP Act 2023 compliance, Razorpay tokenization, and digital rights.",
  },
  {
    title: "Refund & Returns Policy",
    href: "/pages/refund-policy",
    description: "100% Free Transit Guarantee, 48-hour unboxing reports, and custom order terms.",
  },
  {
    title: "Shipping & Delivery Policy",
    href: "/pages/shipping-policy",
    description: "Pan-India logistics, 5-layer industrial crating, dispatch timelines, and free shipping.",
  },
  {
    title: "Terms & Conditions",
    href: "/pages/terms-of-service",
    description: "Customer contract, optical acrylic traits, intellectual property, and Bengaluru jurisdiction.",
  },
];

export function RelatedPolicies() {
  const pathname = usePathname();

  return (
    <section aria-label="Related Legal Policies" className="mt-14 pt-10 border-t border-white/10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-mono text-[#FFC928] block">
            Legal Index
          </span>
          <h4 className="font-serif text-xl sm:text-2xl font-normal text-white tracking-tight">
            Related Policies &amp; Store Terms
          </h4>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ALL_POLICIES.map((p) => {
          const isCurrent = pathname === p.href || pathname === p.href.replace("/pages", "");

          return (
            <Link
              key={p.href}
              href={p.href}
              className={`p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between group backdrop-blur-md ${
                isCurrent
                  ? "bg-white/[0.08] text-white border-[#FFC928]/60 shadow-[0_0_15px_rgba(255,201,40,0.15)]"
                  : "bg-white/[0.03] text-neutral-300 border-white/10 hover:border-[#FFC928]/40 hover:bg-white/[0.06]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h5 className={`text-xs font-semibold ${isCurrent ? "text-white" : "text-white group-hover:text-[#FFC928] transition-colors"}`}>
                    {p.title}
                  </h5>
                  {isCurrent && (
                    <span className="flex items-center gap-1 text-[9px] uppercase font-mono font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#FFC928] text-[#07080A]">
                      <Check className="w-2.5 h-2.5" />
                      <span>Current</span>
                    </span>
                  )}
                </div>
                <p className={`text-[11px] leading-relaxed line-clamp-2 ${isCurrent ? "text-neutral-300" : "text-neutral-400"}`}>
                  {p.description}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-medium">
                <span className={isCurrent ? "text-[#FFC928]" : "text-neutral-400 group-hover:text-white"}>
                  {isCurrent ? "Currently viewing" : "Read policy"}
                </span>
                {!isCurrent && (
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#FFC928] group-hover:translate-x-0.5 transition-all" />
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
