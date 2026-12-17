"use client";

import React from "react";
import Image from "next/image";
import { FooterColumns } from "./FooterColumns";
import { FooterLegalLinks } from "./FooterLegalLinks";
import { AnimatedBrandWordmark } from "./AnimatedBrandWordmark";
import { FooterNewsletter } from "./FooterNewsletter";

export function MainFooter() {
  return (
    <footer className="w-full bg-[#1B1717] text-[#EDEBDD] border-t border-[#EDEBDD]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        {/* 1. Logo and Tagline */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 sm:pb-8 border-b border-[#EDEBDD]/15">
          <div className="flex items-center gap-3.5">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-md ring-1 ring-[#EDEBDD]/15 bg-[#1B1717] shrink-0">
              <Image
                src="/icon.png"
                alt="JuztMirrors emblem"
                fill
                sizes="48px"
                className="object-cover scale-[1.28]"
                suppressHydrationWarning
              />
            </div>
            <span className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight inline-flex items-baseline text-[#EDEBDD]">
              <span>juztmirrors</span>
              <span className="text-[#810100]">.</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#EDEBDD]/80 font-sans max-w-lg leading-relaxed">
            Shatterproof optical-grade cast acrylic mirrors and 180° convex selfie mirrors, cut and finished by our studio in Chennai.
          </p>
        </div>

        {/* 1b. Newsletter and voucher signup */}
        <FooterNewsletter />

        {/* 2. Link Columns */}
        <FooterColumns />

        {/* 3. Legal Row */}
        <FooterLegalLinks />
      </div>

      {/* 5. Clean Brand Wordmark */}
      <AnimatedBrandWordmark />
    </footer>
  );
}
