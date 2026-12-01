"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, ShieldCheck, Printer, ArrowUp } from "lucide-react";
import { PolicySidebar } from "./PolicySidebar";
import { PolicyMobileToc } from "./PolicyMobileToc";
import { PolicyContact } from "./PolicyContact";
import { RelatedPolicies } from "./RelatedPolicies";

export interface TocItem {
  id: string;
  title: string;
}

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
    <div className="min-h-screen bg-[#EDEBDD] text-[#1B1717] pt-6 pb-20 selection:bg-[#810100] selection:text-[#EDEBDD] font-sans">
      {/* Top Breadcrumb & Metadata Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-sans text-[#5D5552] mb-6">
          <Link href="/" className="hover:text-[#810100] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-[#5D5552]" />
          <span className="text-[#5D5552]">Legal Documentation</span>
          <ChevronRight className="w-3 h-3 text-[#5D5552]" />
          <span className="text-[#1B1717] font-medium">{title}</span>
        </nav>

        <div className="max-w-4xl">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-normal tracking-tight text-[#1B1717] mb-3 leading-tight">
            {title}
          </h1>

          <p className="font-sans text-sm sm:text-base text-[#5D5552] leading-relaxed max-w-3xl mb-6">
            {subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5]/70 text-xs font-sans text-[#5D5552]">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <span><strong className="text-[#1B1717]">Effective Date:</strong> {effectiveDate}</span>
              <span><strong className="text-[#1B1717]">Last Updated:</strong> {lastUpdated}</span>
              <span><strong className="text-[#1B1717]">Jurisdiction:</strong> Republic of India</span>
            </div>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 text-[#1B1717] hover:text-[#810100] font-sans font-medium transition-colors cursor-pointer"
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
          <main className="flex-1 min-w-0 bg-[#F5F3E9] p-6 sm:p-10 lg:p-14 rounded-2xl border border-[#C9C4B5]/70 shadow-xs">
            <article className="max-w-none text-[#1B1717] font-sans [&_a]:text-[#810100] [&_a]:underline-offset-4 [&_a:hover]:underline [&_h2]:scroll-mt-28 [&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:font-serif [&_h2]:font-normal [&_h2]:text-[#1B1717] [&_h2]:border-b [&_h2]:border-[#C9C4B5]/60 [&_h2]:pb-2.5 [&_h2]:pt-2 [&_h3]:text-sm sm:[&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#1B1717] [&_strong]:text-[#1B1717] [&_code]:bg-[#EDEBDD] [&_code]:text-[#810100] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-xs [&_code]:text-xs">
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
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#1B1717] text-[#EDEBDD] hover:bg-[#810100] text-xs font-sans font-semibold shadow-lg transition-all duration-200 cursor-pointer border border-[#1B1717]"
          aria-label="Back to Top"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>Top</span>
        </button>
      )}
    </div>
  );
}
