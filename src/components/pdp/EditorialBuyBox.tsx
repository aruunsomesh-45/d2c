"use client";

import React, { useState } from "react";
import { EditorialProduct, EditorialVariant } from "@/types/editorialProduct";
import { useCart } from "@/context/CartContext";
import { ChevronDown, Check, Sparkles, Shield, Wrench } from "lucide-react";

interface EditorialBuyBoxProps {
  product: EditorialProduct;
}

export function EditorialBuyBox({ product }: EditorialBuyBoxProps) {
  const { addToCart, openCart } = useCart();

  // Find initial available variant
  const initialVariant =
    product.variants.find((v) => v.available) || product.variants[0] || null;

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariant ? initialVariant.id : ""
  );
  const [isAdded, setIsAdded] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [careOpen, setCareOpen] = useState(true);

  const activeVariant: EditorialVariant | undefined = product.variants.find(
    (v) => v.id === selectedVariantId
  ) || initialVariant || undefined;

  const currentPrice = activeVariant ? activeVariant.price : product.sellingPrice;
  const currentOriginalPrice =
    activeVariant && activeVariant.compareAtPrice !== null
      ? activeVariant.compareAtPrice
      : product.originalPrice;

  const isSoldOut = !product.availability || (activeVariant && !activeVariant.available);

  const handleAddToCart = () => {
    if (isSoldOut || !activeVariant) return;

    addToCart(
      {
        variantId: activeVariant.id,
        productId: product.id,
        title: product.title,
        variantTitle: activeVariant.title,
        handle: product.slug,
        price: activeVariant.price,
        imageUrl: product.mainImage.url,
        currency: product.currency,
      },
      1
    );

    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      openCart();
    }, 650);
  };

  return (
    <div className="w-full lg:sticky lg:top-28 flex flex-col space-y-6 pt-2 pb-8 text-[#EDEBDD]">
      {/* Product Title & Category */}
      <div className="space-y-2">
        <p className="text-[11px] font-sans font-semibold tracking-widest text-[#FFC928] uppercase">
          {product.category}
        </p>
        <h1 className="text-xl sm:text-2xl font-sans uppercase tracking-wide font-medium text-[#EDEBDD] leading-tight">
          {product.title}
        </h1>
        {product.subtitle && (
          <p className="text-xs sm:text-sm text-[#EDEBDD]/80 font-sans tracking-wide">
            {product.subtitle}
          </p>
        )}
      </div>

      {/* Pricing */}
      <div className="flex items-baseline space-x-2.5">
        <span className="text-xl sm:text-2xl font-sans font-semibold text-[#EDEBDD]">
          ₹{currentPrice.toLocaleString("en-IN")}
        </span>
        {currentOriginalPrice && currentOriginalPrice > currentPrice && (
          <span className="text-sm font-sans text-neutral-500 line-through font-normal">
            ₹{currentOriginalPrice.toLocaleString("en-IN")}
          </span>
        )}
        <span className="text-[11px] font-sans text-neutral-400 uppercase tracking-wider pl-1 font-normal">
          {product.currency} • TAX INCL.
        </span>
      </div>

      {/* Product Description */}
      <div className="border-t border-white/10 pt-4">
        <p className="text-xs sm:text-[13px] text-neutral-300 font-sans font-normal leading-relaxed">
          {product.description}
        </p>
      </div>

      {/* Size Selection (12in / 16in / 18in) */}
      {product.sizes.length > 0 && (
        <div className="border-t border-white/10 pt-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-neutral-300 uppercase tracking-wider font-semibold">
              Size
            </span>
            {activeVariant && (
              <span className="text-neutral-400 font-sans text-xs">
                Selected: <span className="text-[#FFC928] font-medium">{activeVariant.size || activeVariant.title}</span>
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {product.sizes.map((s) => {
              const isSelected = s.variantId === selectedVariantId;
              return (
                <button
                  key={s.variantId}
                  type="button"
                  onClick={() => setSelectedVariantId(s.variantId)}
                  disabled={!s.available}
                  className={`py-3 px-3 rounded-xl text-center transition-all duration-200 cursor-pointer border ${
                    isSelected
                      ? "bg-gradient-to-b from-white/15 to-white/5 border-[#FFC928] text-white shadow-[0_0_15px_rgba(255,201,40,0.25)] ring-1 ring-[#FFC928]"
                      : "bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-neutral-300"
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  <div className={`font-sans font-semibold text-sm ${isSelected ? "text-[#FFC928]" : "text-white"}`}>
                    {s.label}
                  </div>
                  <div className="text-[11px] font-mono text-neutral-400 mt-0.5">
                    ₹{s.price.toLocaleString("en-IN")}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Add to Cart CTA */}
      <div className="border-t border-white/10 pt-5 space-y-3">
        <button
          onClick={handleAddToCart}
          disabled={isSoldOut}
          aria-label="Add to cart"
          className={`w-full py-4 rounded-xl font-sans text-xs sm:text-[13px] uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
            isSoldOut
              ? "bg-white/[0.04] text-neutral-500 border border-white/10 cursor-not-allowed"
              : isAdded
              ? "bg-emerald-500 text-white shadow-[0_0_25px_rgba(16,185,129,0.35)] scale-[0.99]"
              : "bg-gradient-to-r from-[#FFC928] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFC928] text-[#07080A] shadow-[0_0_24px_rgba(255,201,40,0.3)] border border-[#FFC928] active:scale-[0.98]"
          }`}
        >
          {isSoldOut ? (
            <span>SOLD OUT</span>
          ) : isAdded ? (
            <>
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>ADDED TO BAG</span>
            </>
          ) : (
            <span>ADD TO CART</span>
          )}
        </button>

        {/* Micro guarantees */}
        <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 pt-1">
          <span className="flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3 h-3 text-[#FFC928]" />
            Free Express Transit in India
          </span>
          <span className="font-medium">100% Damage Replacement</span>
        </div>
      </div>

      {/* Accordions: MIRROR DETAILS & CARE */}
      <div className="border-t border-white/10 divide-y divide-white/10 pt-2">
        {/* Accordion 1: Mirror Details */}
        <div className="py-3.5">
          <button
            onClick={() => setDetailsOpen(!detailsOpen)}
            className="w-full flex items-center justify-between text-left group cursor-pointer"
            aria-expanded={detailsOpen}
          >
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-200 group-hover:text-[#FFC928] transition-colors font-bold">
              MIRROR DETAILS
            </span>
            <ChevronDown
              className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
                detailsOpen ? "rotate-180 text-[#FFC928]" : ""
              }`}
            />
          </button>
          {detailsOpen && (
            <ul className="mt-3.5 space-y-2 text-xs text-neutral-300 font-sans leading-relaxed list-disc list-inside">
              {product.garmentDetails.map((item, idx) => (
                <li key={idx} className="marker:text-[#FFC928]">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Accordion 2: Care */}
        <div className="py-3.5">
          <button
            onClick={() => setCareOpen(!careOpen)}
            className="w-full flex items-center justify-between text-left group cursor-pointer"
            aria-expanded={careOpen}
          >
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-200 group-hover:text-[#FFC928] transition-colors font-bold">
              CARE
            </span>
            <ChevronDown
              className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
                careOpen ? "rotate-180 text-[#FFC928]" : ""
              }`}
            />
          </button>
          {careOpen && (
            <ul className="mt-3.5 space-y-2 text-xs text-neutral-300 font-sans leading-relaxed list-disc list-inside">
              {product.washCare.map((item, idx) => (
                <li key={idx} className="marker:text-[#FFC928]">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
