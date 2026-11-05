"use client";

import React from "react";
import Image from "next/image";
import { TESTIMONIALS } from "@/lib/mockData";
import { Star, BadgeCheck } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

export function SeenInTheWild() {
  return (
    <section id="reviews" className="py-24 bg-[#f8f3dd] text-[#141414] border-t border-[#e5e0cb] overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#fefff5] border border-[#e5e0cb] text-xs font-mono text-[#736e4e] mb-3 shadow-sm font-medium">
            <InstagramIcon className="w-3.5 h-3.5 text-[#660707]" />
            <span>#SEENINTHEWILD</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-[#141414]">
            Loved in 10,000+ Indian Homes<span className="text-[#660707]">.</span>
          </h2>
          <p className="text-[#3a392d] text-sm sm:text-base mt-4 font-sans font-light">
            Tag <span className="text-[#141414] font-mono font-medium">@juztmirrors</span> to be featured in our monthly creator spotlight.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="bg-[#fefff5] rounded-2xl border border-[#e5e0cb] p-5 flex flex-col justify-between hover:border-[#141414]/40 shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <div>
                {/* Photo & Handle */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#e5e0cb] shadow-xs">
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
                      <span className="text-[#141414] text-xs font-semibold">{t.customerName}</span>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#660707]" />
                    </div>
                    <span className="text-[#736e4e] text-[11px] font-mono">{t.handle}</span>
                  </div>
                </div>

                {/* Rating Stars */}
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#736e4e] text-[#736e4e]" />
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-[#3a392d] text-xs leading-relaxed italic">
                  "{t.review}"
                </p>
              </div>

              {/* Verified Product Tag */}
              <div className="mt-6 pt-3 border-t border-[#e5e0cb] flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#736e4e] truncate font-medium">{t.productTitle}</span>
                <span className="text-[#736e4e]/70 shrink-0">{t.location}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
