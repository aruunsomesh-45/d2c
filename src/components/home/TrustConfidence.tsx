"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Sparkles, Truck, Layers, Wrench, Eye } from "lucide-react";

interface TrustPoint {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
}

const TRUST_POINTS: TrustPoint[] = [
  {
    icon: <ShieldCheck className="w-6 h-6 text-[#810100]" />,
    title: "100% Shatterproof Acrylic",
    subtitle: "10x to 17x more impact tolerant than glass",
    description: "Will never shatter into dangerous sharp shards. Featherlight and completely safe for dorms, rental walls, and high-traffic corners.",
  },
  {
    icon: <Wrench className="w-6 h-6 text-[#810100]" />,
    title: "Damage-Free Wall Mounting",
    subtitle: "Heavy-duty adhesive pads included",
    description: "Mounts firmly to smooth drywall, tile, or wood without drills, screws, or wall damage. Perfect for renters who want zero deposit penalties.",
  },
  {
    icon: <Eye className="w-6 h-6 text-[#810100]" />,
    title: "Honest Optical Performance",
    subtitle: "True reflection on rigid flat surfaces",
    description: "Because acrylic is naturally flexible, mount flat against a smooth wall surface to prevent warp. Delivers brilliant, crisp clarity for daily styling.",
  },
  {
    icon: <Truck className="w-6 h-6 text-[#810100]" />,
    title: "Custom Foam-Cased Transit",
    subtitle: "100% transit damage replacement",
    description: "Every mirror is encased in custom die-cut high-density foam and protective peel-off film. If your mirror arrives with transit damage, we replace it immediately.",
  },
  {
    icon: <Layers className="w-6 h-6 text-[#810100]" />,
    title: "Precision Laser Polish",
    subtitle: "Smooth, tactile matte & gloss rims",
    description: "Crafted on high-precision CO2 laser cutters in Bengaluru with edge-bevelled finishing that feels smooth and premium to the touch.",
  },
  {
    icon: <Sparkles className="w-6 h-6 text-[#810100]" />,
    title: "Clear Sizing & Transparency",
    subtitle: "12in, 16in, 18in standard dimensions",
    description: "Accurate metric and imperial specs on every product page so you know exactly how it will balance against your desk, bed, or vanity.",
  },
];

export function TrustConfidence() {
  return (
    <section
      aria-label="Trust and Product Facts"
      className="py-14 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-14 bg-[#F5F3E9] text-[#1B1717] border-b border-[#C9C4B5]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1717]/5 border border-[#1B1717]/15 text-[11px] sm:text-xs font-sans text-[#810100] mb-3 tracking-widest uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#810100]" />
            <span>HONEST CRAFT &amp; SPECIFICATIONS</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B1717]">
            Built with Intention. Delivered with Care<span className="text-[#810100]">.</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#5D5552] mt-3 font-normal max-w-2xl mx-auto">
            Everything you need to know about our optical acrylic mirrors before they reach your doorstep — transparent materials, mounting guidelines, and transit guarantees.
          </p>
        </div>

        {/* 6-Grid Trust Points */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {TRUST_POINTS.map((pt, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-7 rounded-2xl bg-[#EDEBDD] border border-[#C9C4B5] shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#810100]/10 border border-[#810100]/20 flex items-center justify-center mb-4">
                  {pt.icon}
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1B1717]">
                  {pt.title}
                </h3>
                <p className="font-sans text-xs font-semibold text-[#810100] uppercase tracking-wider mt-1">
                  {pt.subtitle}
                </p>
                <p className="font-sans text-xs sm:text-sm text-[#5D5552] mt-2.5 leading-relaxed font-normal">
                  {pt.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Reassurance Banner */}
        <div className="mt-10 sm:mt-12 p-5 sm:p-6 rounded-2xl bg-[#EDEBDD] border border-[#C9C4B5] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#810100] text-[#EDEBDD] flex items-center justify-center font-serif font-bold text-lg shrink-0">
              ?
            </div>
            <div>
              <p className="font-serif text-base font-semibold text-[#1B1717]">
                Have a question about mounting or custom sizes?
              </p>
              <p className="font-sans text-xs text-[#5D5552]">
                Check our detailed Mounting Guide &amp; FAQs, or speak directly with our studio concierge.
              </p>
            </div>
          </div>
          <Link
            href="/#faq"
            className="px-5 py-2.5 rounded-xl bg-transparent hover:bg-[#1B1717] text-[#1B1717] hover:text-[#EDEBDD] border border-[#1B1717] font-sans text-xs font-semibold tracking-wider transition-colors shrink-0"
          >
            Read Mounting FAQs
          </Link>
        </div>
      </div>
    </section>
  );
}
