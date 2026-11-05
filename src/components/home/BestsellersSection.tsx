"use client";

import React, { useRef } from "react";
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
      className="py-20 sm:py-28 bg-[#f8f3dd] text-[#141414] border-t border-[#e5e0cb] scroll-mt-20 overflow-hidden"
    >
      {/* Section Header: H1 alone, no subheadings or badges */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tight text-[#141414]">
          Curated Reflections<span className="text-[#660707]">.</span>
        </h1>
      </div>

      {/* CONTINUOUS INFINITE PRODUCT CAROUSEL */}
      <div className="relative w-full overflow-hidden">
        {/* Subtle edge fade masks */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-[#f8f3dd] via-[#f8f3dd]/80 to-transparent z-10" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-[#f8f3dd] via-[#f8f3dd]/80 to-transparent z-10" />

        {/* Marquee Track Container */}
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto scrollbar-none"
        >
          <div className="product-loop-track gap-6 sm:gap-8 px-4">
            {loopProducts.map((product, idx) => (
              <div
                key={`${product.id}-loop-${idx}`}
                className="w-[280px] sm:w-[320px] md:w-[360px] shrink-0"
              >
                <ProductCard product={product} priority={idx < 4} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
