"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShopifyProduct } from "@/types/shopify";
import { formatPrice } from "@/lib/utils";
import { getProductPageSpec } from "@/lib/products/productPageSpecs";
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

  // Extract a clean short SKU or Product ID code from spec / Shopify ID
  const rawId = product.id.replace("gid://shopify/Product/", "");
  const spec = getProductPageSpec(product.handle);
  const skuCode = spec?.sku || `SKU-${rawId.slice(-6)}`;
  const isPriceTba = price <= 0 || Boolean(spec?.isPriceTba) || Boolean(product.tags?.includes("Price TBA"));
  const isPreorder = (product.tags ?? []).some((t) => t.trim().toLowerCase() === "preorder");

  return (
    <div
      ref={cardRef}
      className="group relative flex flex-col w-full rounded-2xl overflow-hidden select-none bg-[#F5F3E9] border border-[#C9C4B5] shadow-xs hover:border-[#810100]/60 hover:shadow-md transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        href={`/products/${product.handle}`}
        className="relative block w-full aspect-[3/4] overflow-hidden bg-[#EDEBDD] cursor-pointer"
        aria-label={`View ${product.title}`}
        suppressHydrationWarning
      >
        {/* 1. Main Primary Image */}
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

        {/* 2. Secondary Hover Image */}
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

        {/* Pre-order label: products tagged "preorder" in Shopify */}
        {isPreorder && (
          <span className="absolute left-3 top-3 z-10 rounded-xs bg-[#810100] px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#EDEBDD]">
            Pre-order
          </span>
        )}

        {/* 3. Compact Bottom Information Panel */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-[#EDEBDD]/95 backdrop-blur-md p-3.5 sm:p-4 border-t border-[#C9C4B5] transform transition-all duration-300 ease-out ${
            isHovered
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "translate-y-full opacity-0 pointer-events-none group-hover:translate-y-0 group-hover:opacity-100 group-hover:pointer-events-auto"
          }`}
        >
          <div className="flex items-end justify-between gap-2">
            {/* Left: Product Name, SKU, and Price */}
            <div className="min-w-0 flex-1">
              <h3 className="font-sans font-medium text-xs sm:text-sm uppercase tracking-wider text-[#1B1717] group-hover:text-[#810100] transition-colors duration-200 truncate leading-tight">
                {product.title}
              </h3>
              <p className="font-mono font-normal text-[10px] tracking-wider text-[#5D5552] uppercase mt-0.5 truncate">
                {skuCode}
              </p>

              {/* Price row */}
              <div className="flex items-baseline gap-2 mt-2">
                {isPriceTba ? (
                  <span className="font-sans font-semibold text-[11px] text-[#810100] tracking-wider uppercase">
                    Price TBA
                  </span>
                ) : (
                  <>
                    <span className="font-sans font-semibold text-xs sm:text-sm text-[#810100] tabular-nums">
                      {formatPrice(price, product.priceRange.minVariantPrice.currencyCode)}
                    </span>
                    {compareAtPrice !== null && compareAtPrice > price && (
                      <span className="font-sans font-normal text-[10px] text-[#5D5552] line-through tabular-nums">
                        {formatPrice(compareAtPrice, product.priceRange.minVariantPrice.currencyCode)}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Right: Subtle Affordance Arrow */}
            <div className="shrink-0 pb-0.5">
              <ArrowUpRight className="w-4 h-4 text-[#5D5552] group-hover:text-[#810100] transition-colors duration-200" />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
