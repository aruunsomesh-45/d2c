"use client";

import React from "react";
import Image from "next/image";
import { TESTIMONIALS } from "@/lib/mockData";
import { Star, BadgeCheck } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

export function SeenInTheWild() {
  return (
    <section id="reviews" className="py-24 bg-neutral-950 text-white border-t border-neutral-900 overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-mono text-amber-400 mb-3">
            <InstagramIcon className="w-3.5 h-3.5" />
            <span>#SEENINTHEWILD</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-black tracking-tight">
            Loved in 10,000+ Indian Homes<span className="text-amber-400">.</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base mt-4 font-sans font-light">
            Tag <span className="text-white font-mono">@juztmirrors</span> to be featured in our monthly creator spotlight.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="bg-neutral-900/40 rounded-2xl border border-neutral-800/80 p-5 flex flex-col justify-between hover:border-neutral-600 transition-all duration-300"
            >
              <div>
                {/* Photo & Handle */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border border-neutral-700">
                    <Image
                      src={t.image}
                      alt={t.customerName}
                      fill
                      sizes="48px"
                      suppressHydrationWarning
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-white text-xs font-semibold">{t.customerName}</span>
                      <BadgeCheck className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <span className="text-neutral-400 text-[11px] font-mono">{t.handle}</span>
                  </div>
                </div>

                {/* Rating Stars */}
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-neutral-300 text-xs leading-relaxed italic">
                  "{t.review}"
                </p>
              </div>

              {/* Verified Product Tag */}
              <div className="mt-6 pt-3 border-t border-neutral-800/60 flex items-center justify-between text-[11px] font-mono">
                <span className="text-neutral-400 truncate">{t.productTitle}</span>
                <span className="text-neutral-500 shrink-0">{t.location}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
