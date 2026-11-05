"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ShopifyProduct } from "@/types/shopify";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, ArrowUpRight, Check } from "lucide-react";

interface ProductCardProps {
  product: ShopifyProduct;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addToCart } = useCart();
  const [isHovered, setIsHovered] = useState(false);
  const [added, setAdded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const images = product.images.edges.map((e) => e.node);
  const mainImage = images[0]?.url || "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80";
  const hoverImage = images[1]?.url || mainImage;
  const price = parseFloat(product.priceRange.minVariantPrice.amount);
  const compareAtPrice = product.compareAtPriceRange?.minVariantPrice?.amount
    ? parseFloat(product.compareAtPriceRange.minVariantPrice.amount)
    : null;

  const defaultVariant = product.variants.edges[0]?.node;

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        y: -5,
        duration: 0.35,
        ease: "power2.out",
      });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        y: 0,
        duration: 0.35,
        ease: "power2.out",
      });
    }
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!defaultVariant) return;

    if (buttonRef.current) {
      gsap.fromTo(
        buttonRef.current,
        { scale: 0.75 },
        { scale: 1, duration: 0.45, ease: "back.out(2.5)" }
      );
    }

    addToCart({
      variantId: defaultVariant.id,
      productId: product.id,
      title: product.title,
      variantTitle: defaultVariant.title !== "Default Title" ? defaultVariant.title : undefined,
      handle: product.handle,
      price: price,
      currency: product.priceRange.minVariantPrice.currencyCode,
      imageUrl: mainImage,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div
      ref={cardRef}
      className="group relative flex flex-col bg-[#fefff5] rounded-2xl overflow-hidden border border-[#e5e0cb] hover:border-[#141414]/40 shadow-sm hover:shadow-xl transition-shadow duration-300 will-change-transform"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Visual Image Canvas */}
      <Link
        href={`/products/${product.handle}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-[#f8f3dd]"
        suppressHydrationWarning
      >
        {/* Main Base Image */}
        <Image
          src={mainImage}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          suppressHydrationWarning
          className={`object-cover transition-opacity duration-500 ${
            isHovered && hoverImage !== mainImage ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Alternate Lifestyle Hover Image */}
        {hoverImage !== mainImage && (
          <Image
            src={hoverImage}
            alt={`${product.title} alternate view`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            suppressHydrationWarning
            className={`object-cover transition-opacity duration-500 absolute inset-0 ${
              isHovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
            }`}
          />
        )}

        {/* Badges / Pill Tags */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {product.tags && product.tags[0] && (
            <span className="bg-[#fefff5]/90 backdrop-blur-md text-[#141414] text-[10px] font-mono tracking-wider uppercase px-2.5 py-1 rounded-full border border-[#e5e0cb] shadow-sm font-medium">
              {product.tags[0]}
            </span>
          )}
          {compareAtPrice && compareAtPrice > price && (
            <span className="bg-[#660707] text-[#fefff5] text-[10px] font-mono tracking-wider uppercase px-2 py-1 rounded-full shadow-sm font-bold">
              SAVE {Math.round(((compareAtPrice - price) / compareAtPrice) * 100)}%
            </span>
          )}
        </div>

        {/* Material spec pill */}
        <div className="absolute bottom-3 left-3 z-10 hidden sm:block">
          <span className="bg-[#fefff5]/85 backdrop-blur-sm text-[#736e4e] text-[10px] font-mono px-2 py-0.5 rounded border border-[#e5e0cb] shadow-xs">
            3mm Cast Acrylic
          </span>
        </div>

        {/* Quick Add Button overlay */}
        <button
          ref={buttonRef}
          onClick={handleQuickAdd}
          disabled={!product.availableForSale && !defaultVariant}
          className={`absolute bottom-3 right-3 z-10 p-2.5 rounded-full transition-all duration-300 flex items-center justify-center cursor-pointer ${
            added
              ? "bg-[#736e4e] text-[#fefff5] scale-110 shadow-md"
              : "bg-[#141414] text-[#fefff5] hover:bg-[#660707] shadow-xl opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
          }`}
          aria-label={`Add ${product.title} to bag`}
        >
          {added ? (
            <Check className="w-4 h-4" />
          ) : (
            <ShoppingBag className="w-4 h-4" />
          )}
        </button>
      </Link>

      {/* Info Panel */}
      <div className="p-4 flex flex-col flex-1 justify-between bg-[#fefff5]">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/products/${product.handle}`}
              className="text-[#141414] font-medium text-sm sm:text-base hover:text-[#660707] transition-colors line-clamp-1"
            >
              {product.title}
            </Link>
            <Link
              href={`/products/${product.handle}`}
              className="text-[#736e4e] hover:text-[#141414] transition-colors shrink-0"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <p className="text-[#736e4e] text-xs mt-1 line-clamp-1 font-mono">
            {product.productType || "Contemporary Mirror"}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#e5e0cb] flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-[#141414] font-mono font-semibold text-sm sm:text-base">
              {formatPrice(price, product.priceRange.minVariantPrice.currencyCode)}
            </span>
            {compareAtPrice && compareAtPrice > price && (
              <span className="text-[#736e4e] line-through font-mono text-xs">
                {formatPrice(compareAtPrice, product.priceRange.minVariantPrice.currencyCode)}
              </span>
            )}
          </div>

          <span className="text-[11px] font-mono text-[#736e4e] flex items-center gap-1.5 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#660707] animate-pulse" />
            Ready to ship
          </span>
        </div>
      </div>
    </div>
  );
}
