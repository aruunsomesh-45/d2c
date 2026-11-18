"use client";

import React from "react";

interface StickerProps {
  type: "green-label" | "pink-circle";
  className?: string;
}

export function Sticker({ type, className = "" }: StickerProps) {
  if (type === "green-label") {
    return (
      <aside
        aria-hidden="true"
        className={`pointer-events-none select-none z-20 transform rotate-[7deg] inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EDEBDD] text-[#810100] font-barlow-condensed font-bold text-xs sm:text-sm uppercase tracking-widest shadow-lg border border-[#810100]/30 ${className}`}
      >
        <span className="w-2 h-2 rounded-full bg-[#810100] animate-pulse" />
        <span className="text-[#810100]">STUDIO ATELIER // 2026</span>
      </aside>
    );
  }

  return (
    <aside
      aria-hidden="true"
      className={`pointer-events-none select-none z-20 transform -rotate-[12deg] w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#EDEBDD] text-[#810100] flex flex-col items-center justify-center p-2 shadow-xl border-2 border-dashed border-[#810100]/60 ${className}`}
    >
      <span className="font-barlow-condensed font-bold text-[10px] sm:text-[11px] leading-tight tracking-wider uppercase text-center text-[#810100]">
        100% SHATTER
      </span>
      <span className="font-serif italic text-[11px] sm:text-[12px] leading-tight text-[#810100]">
        Proof
      </span>
    </aside>
  );
}
