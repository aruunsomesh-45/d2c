"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function ClosingBand() {
  return (
    <section
      aria-labelledby="closing-cta-heading"
      className="relative w-full bg-[#630000] text-[#EDEBDD] py-20 sm:py-28 lg:py-32 px-4 sm:px-8 text-center flex flex-col items-center justify-center overflow-hidden border-t border-[#EDEBDD]/20"
    >
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EDEBDD]/10 border border-[#EDEBDD]/20 text-[11px] sm:text-xs font-sans text-[#EDEBDD] mb-6 tracking-widest uppercase font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[#EDEBDD]" />
          <span>CURATE YOUR ROOM</span>
        </div>

        {/* Playfair Display Headline */}
        <h2
          id="closing-cta-heading"
          className="font-serif text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#EDEBDD] mb-4 sm:mb-6 max-w-3xl leading-tight"
        >
          Your space. Your mood. Your mirror<span className="text-[#EDEBDD]/70">.</span>
        </h2>

        {/* DM Sans Supporting Line */}
        <p className="font-sans text-base sm:text-xl text-[#EDEBDD]/85 max-w-2xl mx-auto mb-8 sm:mb-10 font-normal leading-relaxed">
          Find the piece that makes your corner feel like yours. Shatterproof acrylic design with damage-free adhesive pads delivered free across India.
        </p>

        {/* CTA Button */}
        <div>
          <Link
            href="/collections/all"
            className="group inline-flex items-center gap-3 px-8 sm:px-10 py-4 rounded-xl bg-[#EDEBDD] hover:bg-[#810100] text-[#630000] hover:text-[#EDEBDD] font-sans font-semibold text-sm sm:text-base tracking-wider uppercase transition-all duration-200 shadow-xl hover:shadow-2xl active:scale-[0.98]"
          >
            <span>Shop all mirrors</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
