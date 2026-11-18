"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Sparkles, Quote } from "lucide-react";

export interface FlipbookPage {
  quote: string;
  name: string;
  image?: string | null;
}

export interface StorytellingFlipbookProps {
  heading?: string;
  pages?: FlipbookPage[];
  autoPlay?: boolean;
  autoPlayIntervalMs?: number;
  className?: string;
  id?: string;
}

export const DEFAULT_FLIPBOOK_PAGES: FlipbookPage[] = [
  {
    quote: "A mirror does not merely duplicate space; it sculpts light into a living atmosphere.",
    name: "Arvind Raman — Principal Designer",
  },
  {
    quote: "Precision laser-cutting gives acrylic the sharp silhouette of glass, with none of its fragility.",
    name: "Meera Sen — Studio Fabrication Lead",
  },
  {
    quote: "The convex curve bends reality into a cinematic frame where every room feels expansive.",
    name: "Rohan Varma — Optical Engineering",
  },
  {
    quote: "Pop culture reflects our collective memories back to us — bold, playful, and unapologetic.",
    name: "Anya Kapoor — Creative Art Director",
  },
  {
    quote: "We don't craft mirrors for blank walls; we build reflections for spaces meant to be felt.",
    name: "Kabir Nambiar — Architectural Craft",
  },
  {
    quote: "Space only becomes architecture when light decides to linger on the wall.",
    name: "Elena Vance — Interior Architect",
  },
];

export default function StorytellingFlipbook({
  heading = "VOICES OF THE CRAFT",
  pages = DEFAULT_FLIPBOOK_PAGES,
  autoPlay = true,
  autoPlayIntervalMs = 6000,
  className = "",
  id = "story",
}: StorytellingFlipbookProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const totalPages = pages.length;

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalPages);
  }, [totalPages]);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalPages) % totalPages);
  }, [totalPages]);

  useEffect(() => {
    if (!autoPlay || isPaused || totalPages <= 1) return;
    const interval = setInterval(nextSlide, autoPlayIntervalMs);
    return () => clearInterval(interval);
  }, [autoPlay, isPaused, nextSlide, autoPlayIntervalMs, totalPages]);

  const currentPage = pages[activeIndex] || pages[0];

  return (
    <section
      id={id}
      aria-label="Storytelling Showcase"
      className={`py-16 sm:py-24 lg:py-28 bg-[#0B0C0E] text-[#EDEBDD] border-t border-white/[0.08] relative overflow-hidden scroll-mt-20 ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-[#FFC928]/40 text-[11px] sm:text-xs font-sans text-[#FFC928] mb-4 shadow-xs font-medium tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
            <span>DESIGN PHILOSOPHY</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-normal tracking-tight text-[#EDEBDD]">
            {heading}
            <span className="text-[#FFC928]">.</span>
          </h2>
        </div>

        {/* Story Card Container */}
        <div className="relative bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] rounded-3xl p-6 sm:p-12 lg:p-16 shadow-[0_16px_48px_rgba(0,0,0,0.6)] text-center max-w-3xl mx-auto min-h-[260px] sm:min-h-[300px] flex flex-col justify-between items-center transition-all duration-300">
          <Quote className="w-8 h-8 sm:w-10 sm:h-10 text-[#FFC928]/60 mb-4" />

          {/* Quote Body */}
          <div className="flex-1 flex items-center justify-center">
            <p className="font-serif italic text-lg sm:text-2xl md:text-3xl text-[#EDEBDD] leading-relaxed max-w-2xl transition-opacity duration-300">
              &ldquo;{currentPage.quote}&rdquo;
            </p>
          </div>

          {/* Speaker Attribution */}
          <div className="mt-6 sm:mt-8">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-xs sm:text-sm font-sans font-medium text-[#FFC928] tracking-wider uppercase">
              {currentPage.name}
            </span>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between w-full mt-8 pt-6 border-t border-white/[0.08]">
            {/* Prev Button */}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous story"
              className="p-2 sm:p-2.5 rounded-full bg-white/[0.05] hover:bg-[#FFC928] hover:text-[#07080A] text-[#EDEBDD] border border-white/10 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Pagination Dots */}
            <div className="flex items-center gap-2">
              {pages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex
                      ? "w-8 bg-[#FFC928]"
                      : "w-2 bg-white/20 hover:bg-white/40"
                  }`}
                />
              ))}
            </div>

            {/* Next Button */}
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next story"
              className="p-2 sm:p-2.5 rounded-full bg-white/[0.05] hover:bg-[#FFC928] hover:text-[#07080A] text-[#EDEBDD] border border-white/10 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
