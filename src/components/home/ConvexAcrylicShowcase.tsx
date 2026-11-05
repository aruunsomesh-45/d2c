"use client";

import React from "react";
import Image from "next/image";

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
      className={`py-12 sm:py-16 md:py-20 lg:py-24 bg-[#f8f3dd] text-[#141414] border-t border-[#e5e0cb] relative overflow-hidden scroll-mt-20 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Two-Column Editorial Composition */}
        <div className="flex flex-col md:flex-row items-stretch gap-4 sm:gap-6 lg:gap-8 w-full md:h-[580px] lg:h-[720px] xl:h-[780px]">
          {/* LEFT COLUMN — RED IMAGE (approx. 36% width) */}
          <div className="w-full md:w-[36%] shrink-0 relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#e5e0cb] shadow-md bg-[#920914] h-[520px] md:h-full">
            <Image
              src={redImage}
              alt="Red-themed editorial visual"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 36vw"
              className="object-cover object-center"
            />
          </div>

          {/* RIGHT COLUMN — BLACK IMAGE (approx. 64% width) */}
          <div className="w-full md:w-[64%] flex-1 relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#e5e0cb] shadow-md bg-[#141414] h-[460px] md:h-full">
            <Image
              src={blackImage}
              alt="Black-themed editorial visual"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 64vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
