"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { TESTIMONIALS } from "@/lib/mockData";
import { Star, BadgeCheck, Sparkles, ArrowRight } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

export function SeenInTheWild() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const loopTestimonials = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section
      id="reviews"
      aria-label="Customer Rooms & Social Proof"
      className="py-14 sm:py-20 lg:py-24 bg-[#EDEBDD] text-[#1B1717] border-b border-[#C9C4B5] overflow-hidden scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1717]/5 border border-[#1B1717]/15 text-[11px] sm:text-xs font-sans text-[#810100] mb-3 tracking-widest uppercase font-semibold">
            <InstagramIcon className="w-3.5 h-3.5 text-[#810100]" />
            <span>#SEENINTHEWILD • REAL ROOMS</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B1717]">
            Loved in 10,000+ Aesthetic Spaces<span className="text-[#810100]">.</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#5D5552] mt-2 sm:mt-3 font-normal max-w-xl mx-auto">
            See how creators, students, and independent renters across Bengaluru, Mumbai, Delhi, and Chennai style their JUST MIRRORS.
          </p>
        </div>
      </div>

      {/* CONTINUOUS TESTIMONIALS CAROUSEL */}
      <div className="relative w-full overflow-hidden">
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto scrollbar-none"
        >
          <div className="testimonial-loop-track gap-4 sm:gap-6 px-4">
            {loopTestimonials.map((t, idx) => (
              <div
                key={`${t.id}-loop-${idx}`}
                className="w-[280px] sm:w-[340px] md:w-[360px] shrink-0 bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5] p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#810100]/40 transition-all select-none"
              >
                <div>
                  {/* Photo & Handle */}
                  <div className="flex items-center gap-3 mb-3.5">
                    <div className="relative w-11 h-11 rounded-full overflow-hidden border border-[#C9C4B5] bg-[#EDEBDD] shrink-0">
                      <Image
                        src={t.image}
                        alt={t.customerName}
                        fill
                        sizes="44px"
                        suppressHydrationWarning
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-[#1B1717] text-xs font-sans font-semibold truncate">{t.customerName}</span>
                        <BadgeCheck className="w-3.5 h-3.5 text-[#810100] shrink-0" />
                      </div>
                      <span className="text-[11px] text-[#5D5552] font-mono block truncate">
                        {t.handle} • {t.location}
                      </span>
                    </div>
                  </div>

                  {/* Rating Stars */}
                  <div className="flex items-center gap-1 mb-2.5">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#810100] text-[#810100]" />
                    ))}
                  </div>

                  {/* Review Quote */}
                  <p className="font-serif italic text-xs sm:text-[13px] text-[#1B1717] leading-relaxed">
                    &ldquo;{t.review}&rdquo;
                  </p>
                </div>

                {/* Mirror Tag */}
                <div className="mt-4 pt-3 border-t border-[#C9C4B5]/60 flex items-center justify-between text-[11px] font-mono text-[#5D5552]">
                  <span className="truncate max-w-[70%]">{t.productTitle}</span>
                  <span className="text-[#810100] font-semibold">Verified</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA under UGC */}
      <div className="mt-10 sm:mt-12 text-center">
        <Link
          href="https://instagram.com"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-transparent hover:bg-[#1B1717] text-[#1B1717] hover:text-[#EDEBDD] border border-[#1B1717] font-sans text-xs font-semibold tracking-wider transition-colors"
        >
          <InstagramIcon className="w-4 h-4 text-[#810100]" />
          <span>See how others style theirs</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
