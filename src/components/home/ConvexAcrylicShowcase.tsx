/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";

interface ConvexAcrylicShowcaseProps {
  redImage?: string;
  blackImage?: string;
  className?: string;
}

export function ConvexAcrylicShowcase({
  redImage = "/images/editorial-red.jpg",
  blackImage = "/images/editorial-black.jpg",
  className = "",
}: ConvexAcrylicShowcaseProps) {
  return (
    <section
      id="story"
      className={`py-10 sm:py-16 md:py-20 lg:py-24 bg-[#07080A] text-white border-t border-white/10 relative overflow-hidden scroll-mt-20 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Two-Column Editorial Composition */}
        <div className="flex flex-col md:flex-row items-stretch gap-4 sm:gap-6 lg:gap-8 w-full md:h-[580px] lg:h-[720px] xl:h-[780px]">
          {/* LEFT COLUMN (approx. 36% width) */}
          <div className="w-full md:w-[36%] shrink-0 relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)] bg-white/[0.02] aspect-[3/4] sm:aspect-[4/5] md:aspect-auto md:h-full">
            <img
              src={redImage}
              alt="Editorial reflection visual"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center"
              suppressHydrationWarning
            />
          </div>

          {/* RIGHT COLUMN (approx. 64% width) */}
          <div className="w-full md:w-[64%] flex-1 relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)] bg-white/[0.02] aspect-[4/3] sm:aspect-[16/10] md:aspect-auto md:h-full">
            <img
              src={blackImage}
              alt="Editorial design visual"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center"
              suppressHydrationWarning
            />
          </div>
        </div>
      </div>
    </section>
  );
}
