"use client";

import React from "react";

export function CrewHeading() {
  return (
    <header className="flex flex-col items-start text-left max-w-4xl mb-12 sm:mb-16 lg:mb-24">
      {/* Small Outlined Ellipse Badge (slightly rotated) */}
      <div
        aria-hidden="true"
        className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-[#810100]/30 bg-[#810100]/5 backdrop-blur-md flex items-center justify-center transform -rotate-12 mb-4 select-none shadow-[0_4px_12px_rgba(129,1,0,0.06)]"
      >
        <span className="font-barlow-condensed font-bold text-xs sm:text-sm tracking-widest text-[#810100] uppercase">
          JM
        </span>
      </div>

      {/* One-Line Serif Intro */}
      <p className="font-instrument-serif italic text-xl sm:text-2xl text-[#810100] mb-2 sm:mb-3">
        The minds behind every surface, curve, and reflection
      </p>

      {/* Very Large Condensed Uppercase Headline (clamp up to about 120px, line-height about 0.9) */}
      <h2
        id="crew-title"
        className="font-barlow-condensed font-black uppercase text-[clamp(2.75rem,7.5vw,7.5rem)] leading-[0.9] tracking-[-0.035em] text-[#810100] select-none"
        style={{ lineHeight: "0.9" }}
      >
        MEET THE ATELIER<span className="text-[#810100]">.</span>
      </h2>
    </header>
  );
}
