"use client";

import React from "react";
import Image from "next/image";
import { FooterColumns } from "./FooterColumns";
import { FooterNewsletter } from "./FooterNewsletter";
import { FooterLegalLinks } from "./FooterLegalLinks";
import { AnimatedBrandWordmark } from "./AnimatedBrandWordmark";

export function MainFooter() {
  return (
    <footer className="w-full bg-[#0B0C0E] text-[#EDEBDD] border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        {/* 1. Logo and Tagline */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 sm:pb-8 border-b border-neutral-800/80">
          <div className="flex items-center gap-3.5">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-md ring-1 ring-neutral-700 bg-neutral-900 shrink-0">
              <Image
                src="/icon.png"
                alt="JuztMirrors emblem"
                fill
                sizes="48px"
                className="object-cover scale-[1.28]"
                suppressHydrationWarning
              />
            </div>
            <span className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight inline-flex items-baseline">
              <span className="text-glassy">juztmirrors</span>
              <span className="text-[#810100] drop-shadow-[0_0_8px_rgba(129,1,0,0.6)]">.</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#EDEBDD]/80 font-sans max-w-lg leading-relaxed">
            Handcrafted optical-grade cast acrylic mirrors &amp; wide-angle convex selfie lenses. Precision laser-crafted in Bengaluru, India.
          </p>
        </div>

        {/* 2. Link Columns */}
        <FooterColumns />

        {/* 3. Subscribe Field */}
        <div className="border-t border-neutral-800/80 py-4 sm:py-6">
          <FooterNewsletter />
        </div>

        {/* 4. Legal Row */}
        <FooterLegalLinks />
      </div>

      {/* 5. Clean Brand Wordmark */}
      <AnimatedBrandWordmark />
    </footer>
  );
}
