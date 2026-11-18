"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShopifyProduct } from "@/types/shopify";
import { formatPrice } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

interface ProductCardProps {
  product: ShopifyProduct;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const images = product.images.edges.map((e) => e.node);
  const mainImage =
    images[0]?.url ||
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80";
  const hoverImage = images[1]?.url || mainImage;

  const price = parseFloat(product.priceRange.minVariantPrice.amount);
  const compareAtPrice = product.compareAtPriceRange?.minVariantPrice?.amount
    ? parseFloat(product.compareAtPriceRange.minVariantPrice.amount)
    : null;

  // Extract a clean short SKU or Product ID code from Shopify ID (e.g. "SKU-9729747190017" or numeric id)
  const rawId = product.id.replace("gid://shopify/Product/", "");
  const skuCode = `SKU-${rawId.slice(-6)}`;

  return (
    <div
      ref={cardRef}
      className="group relative flex flex-col w-full rounded-2xl overflow-hidden select-none bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] shadow-[0_8px_32px_0_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.12)] hover:border-[#FFC928]/60 hover:bg-white/[0.06] hover:shadow-[0_16px_48px_rgba(0,0,0,0.8),0_0_28px_rgba(255,201,40,0.2)] transition-all duration-500"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        href={`/products/${product.handle}`}
        className="relative block w-full aspect-[3/4] overflow-hidden bg-black/40 cursor-pointer"
        aria-label={`View ${product.title}`}
        suppressHydrationWarning
      >
        {/* 1. Main Primary Image: Fills 100% of container */}
        <Image
          src={mainImage}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 33vw, 25vw"
          priority={priority}
          suppressHydrationWarning
          className={`object-cover object-center w-full h-full transition-all duration-700 ease-out group-hover:scale-[1.04] will-change-transform ${
            isHovered && hoverImage !== mainImage ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* 2. Secondary Hover Image: Fills the exact same 100% area with smooth crossfade (400-600ms) */}
        {hoverImage !== mainImage && (
          <Image
            src={hoverImage}
            alt={`${product.title} alternate view`}
            fill
            sizes="(max-width: 640px) 85vw, (max-width: 1024px) 33vw, 25vw"
            suppressHydrationWarning
            className={`object-cover object-center w-full h-full absolute inset-0 transition-all duration-700 ease-out group-hover:scale-[1.04] will-change-transform ${
              isHovered ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          />
        )}

        {/* 3. Compact Bottom Information Panel: Pure Glassmorphism */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-[#08090B]/85 backdrop-blur-2xl p-3.5 sm:p-4 border-t border-white/[0.12] shadow-[0_12px_32px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.18)] transform transition-all duration-500 ease-out ${
            isHovered
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "translate-y-full opacity-0 pointer-events-none group-hover:translate-y-0 group-hover:opacity-100 group-hover:pointer-events-auto"
          }`}
        >
          <div className="flex items-end justify-between gap-2">
            {/* Left: Product Name, SKU, and Price */}
            <div className="min-w-0 flex-1">
              <h3 className="font-sans font-medium text-xs sm:text-sm uppercase tracking-wider text-[#EDEBDD] truncate leading-tight">
                {product.title}
              </h3>
              <p className="font-mono font-normal text-[10px] tracking-wider text-neutral-400 uppercase mt-0.5 truncate">
                {skuCode}
              </p>

              {/* Price row */}
              <div className="flex items-baseline gap-2 mt-2">
                <span className="font-sans font-semibold text-xs sm:text-sm text-[#FFC928] bg-[#FFC928]/20 border border-[#FFC928]/50 backdrop-blur-md px-2 py-0.5 rounded-full shadow-[0_0_12px_rgba(255,201,40,0.25)] leading-none">
                  {formatPrice(price, product.priceRange.minVariantPrice.currencyCode)}
                </span>
                {compareAtPrice && compareAtPrice > price && (
                  <span className="font-sans font-normal text-[10px] text-neutral-400 line-through">
                    {formatPrice(compareAtPrice, product.priceRange.minVariantPrice.currencyCode)}
                  </span>
                )}
              </div>
            </div>

            {/* Right: Glassmorphic Arrow Button with hover glow */}
            <div className="shrink-0 pb-0.5">
              <div className="w-8 h-8 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/20 flex items-center justify-center text-white group-hover:bg-[#FFC928] group-hover:border-[#FFC928] group-hover:text-[#07080A] shadow-[0_2px_8px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.2)] transition-all duration-300">
                <ArrowUpRight className="w-4 h-4 stroke-[2.2] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
