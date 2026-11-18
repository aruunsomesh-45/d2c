"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, ArrowRight, Palette, Sliders, ShieldCheck } from "lucide-react";

export function PersonalisationFeature() {
  return (
    <section
      aria-label="Personalisation & Themed Mirrors"
      className="py-14 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-14 bg-[#EDEBDD] text-[#1B1717] border-b border-[#C9C4B5]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Left Column: Visual Curation */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-[#C9C4B5] bg-[#F5F3E9] shadow-lg">
              <Image
                src="/images/editorial-red.jpg"
                alt="Bespoke acrylic mirror crafting and laser vector details"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B1717]/60 via-transparent to-transparent pointer-events-none" />

              {/* Floating Commission Card */}
              <div className="absolute bottom-5 left-5 right-5 p-4 sm:p-5 rounded-2xl bg-[#EDEBDD]/95 backdrop-blur-md border border-[#C9C4B5] shadow-xl">
                <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#810100] uppercase mb-1">
                  <span>ATELIER COMMISSIONS</span>
                  <span>STARTS AT ₹1,499</span>
                </div>
                <h4 className="font-serif text-base sm:text-lg font-bold text-[#1B1717]">
                  Custom Silhouette &amp; Code Mirrors
                </h4>
                <p className="font-sans text-xs text-[#5D5552] mt-1 leading-relaxed">
                  24h digital 3D vector proof • Laser precision acrylic cutting • Choice of clear, tinted, or frosted rims.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Identity & Customisation Story */}
          <div className="lg:col-span-6 flex flex-col items-start space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B1717]/5 border border-[#1B1717]/15 text-[11px] sm:text-xs font-sans text-[#810100] tracking-widest uppercase font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#810100]" />
              <span>IDENTITY &amp; PERSONALISATION</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B1717] leading-tight">
              Your Space Should Look Like You<span className="text-[#810100]">.</span>
            </h2>

            <p className="font-sans text-base text-[#5D5552] leading-relaxed font-normal">
              Whether you are passionate about a specific musical era, wanting a custom quote or soundwave etched, or curating a distinct pop aesthetic for your wall — our Bengaluru atelier brings custom sketches to life in optical-grade acrylic.
            </p>

            {/* Split Comparison: Ready Themed vs Made-to-Order */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full pt-2">
              {/* Ready-to-Buy Themed */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F5F3E9] border border-[#C9C4B5]">
                <div className="flex items-center gap-2 text-[#810100] font-sans text-xs uppercase font-bold tracking-wider mb-2">
                  <Palette className="w-4 h-4 text-[#810100]" />
                  <span>Themed Editions</span>
                </div>
                <p className="font-serif text-base font-semibold text-[#1B1717]">Ready-to-Ship Designs</p>
                <p className="font-sans text-xs text-[#5D5552] mt-1.5 leading-relaxed">
                  Curated pop-culture silhouettes, fluid waves, and contemporary motifs in standard sizes ready for immediate dispatch.
                </p>
                <Link
                  href="/collections/pop-culture"
                  className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#810100] hover:underline mt-3"
                >
                  <span>Browse themed mirrors</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Made-to-Order Bespoke */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F5F3E9] border border-[#C9C4B5]">
                <div className="flex items-center gap-2 text-[#810100] font-sans text-xs uppercase font-bold tracking-wider mb-2">
                  <Sliders className="w-4 h-4 text-[#810100]" />
                  <span>Custom Commissions</span>
                </div>
                <p className="font-serif text-base font-semibold text-[#1B1717]">Made to Your Sketch</p>
                <p className="font-sans text-xs text-[#5D5552] mt-1.5 leading-relaxed">
                  Upload your vector, logo, wedding guestbook layout, or room dimensions (12&quot; to 72&quot;) for a custom proposal within 24 hours.
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#810100] hover:underline mt-3"
                >
                  <span>Start custom commission</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Verification note */}
            <div className="flex items-center gap-2 text-xs font-sans text-[#5D5552] pt-2">
              <ShieldCheck className="w-4 h-4 text-[#810100] shrink-0" />
              <span>Independent original designs crafted in-house. Transparent pricing with zero surprise charges.</span>
            </div>

            {/* CTA Button */}
            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 sm:py-4 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-sans font-semibold text-sm tracking-wide transition-colors shadow-sm"
              >
                <span>Explore custom designs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
