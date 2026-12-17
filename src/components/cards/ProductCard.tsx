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
  carousel?: boolean;
  duplicate?: boolean;
}

export function ProductCard({ product, priority = false, carousel = false, duplicate = false }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const images = product.images.edges.map((e) => e.node);
  const mainImage = images[0]?.url || "/images/hero/hero-convex-mirror.jpg";
  const hoverImage = images[1]?.url || mainImage;
  const cover = product.handle === "sabrina-carpenter-artist-edition-convex-mirror";

  const price = parseFloat(product.priceRange.minVariantPrice.amount);
  const compareAtPrice = product.compareAtPriceRange?.minVariantPrice?.amount
    ? parseFloat(product.compareAtPriceRange.minVariantPrice.amount)
    : null;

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
        tabIndex={duplicate ? -1 : undefined}
        aria-hidden={duplicate || undefined}
        className="flex flex-col w-full cursor-pointer"
        aria-label={`View ${product.title}`}
        suppressHydrationWarning
      >
        <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#EDEBDD]">
          {cover ? (
            [mainImage, ...(hoverImage !== mainImage ? [hoverImage] : [])].map((url, index) => (
              <div
                key={url}
                role="img"
                aria-label={index ? product.title + " alternate view" : product.title}
                className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-500 ease-out group-hover:scale-[1.04]"
                style={{ backgroundImage: `url(${JSON.stringify(url)})`, opacity: index && !isHovered ? 0 : 1 }}
              />
            ))
          ) : (
          <>
          <Image
            src={mainImage}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 85vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            suppressHydrationWarning
            className={`object-cover object-center w-full h-full transition-all duration-500 ease-out group-hover:scale-[1.04] will-change-transform ${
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
              className={`object-cover object-center w-full h-full absolute inset-0 transition-all duration-500 ease-out group-hover:scale-[1.04] will-change-transform ${
                isHovered ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />
          )}

          </>
          )}

          {/* Pre-order label */}
          {isPreorder && (
            <span className="absolute left-3 top-3 z-10 rounded-md bg-[#810100] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#EDEBDD]">
              Pre-order
            </span>
          )}
        </div>

        {/* Always-visible Product Metadata & Price */}
        <div className="bg-[#F5F3E9] p-3.5 sm:p-4 border-t border-[#C9C4B5] flex items-start justify-between gap-2 text-left">
          <div className="min-w-0 flex-1">
            <h3
              className={`font-sans font-medium text-xs sm:text-sm uppercase tracking-wider text-[#1B1717] group-hover:text-[#810100] transition-colors duration-200 ${
                carousel ? "line-clamp-2 h-9 leading-[18px] sm:h-10 sm:leading-5" : "truncate leading-tight"
              }`}
            >
              {product.title}
            </h3>
            <p className="font-mono font-normal text-[10px] tracking-wider text-[#5D5552] uppercase mt-0.5 truncate">
              {skuCode}
            </p>

            <div className="flex h-5 items-baseline gap-2 mt-1.5 whitespace-nowrap">
              {isPriceTba ? (
                <span className="font-sans font-semibold text-xs text-[#810100] tracking-wider uppercase">
                  Price TBA
                </span>
              ) : (
                <>
                  <span className="font-sans font-semibold text-xs sm:text-sm text-[#810100] tabular-nums">
                    {formatPrice(price, product.priceRange.minVariantPrice.currencyCode)}
                  </span>
                  {compareAtPrice !== null && compareAtPrice > price && (
                    <span className="font-sans font-normal text-[11px] text-[#5D5552] line-through tabular-nums">
                      {formatPrice(compareAtPrice, product.priceRange.minVariantPrice.currencyCode)}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="shrink-0 self-end pb-0.5">
            <ArrowUpRight className="w-4 h-4 text-[#5D5552] group-hover:text-[#810100] transition-colors duration-200" />
          </div>
        </div>
      </Link>
    </div>
  );
}
