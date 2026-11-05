"use client";

import React from "react";
import Image from "next/image";
import { Check, X, Shield, Sparkles, Feather, Hammer } from "lucide-react";

export function BrandStory() {
  return (
    <section id="story" className="py-24 bg-[#f9f5ea] text-[#141414] border-t border-[#e5e0cb] overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Intro Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fefff5] border border-[#e5e0cb] text-xs font-mono text-[#736e4e] shadow-sm font-medium">
              <Sparkles className="w-3.5 h-3.5 text-[#660707]" />
              <span>THE JUZTMIRRORS PHILOSOPHY</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-serif font-black tracking-tight leading-tight text-[#141414]">
              Mirrors were boring<span className="text-[#660707]">.</span> <br />
              So we turned them into art.
            </h2>

            <p className="text-[#3a392d] text-sm sm:text-base leading-relaxed font-sans font-light">
              For decades, wall mirrors were heavy, dangerous sheets of glass trapped in dusty wooden frames.
              If you moved apartments, they shattered. If you tried hanging them on drywall, they tore off anchors.
            </p>

            <p className="text-[#3a392d] text-sm sm:text-base leading-relaxed font-sans font-light">
              <strong className="text-[#141414] font-medium">juztmirrors.</strong> was engineered to break that mold.
              Using aerospace-grade cast acrylic, diamond laser cutters, and UV-stabilized reflective coatings,
              we build contemporary mirrors that are 5x lighter, 100% shatterproof, and sculpted into pop-culture,
              traffic-convex, and fluid organic contours.
            </p>

            {/* Quick Spec Highlights */}
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-[#fefff5] rounded-xl text-[#660707] border border-[#e5e0cb] shadow-xs">
                  <Feather className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#141414] font-bold">Ultra Lightweight</h4>
                  <p className="text-[#736e4e] text-xs mt-1">Hang securely with adhesive strips without drilling walls.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-[#fefff5] rounded-xl text-[#736e4e] border border-[#e5e0cb] shadow-xs">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#141414] font-bold">Zero Shatter Risk</h4>
                  <p className="text-[#736e4e] text-xs mt-1">Safe for children, pets, high-traffic corridors, and studios.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Side Media & Comparison */}
          <div className="relative">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-[#e5e0cb] shadow-xl">
              <Image
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80"
                alt="Architectural acrylic mirror craftsmanship"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                suppressHydrationWarning
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/70 via-transparent to-transparent opacity-80" />

              {/* Floating Stat Card */}
              <div className="absolute bottom-6 left-6 right-6 p-6 bg-[#fefff5]/95 backdrop-blur-md rounded-xl border border-[#e5e0cb] shadow-lg">
                <h4 className="font-mono text-xs uppercase tracking-widest text-[#660707] mb-2 font-bold">Technical Specification</h4>
                <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                  <div>
                    <span className="text-[#736e4e] block">Thickness:</span>
                    <span className="text-[#141414] font-bold">3.0mm – 4.0mm Cast</span>
                  </div>
                  <div>
                    <span className="text-[#736e4e] block">Reflective Index:</span>
                    <span className="text-[#141414] font-bold">92% Optical Clarity</span>
                  </div>
                  <div>
                    <span className="text-[#736e4e] block">Impact Resistance:</span>
                    <span className="text-[#141414] font-bold">17x Glass Standard</span>
                  </div>
                  <div>
                    <span className="text-[#736e4e] block">Edge Finish:</span>
                    <span className="text-[#141414] font-bold">Diamond Beveled</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Head-to-Head Comparison Table */}
        <div className="mt-20 bg-[#fefff5] rounded-2xl border border-[#e5e0cb] shadow-sm p-8 sm:p-10">
          <h3 className="font-serif text-2xl font-bold text-center mb-8 text-[#141414]">
            Why Cast Acrylic Outperforms Traditional Glass
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#e5e0cb] text-[#736e4e] uppercase tracking-wider">
                  <th className="pb-4">Feature</th>
                  <th className="pb-4 text-[#660707] font-bold">juztmirrors Cast Acrylic</th>
                  <th className="pb-4 text-[#736e4e]">Traditional Glass Mirrors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e0cb]/60">
                <tr>
                  <td className="py-4 text-[#141414] font-sans font-medium">Shatter Resistance</td>
                  <td className="py-4 text-[#660707] font-semibold flex items-center gap-2">
                    <Check className="w-4 h-4 shrink-0 text-[#660707]" />
                    <span>Virtually unbreakable upon drop</span>
                  </td>
                  <td className="py-4 text-[#736e4e] flex items-center gap-2">
                    <X className="w-4 h-4 shrink-0 opacity-60" />
                    <span>Catastrophic shards & injury hazard</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-4 text-[#141414] font-sans font-medium">Weight & Mounting</td>
                  <td className="py-4 text-[#660707] font-semibold flex items-center gap-2">
                    <Check className="w-4 h-4 shrink-0 text-[#660707]" />
                    <span>50% lighter • Mount with peel-and-stick strips</span>
                  </td>
                  <td className="py-4 text-[#736e4e] flex items-center gap-2">
                    <X className="w-4 h-4 shrink-0 opacity-60" />
                    <span>Heavy • Requires drilling and wall anchors</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-4 text-[#141414] font-sans font-medium">Transit Damage Rate</td>
                  <td className="py-4 text-[#660707] font-semibold flex items-center gap-2">
                    <Check className="w-4 h-4 shrink-0 text-[#660707]" />
                    <span>&lt;0.5% with free replacement warranty</span>
                  </td>
                  <td className="py-4 text-[#736e4e] flex items-center gap-2">
                    <X className="w-4 h-4 shrink-0 opacity-60" />
                    <span>15–25% breakage rate during shipping</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-4 text-[#141414] font-sans font-medium">Shape Customization</td>
                  <td className="py-4 text-[#660707] font-semibold flex items-center gap-2">
                    <Check className="w-4 h-4 shrink-0 text-[#660707]" />
                    <span>Micro-laser contoured to any pop silhouette</span>
                  </td>
                  <td className="py-4 text-[#736e4e] flex items-center gap-2">
                    <X className="w-4 h-4 shrink-0 opacity-60" />
                    <span>Restricted to rigid rectangular cuts</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
