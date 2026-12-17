"use client";

import React from "react";
import Link from "next/link";

export function AnimatedBrandWordmark() {
  return (
    <div
      className="w-full bg-[#1B1717] border-t border-[#EDEBDD]/15 overflow-hidden select-none py-4 sm:py-6 relative flex items-center justify-center pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))]"
      aria-label="JuztMirrors Brand Wordmark"
    >
      <Link
        href="/"
        className="block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#810100] cursor-pointer group text-center relative z-10"
      >
        <div
          className="w-full text-center font-serif uppercase text-[#EDEBDD]/90 group-hover:text-[#EDEBDD] transition-colors duration-300"
          style={{
            fontSize: "clamp(48px, 11vw, 180px)",
            fontWeight: "600",
            letterSpacing: "-0.03em",
            lineHeight: "0.9",
          }}
        >
          JUZTMIRRORS
        </div>
      </Link>
    </div>
  );
}
