"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FaqAccordion() {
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
      q: "How do I hang a JuztMirrors mirror without drilling into rented walls?",
      a: "Every mirror ships with heavy-duty mounting strips included in the box. Wipe your wall clean and dry, press the mirror firmly for 30 seconds on painted drywall, tile, wood, or laminate, and you're done—zero nails, holes, or wall damage.",
    },
    {
      q: "Are acrylic mirrors really shatterproof and how does the reflection look?",
      a: "Yes. We cut every piece from optical-grade cast acrylic, which is featherlight and up to 17× more impact-resistant than glass—it won't shatter into sharp shards. For the cleanest flat-mirror reflection, mount it smoothly against a flat wall or backing board, and peel off the protective film only after hanging.",
    },
    {
      q: "How do I clean an acrylic mirror without scratching or fogging it?",
      a: "Use the microfibre cloth we include with plain lukewarm water or a drop of mild dish soap. Avoid ammonia or alcohol glass sprays (such as Colin) and paper towels—they dull acrylic over time.",
    },
    {
      q: "What makes a 180° convex mirror different from a regular wall mirror?",
      a: "Our convex dome mirrors curve outward for a wide-angle fisheye reflection that pulls your entire room and outfit into frame—ideal for room corners, outfit checks, and mirror selfies.",
    },
    {
      q: "Can I order a custom quote mirror, logo, or different size?",
      a: "Yes. Send us your quote, logo, sketch, or size requirement (from compact 12\" accents to 72\" statement pieces) on the contact form or WhatsApp, and our Chennai studio will reply with a mockup and price within 24 hours.",
    },
    {
      q: "What if my mirror arrives scratched or damaged in transit?",
      a: "Every order is covered by our 100% Free Transit Replacement Guarantee. Share unboxing photos within 48 hours of delivery on email or WhatsApp, and we ship a brand-new replacement at zero cost.",
    },
    {
      q: "How long does delivery take across India?",
      a: "Standard catalog mirrors dispatch from Chennai within 1–2 business days (custom pieces in 3–5 days), and free express shipping reaches metro cities in 2–4 business days and other PIN codes in 4–7 business days.",
    },
  ];

  return (
    <section id="faq" className="py-14 sm:py-20 lg:py-24 bg-[#EDEBDD] text-[#1B1717] border-b border-[#C9C4B5] scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-semibold tracking-tight text-[#1B1717]">
            Frequently Asked Questions
          </h2>
        </div>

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
