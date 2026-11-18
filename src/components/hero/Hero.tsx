"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section
      aria-label="Welcome to JUST MIRRORS"
      className="relative w-full bg-[#EDEBDD] text-[#1B1717] pt-8 sm:pt-14 pb-14 sm:pb-20 lg:pb-24 px-4 sm:px-8 lg:px-14 overflow-hidden border-b border-[#C9C4B5]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Left Column: Editorial Headline & Conversion CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start z-10">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B1717]/5 border border-[#1B1717]/15 text-[11px] sm:text-xs font-sans text-[#810100] mb-5 tracking-widest uppercase font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#810100]" />
              <span>MIRRORS FOR YOUR KIND OF SPACE</span>
            </div>

            {/* H1 Headline (Playfair Display) */}
            <h1 className="font-serif text-[42px] sm:text-[54px] lg:text-[68px] leading-[1.02] tracking-tight text-[#1B1717] font-semibold mb-5 sm:mb-6">
              Make your room look like you<span className="text-[#810100]">.</span>
            </h1>

            {/* Supporting Copy (DM Sans) */}
            <p className="font-sans text-base sm:text-lg text-[#5D5552] leading-relaxed max-w-xl mb-8 sm:mb-10 font-normal">
              Expressive acrylic mirrors for corners that deserve a little more character. Shatterproof, featherlight, and crafted to turn ordinary walls into personal, Pinterest-worthy spaces.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
              {/* Primary CTA (Cherry Red -> Maroon on hover) */}
              <Link
                href="/collections/all"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 sm:py-4 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-sans font-semibold text-sm sm:text-[15px] tracking-wide transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] min-h-[48px]"
              >
                <span>Shop all mirrors</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {/* Secondary CTA (Noir Black outline) */}
              <Link
                href="#collections"
                className="inline-flex items-center justify-center px-6 py-3.5 sm:py-4 rounded-xl bg-transparent hover:bg-[#1B1717] text-[#1B1717] hover:text-[#EDEBDD] border border-[#1B1717] font-sans font-semibold text-sm sm:text-[15px] tracking-wide transition-all duration-200 active:scale-[0.98] min-h-[48px]"
              >
                <span>Find your style</span>
              </Link>
            </div>

            {/* Trust highlights under CTA */}
            <div className="mt-8 pt-6 border-t border-[#C9C4B5] w-full grid grid-cols-3 gap-2 text-left">
              <div>
                <p className="font-serif text-lg sm:text-xl font-bold text-[#1B1717]">100%</p>
                <p className="font-sans text-[11px] sm:text-xs text-[#5D5552]">Shatterproof Acrylic</p>
              </div>
              <div>
                <p className="font-serif text-lg sm:text-xl font-bold text-[#1B1717]">No Drill</p>
                <p className="font-sans text-[11px] sm:text-xs text-[#5D5552]">Adhesive Mounting</p>
              </div>
              <div>
                <p className="font-serif text-lg sm:text-xl font-bold text-[#1B1717]">Free Ship</p>
                <p className="font-sans text-[11px] sm:text-xs text-[#5D5552]">Pan-India Express</p>
              </div>
            </div>
          </div>

          {/* Right Column: High-Quality In-Room Lifestyle Media */}
          <div className="lg:col-span-6 relative">
            <div className="relative w-full aspect-[4/5] sm:aspect-[5/5] lg:aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border border-[#C9C4B5]/60 bg-[#F5F3E9]">
              <Image
                src="/images/hero/hero-convex-bookstore.jpg"
                alt="Convex acrylic mirror styled in a contemporary aesthetic room corner"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />

              {/* Subtle ambient gradient overlay at bottom */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B1717]/60 via-transparent to-transparent pointer-events-none" />

              {/* Featured In-Room Floating Tag */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 p-4 rounded-xl bg-[#EDEBDD]/95 backdrop-blur-md border border-[#C9C4B5] shadow-lg flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-[#810100] font-bold block">
                    FEATURED STATEMENT PIECE
                  </span>
                  <p className="font-serif text-sm sm:text-base font-semibold text-[#1B1717]">
                    Black Dome Convex Mirror [16in]
                  </p>
                  <p className="font-sans text-xs text-[#5D5552]">
                    ₹1,299 • Matte Black Rim
                  </p>
                </div>
                <Link
                  href="/products/black-dome-mirror"
                  className="px-3.5 py-2 rounded-lg bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-sans text-xs font-semibold tracking-wider transition-colors shrink-0"
                >
                  View
                </Link>
              </div>
            </div>

            {/* Decorative accent stamp badge */}
            <div className="hidden sm:flex absolute -top-4 -right-4 w-20 h-20 rounded-full bg-[#810100] text-[#EDEBDD] flex-col items-center justify-center p-2 shadow-xl border-2 border-[#EDEBDD] rotate-12 select-none">
              <span className="font-sans text-[9px] font-bold tracking-widest uppercase text-center leading-tight">
                STUDIO CRAFT
              </span>
              <span className="font-serif italic text-xs font-bold">2026</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
