"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, ShieldCheck, Printer, ArrowUp } from "lucide-react";
import { TocItem } from "@/components/legal/LegalPageLayout";
import { PolicySidebar } from "./PolicySidebar";
import { PolicyMobileToc } from "./PolicyMobileToc";
import { PolicyContact } from "./PolicyContact";
import { RelatedPolicies } from "./RelatedPolicies";

export interface PolicyLayoutProps {
  title: string;
  subtitle: string;
  effectiveDate: string;
  lastUpdated: string;
  toc: TocItem[];
  children: React.ReactNode;
}

export function PolicyLayout({
  title,
  subtitle,
  effectiveDate,
  lastUpdated,
  toc,
  children,
}: PolicyLayoutProps) {
  const [activeSection, setActiveSection] = useState<string>(toc[0]?.id || "");
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Scroll-spy observer to highlight visible section
  useEffect(() => {
    if (typeof window === "undefined" || toc.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-120px 0px -50% 0px", threshold: 0.1 }
    );

    toc.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [toc]);

  // Back to top floating button trigger
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 600);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#07080A] text-white pt-6 pb-20 selection:bg-[#FFC928] selection:text-[#07080A]">
      {/* Top Breadcrumb & Metadata Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-sans text-neutral-400 mb-6">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-neutral-500" />
          <span className="text-neutral-400">Legal Documentation</span>
          <ChevronRight className="w-3 h-3 text-neutral-500" />
          <span className="text-white font-medium">{title}</span>
        </nav>

        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] text-[#FFC928] border border-[#FFC928]/40 text-[11px] font-mono tracking-wider uppercase mb-3 font-semibold backdrop-blur-md">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FFC928]" />
            <span>INDIAN STATUTORY COMPLIANCE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-normal tracking-tight text-white mb-3 leading-tight">
            {title}
          </h1>

          <p className="font-sans text-sm sm:text-base text-neutral-300 leading-relaxed max-w-3xl mb-6">
            {subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-neutral-300 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <span><strong>Effective Date:</strong> {effectiveDate}</span>
              <span><strong>Last Updated:</strong> {lastUpdated}</span>
              <span><strong>Jurisdiction:</strong> Republic of India</span>
            </div>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 text-white hover:text-[#FFC928] font-sans font-medium transition-colors cursor-pointer"
              title="Print Policy Document"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Documentation Stage */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile Expandable Table of Contents Bar */}
        <PolicyMobileToc toc={toc} activeSection={activeSection} />

        <div className="flex items-start gap-8 lg:gap-12">
          {/* Persistent Desktop Sidebar */}
          <PolicySidebar toc={toc} activeSection={activeSection} />

          {/* Main Legal Document Content */}
          <main className="flex-1 min-w-0 bg-white/[0.03] backdrop-blur-xl p-6 sm:p-10 lg:p-14 rounded-2xl border border-white/[0.1] shadow-[0_8px_32px_0_rgba(0,0,0,0.6)]">
            <article className="prose prose-invert max-w-none text-neutral-300 font-sans [&_a]:text-[#FFC928] [&_a]:underline-offset-4 [&_a:hover]:underline [&_h2]:scroll-mt-28 [&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:font-serif [&_h2]:font-normal [&_h2]:text-white [&_h2]:border-b [&_h2]:border-white/10 [&_h2]:pb-2.5 [&_h2]:pt-2 [&_h3]:text-sm sm:[&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-white [&_strong]:text-white">
              {children}
            </article>

            {/* Dedicated Contact Section */}
            <PolicyContact />

            {/* Related Policies Navigation */}
            <RelatedPolicies />
          </main>
        </div>
      </div>

      {/* Floating Scroll to Top Pill */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white/[0.1] backdrop-blur-md text-white hover:bg-[#FFC928] hover:text-[#07080A] text-xs font-sans font-semibold shadow-lg transition-all duration-200 cursor-pointer border border-white/20"
          aria-label="Back to Top"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>Top</span>
        </button>
      )}
    </div>
  );
}
