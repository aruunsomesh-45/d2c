"use client";

import React from "react";
import Link from "next/link";
import { EditorialProduct } from "@/types/editorialProduct";

interface CompleteTheLookProps {
  products: EditorialProduct["relatedProducts"];
}

export function CompleteTheLook({ products }: CompleteTheLookProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="w-full mt-16 sm:mt-24 pt-12 sm:pt-20 border-t border-[#C9C4B5]/60 bg-[#EDEBDD] text-[#1B1717]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        {/* Section Heading & Supporting Line */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-normal uppercase tracking-normal text-[#1B1717]">
              COMPLETE YOUR SPACE
            </h2>
            <p className="text-xs sm:text-sm font-sans text-[#5D5552] mt-1.5">
              Discover more pieces that complement your style.
            </p>
          </div>
          <Link
            href="/collections/all"
            className="text-xs font-sans uppercase tracking-widest text-[#810100] hover:text-[#630000] transition-colors font-semibold self-start sm:self-end pb-1 border-b border-[#810100] hover:border-[#630000]"
          >
            VIEW ALL MIRRORS →
          </Link>
        </div>

        {/* 3-Column Desktop / 2-Column Mobile Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {products.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group flex flex-col transition-all cursor-pointer"
            >
              {/* Product Image */}
              <div className="relative aspect-[4/5] bg-[#F5F3E9] overflow-hidden rounded-sm sm:rounded-md mb-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  suppressHydrationWarning
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                />
                {!item.available && (
                  <div className="absolute top-3 left-3 bg-[#1B1717]/90 text-[#EDEBDD] text-[10px] font-sans uppercase tracking-widest px-2.5 py-1 rounded-xs font-medium">
                    SOLD OUT
                  </div>
                )}
              </div>

              {/* Minimal Product Information Underneath */}
              <div className="flex flex-1 flex-col gap-1 text-left">
                
                  <span className="truncate min-h-4 leading-4 text-[11px] font-sans text-[#810100] uppercase tracking-wider font-semibold">
                    {item.category}
                  </span>
                <h3 className="text-xs sm:text-sm font-sans uppercase tracking-wide text-[#1B1717] group-hover:text-[#810100] transition-colors font-medium">
                  {item.title}
                </h3>
                <div className="mt-auto flex items-baseline gap-2 pt-0.5">
                  <span className="text-xs sm:text-sm font-sans font-semibold text-[#810100]">
                    ₹{item.sellingPrice.toLocaleString("en-IN")}
                  </span>
                  {item.originalPrice != null && item.originalPrice > item.sellingPrice && (
                    <span className="text-[11px] sm:text-xs font-sans text-[#5D5552] line-through font-normal">
                      ₹{item.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
