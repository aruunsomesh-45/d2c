"use client";

import React from "react";
import Link from "next/link";
import { ArrowDown } from "lucide-react";

export function VanteHero() {
  return (
    <section
      id="hero-track"
      className="relative w-full h-[75vh] sm:h-[85vh] lg:h-screen min-h-[460px] sm:min-h-[560px] lg:min-h-[640px] flex flex-col items-center justify-center overflow-hidden bg-[#07080A] text-white"
    >
      {/* Background Visual Image with Editorial Scrim */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden" suppressHydrationWarning>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-bg.jpg"
          alt="juzt mirrors convex reflection background"
          className="w-full h-full object-cover object-center scale-105 opacity-70"
          loading="eager"
          decoding="async"
          suppressHydrationWarning
        />
        {/* Deep contrast scrims in Noir Black */}
        <div className="absolute inset-0 bg-[#07080A]/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07080A] via-[#07080A]/40 to-[#07080A]/60" />
      </div>

      {/* Main Brand Headline (Center Axis) + Hero CTA */}
      <div className="relative z-20 flex flex-col items-center justify-center px-4 text-center max-w-full">
        <h1
          className="font-serif font-normal tracking-tight text-[clamp(32px,10vw,140px)] leading-[0.95] text-white drop-shadow-[0_4px_32px_rgba(0,0,0,0.95)] break-words select-none"
          aria-label="juzt mirrors"
        >
          juzt mirrors
        </h1>

        <div className="mt-8 sm:mt-10">
          <Link
            href="/collections/all"
            className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#FFC928] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFC928] text-[#07080A] px-7 py-3.5 sm:px-9 sm:py-4 rounded-full font-sans text-xs sm:text-sm font-bold tracking-wider uppercase transition-all duration-300 shadow-[0_0_30px_rgba(255,201,40,0.35)] border border-[#FFC928] hover:-translate-y-0.5 cursor-pointer backdrop-blur-md"
          >
            <span>DISCOVER COLLECTION</span>
            <ArrowDown className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
