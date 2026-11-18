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
    <section className="w-full mt-12 sm:mt-24 pt-10 sm:pt-16 border-t border-white/10 bg-[#07080A] text-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pb-12 sm:pb-20">
        <div className="flex items-center justify-between mb-6 sm:mb-10">
          <h2 className="text-xl sm:text-2xl font-serif font-normal uppercase tracking-wide text-white">
            Complete The Look
          </h2>
          <Link
            href="/collections/all"
            className="text-[11px] sm:text-xs font-sans uppercase tracking-wider text-neutral-400 hover:text-[#FFC928] transition-colors font-medium"
          >
            VIEW ALL MIRRORS →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
          {products.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group flex flex-col p-3 rounded-2xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.6)] hover:border-[#FFC928]/50 hover:bg-white/[0.06] transition-all duration-300 cursor-pointer"
            >
              {/* Image Container with Sold Out pill if applicable */}
              <div className="relative aspect-[4/5] bg-white/[0.02] overflow-hidden rounded-xl border border-white/10 mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  loading="lazy"
                />
                {!item.available && (
                  <div className="absolute top-3 left-3 bg-[#0B0C0E]/90 text-[#FFC928] border border-[#FFC928]/40 text-[10px] font-sans uppercase tracking-widest px-2.5 py-1 rounded-full font-medium backdrop-blur-md">
                    SOLD OUT
                  </div>
                )}
              </div>

              {/* Information */}
              <div className="flex flex-col space-y-1 px-1 pb-1">
                <span className="text-[11px] font-sans text-neutral-400 uppercase tracking-wider font-normal">
                  {item.category}
                </span>
                <h3 className="text-sm font-sans uppercase tracking-wide text-white group-hover:text-[#FFC928] transition-colors font-medium">
                  {item.title}
                </h3>
                <div className="flex items-baseline space-x-2 pt-0.5">
                  <span className="text-sm font-sans font-semibold text-white">
                    ₹{item.sellingPrice.toLocaleString("en-IN")}
                  </span>
                  {item.originalPrice && item.originalPrice > item.sellingPrice && (
                    <span className="text-xs font-sans text-neutral-500 line-through font-normal">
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
