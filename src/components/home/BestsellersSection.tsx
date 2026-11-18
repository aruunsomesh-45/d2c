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
      className="min-h-[120vh] md:min-h-0 flex flex-col justify-center py-12 sm:py-16 lg:py-20 bg-[#07080A] text-[#EDEBDD] border-t border-white/[0.08] scroll-mt-10 overflow-hidden"
    >
      {/* Section Header */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mb-6 sm:mb-8 lg:mb-10 w-full">
        <span className="text-[#FFC928] font-sans text-xs uppercase tracking-widest block mb-2 font-medium">
          Studio Curated Catalog
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-normal tracking-tight text-[#EDEBDD]">
          Curated Reflections<span className="text-[#FFC928]">.</span>
        </h2>
      </div>

      {/* CONTINUOUS INFINITE PRODUCT CAROUSEL */}
      <div className="relative w-full overflow-hidden my-auto">
        {/* Marquee Track Container */}
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto scrollbar-none"
        >
          <div className="product-loop-track gap-4 sm:gap-6 lg:gap-8 px-3 sm:px-4">
            {loopProducts.map((product, idx) => (
              <div
                key={`${product.id}-loop-${idx}`}
                className="w-[82vw] max-w-[340px] sm:w-[300px] md:w-[360px] shrink-0"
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
