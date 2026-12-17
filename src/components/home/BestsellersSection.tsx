"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ShopifyProduct } from "@/types/shopify";
import { ProductCard } from "@/components/cards/ProductCard";

interface BestsellersSectionProps {
  products: ShopifyProduct[];
}

export function BestsellersSection({ products }: BestsellersSectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Take the top 10 bestselling mirrors and duplicate once for a seamless, ultra-smooth infinite loop
  const displayProducts = products.slice(0, 10);
  const loopProducts = [...displayProducts, ...displayProducts];

  return (
    <section
      id="collection"
      className="flex flex-col justify-center py-14 sm:py-20 lg:py-24 bg-[#EDEBDD] text-[#1B1717] border-b border-[#C9C4B5] scroll-mt-10 overflow-hidden"
    >
      {/* Section Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12 w-full">
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-semibold tracking-tight text-[#1B1717]">
          Curated Reflections
        </h2>
        <p className="mt-2 sm:mt-3 text-sm sm:text-base font-sans text-[#5D5552] max-w-xl">
          Sculptural acrylic mirrors crafted to catch the light and open up your space.
        </p>
      </div>

      {/* CONTINUOUS INFINITE PRODUCT CAROUSEL */}
      <div className="relative w-full overflow-hidden my-auto">
        {/* Marquee Track Container */}
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto scrollbar-none"
        >
          <div className="product-loop-track items-stretch gap-4 sm:gap-6 lg:gap-8 px-4">
            {loopProducts.map((product, idx) => (
              <div
                key={`${product.id}-loop-${idx}`}
                className="flex w-[82vw] max-w-[340px] sm:w-[300px] md:w-[360px] shrink-0"
              >
                <ProductCard carousel product={product} priority={idx < 4} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* View All Series CTA */}
      <div className="mt-10 sm:mt-14 flex justify-center px-4">
        <Link
          href="/collections/all"
          className="inline-flex items-center justify-center rounded-xl border border-[#1B1717] bg-[#1B1717] px-8 py-3.5 text-xs font-sans font-semibold uppercase tracking-[0.16em] text-[#EDEBDD] transition-colors hover:bg-[#810100] hover:border-[#810100]"
        >
          View All Series
        </Link>
      </div>
    </section>
  );
}
