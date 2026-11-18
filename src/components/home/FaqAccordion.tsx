"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

export function FaqAccordion() {
  // Allow independent toggling of questions
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set([0]));

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const faqs = [
    {
      q: "Why does an acrylic mirror distort, and how can distortion be prevented during installation?",
      a: "Because acrylic is flexible, any slight curve or unevenness in the wall causes a \"funhouse mirror\" warp. To prevent distortion, choose a thicker sheet (like 3 mm to 6 mm) and mount it flat against a completely smooth, rigid substrate such as MDF or plywood.",
    },
    {
      q: "Is an acrylic mirror truly shatterproof and safe for child-friendly or high-traffic spaces?",
      a: "Acrylic is highly impact-resistant and up to 10 to 17 times more impact-tolerant than standard glass. It does not shatter into dangerous, sharp shards, making it ideal for daycares, schools, gyms, and commercial fitness centers.",
    },
    {
      q: "How should acrylic mirrors be cleaned without scratching or clouding the surface?",
      a: "Never use ammonia-based window sprays (like Windex or standard glass cleaners), alcohol, or paper towels, which cause micro-scratches. Use a clean microfiber cloth with lukewarm water and mild dish soap, or dedicated plastic polishes (such as Novus or Brillianize).",
    },
    {
      q: "What thickness should be selected for full-length wall mirrors versus small crafts?",
      a: "For small crafts, signage, and laser-cut lettering, 1 mm to 2 mm sheets are lightweight and easy to process. For larger wall installations, gym panels, or public facilities, choose 3 mm to 6 mm sheets to maintain a flat, premium reflection.",
    },
    {
      q: "How do convex mirrors improve safety in parking lots, warehouses, and blind intersections?",
      a: "A convex mirror features an outward-curving surface that extends the viewing angle (typically up to 160°). This eliminates blind spots and lets drivers, pedestrians, and forklift operators see approaching traffic before turning corners.",
    },
    {
      q: "What is the difference between acrylic and polycarbonate lenses for convex security mirrors?",
      a: "Acrylic convex mirrors offer superior optical clarity and natural UV stability for indoor retail or standard outdoor use. Polycarbonate convex mirrors offer virtually unbreakable impact resistance, making them ideal for heavy industrial loading docks or areas prone to vandalism.",
    },
    {
      q: "How do I determine the correct convex mirror size for my viewing distance?",
      a: "A practical industry guideline is approximately 1 inch of mirror diameter for every 1 foot of viewing distance. For example, a 16-to-18-inch mirror covers viewing areas up to 15–20 feet away (hallways/small shops), while a 26-to-36-inch mirror is best suited for driveway exits or large warehouse intersections.",
    },
  ];

  return (
    <section id="faq" className="py-14 sm:py-20 lg:py-24 bg-[#EDEBDD] text-[#1B1717] border-b border-[#C9C4B5] scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1717]/5 border border-[#1B1717]/15 text-[11px] sm:text-xs font-sans text-[#810100] mb-3 tracking-widest uppercase font-semibold">
            <HelpCircle className="w-3.5 h-3.5 text-[#810100]" />
            <span>MOUNTING &amp; CARE GUIDE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-semibold tracking-tight text-[#1B1717]">
            Frequently Asked Questions<span className="text-[#810100]">.</span>
          </h2>
        </div>

        {/* Unified FAQ Accordion List */}
        <div className="space-y-3 sm:space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndices.has(idx);

            return (
              <div
                key={idx}
                className="bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5] overflow-hidden shadow-xs hover:border-[#810100]/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleItem(idx);
                  }}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-3 sm:gap-4 hover:bg-[#EDEBDD]/70 transition-colors cursor-pointer select-none"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${idx}`}
                >
                  <span className="text-sm sm:text-base font-sans font-medium text-[#1B1717] leading-snug">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 sm:w-5 sm:h-5 text-[#810100] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-answer-${idx}`}
                    className="px-4 pb-4 pt-1 sm:px-5 sm:pb-5 text-xs sm:text-sm text-[#5D5552] font-sans leading-relaxed border-t border-[#C9C4B5]/60 bg-[#EDEBDD]/40"
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
