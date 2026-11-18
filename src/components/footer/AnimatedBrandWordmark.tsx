"use client";

import React from "react";
import Link from "next/link";

export function AnimatedBrandWordmark() {
  return (
    <div
      className="w-full bg-[#0D0E10] border-t border-neutral-800/80 overflow-hidden select-none py-4 sm:py-6 relative flex items-center justify-center pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))]"
      aria-label="JuztMirrors Brand Wordmark"
    >
      <Link
        href="/"
        className="block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC928] cursor-pointer group text-center relative z-10"
      >
        <div
          className="w-full text-center font-sans uppercase text-[#FFC928] transition-colors duration-300 group-hover:text-[#EDEBDD]"
          style={{
            fontSize: "clamp(48px, 11vw, 180px)",
            fontWeight: "700",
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
