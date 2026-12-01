"use client";

import React, { useState } from "react";
import Link from "next/link";
import { EditorialProduct, EditorialVariant } from "@/types/editorialProduct";
import { useCart } from "@/context/CartContext";
import { Check, Plus, Minus, Truck, ShieldCheck, ArrowRight } from "lucide-react";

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
  const [customInput, setCustomInput] = useState("");
  const [isAdded, setIsAdded] = useState(false);

  // Accordion open states
  const [openSection, setOpenSection] = useState<string | null>("details");

  const toggleSection = (section: string) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  const activeVariant: EditorialVariant | undefined =
    product.variants.find((v) => v.id === selectedVariantId) || initialVariant || undefined;

  const currentPrice = activeVariant ? activeVariant.price : product.sellingPrice;
  const isPriceTba = Boolean(product.isPriceTba) || currentPrice <= 0;
  const currentOriginalPrice =
    activeVariant && activeVariant.compareAtPrice !== null
      ? activeVariant.compareAtPrice
      : product.originalPrice;

  const isSoldOut = !product.availability || (activeVariant && !activeVariant.available);

  const handleAddToCart = () => {
    if (isSoldOut || isPriceTba || !activeVariant) return;

    const variantLabel = customInput.trim()
      ? `${activeVariant.title} — "${customInput.trim()}"`
      : activeVariant.title;

    addToCart(
      {
        variantId: activeVariant.id,
        productId: product.id,
        title: product.title,
        variantTitle: variantLabel,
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
    }, 600);
  };

  return (
    <div className="w-full lg:sticky lg:top-24 flex flex-col space-y-6 text-[#1B1717] font-sans">
      {/* 1. Category / Collection & SKU */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-sans uppercase tracking-widest text-[#810100] font-semibold">
            {product.category || "CONVEX COLLECTION"}
          </p>
          {product.sku && (
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#5D5552]">
              SKU: {product.sku}
            </span>
          )}
        </div>

        {/* 2. Product Title (Playfair Display) */}
        <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-serif font-normal text-[#1B1717] leading-tight tracking-normal">
          {product.title}
        </h1>

        {product.subtitle && product.subtitle !== product.category && (
          <p className="text-xs sm:text-sm text-[#5D5552] font-sans">
            {product.subtitle}
          </p>
        )}
      </div>

      {/* 3. Pricing */}
      <div className="flex items-baseline gap-3">
        {isPriceTba ? (
          <span className="text-xl sm:text-2xl font-serif font-normal text-[#810100]">
            Price to be announced
          </span>
        ) : (
          <>
            <span className="text-2xl sm:text-3xl font-sans font-semibold text-[#810100] tabular-nums">
              ₹{currentPrice.toLocaleString("en-IN")}
            </span>
            {currentOriginalPrice != null && currentOriginalPrice > currentPrice && (
              <span className="text-base font-sans text-[#5D5552] line-through font-normal tabular-nums">
                ₹{currentOriginalPrice.toLocaleString("en-IN")}
              </span>
            )}
            <span className="text-xs font-sans text-[#5D5552] tracking-wider uppercase">
              {product.currency} • TAX INCLUDED
            </span>
          </>
        )}
      </div>

      {/* 4. Short Description & Design Story */}
      <div className="border-t border-[#C9C4B5]/60 pt-4 space-y-2.5">
        <p className="text-sm text-[#1B1717] font-sans font-medium leading-relaxed">
          {product.shortDescription ||
            product.description ||
            "A distinctive sculptural mirror designed to bring light, character, and contemporary dimension into your space."}
        </p>
        {product.designStory && product.designStory !== product.shortDescription && (
          <p className="text-xs sm:text-sm text-[#5D5552] font-sans leading-relaxed">
            {product.designStory}
          </p>
        )}
      </div>

      {/* Optional Custom Input for Personalised Mirrors */}
      {product.customInputLabel && (
        <div className="border-t border-[#C9C4B5]/60 pt-4 space-y-2">
          <label
            htmlFor="pdp-custom-input"
            className="block text-xs font-sans uppercase tracking-wider font-semibold text-[#1B1717]"
          >
            {product.customInputLabel}
          </label>
          <input
            id="pdp-custom-input"
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder={product.customInputPlaceholder || "Enter your customisation details"}
            className="w-full px-3.5 py-2.5 rounded-xs bg-[#F5F3E9] border border-[#C9C4B5] text-xs sm:text-sm font-sans text-[#1B1717] placeholder:text-[#5D5552]/70 focus:outline-none focus:border-[#810100]"
          />
          <p className="text-[11px] font-sans text-[#5D5552]">
            Or send your custom details directly via{" "}
            <Link href="/contact" className="text-[#810100] underline underline-offset-2">
              Studio Concierge
            </Link>{" "}
            or Instagram{" "}
            <a
              href="https://instagram.com/juztmirrors"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#810100] underline underline-offset-2"
            >
              @juztmirrors
            </a>
            .
          </p>
        </div>
      )}

      {/* 5. Variant / Size Selector (if multiple variants exist) */}
      {product.sizes.length > 1 && (
        <div className="border-t border-[#C9C4B5]/60 pt-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-sans text-[#1B1717] uppercase tracking-wider font-semibold">
              Select Size
            </span>
            {activeVariant && (
              <span className="text-xs text-[#5D5552] font-sans">
                Selected: <span className="text-[#810100] font-medium">{activeVariant.size || activeVariant.title}</span>
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {product.sizes.map((s) => {
              const isSelected = s.variantId === selectedVariantId;
              return (
                <button
                  key={s.variantId}
                  type="button"
                  onClick={() => setSelectedVariantId(s.variantId)}
                  disabled={!s.available}
                  className={`py-2.5 px-3 rounded-xs text-center transition-all cursor-pointer border text-xs font-sans ${
                    isSelected
                      ? "bg-[#810100] text-[#EDEBDD] border-[#810100] font-semibold shadow-xs"
                      : "bg-[#F5F3E9] hover:bg-[#810100]/10 hover:border-[#810100] hover:text-[#810100] text-[#1B1717] border-[#C9C4B5]"
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  <div className="font-medium">{s.label}</div>
                  <div className={`text-[11px] mt-0.5 ${isSelected ? "text-[#EDEBDD]/80" : "text-[#5D5552]"}`}>
                    ₹{s.price.toLocaleString("en-IN")}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Purchasing Actions (Cherry Red Add to Cart or TBA Enquire) */}
      <div className="space-y-3 pt-1">
        {isPriceTba ? (
          <Link
            href="/contact"
            className="w-full py-4 rounded-xs font-sans text-xs sm:text-sm uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer shadow-sm bg-[#1B1717] hover:bg-[#810100] text-[#EDEBDD]"
          >
            <span>ENQUIRE / NOTIFY ME</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <button
            onClick={handleAddToCart}
            disabled={isSoldOut}
            aria-label="Add to cart"
            className={`w-full py-4 rounded-xs font-sans text-xs sm:text-sm uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-sm ${
              isSoldOut
                ? "bg-[#C9C4B5] text-[#5D5552] cursor-not-allowed"
                : isAdded
                ? "bg-[#630000] text-[#EDEBDD] scale-[0.99]"
                : "bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] active:scale-[0.98]"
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
        )}

        {/* Reassurance Micro-Badges */}
        <div className="flex items-center justify-between text-xs text-[#5D5552] pt-1">
          <span className="flex items-center gap-1.5 font-sans">
            <Truck className="w-3.5 h-3.5 text-[#810100]" />
            Free Express Transit in India
          </span>
          <span className="flex items-center gap-1.5 font-sans">
            <ShieldCheck className="w-3.5 h-3.5 text-[#810100]" />
            100% Damage Replacement
          </span>
        </div>
      </div>

      {/* 7. Product-Specific Accordions matching product page specs */}
      <div className="border-t border-[#C9C4B5]/70 divide-y divide-[#C9C4B5]/70 pt-1">
        {/* Accordion 1: PRODUCT DETAILS */}
        <div className="py-4">
          <button
            type="button"
            onClick={() => toggleSection("details")}
            className="w-full flex items-center justify-between text-left group cursor-pointer"
            aria-expanded={openSection === "details"}
          >
            <span className="text-xs font-sans uppercase tracking-widest font-semibold text-[#1B1717] group-hover:text-[#810100] transition-colors">
              PRODUCT DETAILS
            </span>
            <span className="text-[#810100] text-sm group-hover:scale-110 transition-transform">
              {openSection === "details" ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </span>
          </button>
          {openSection === "details" && (
            <div className="mt-3.5 text-xs text-[#1B1717]/85 font-sans leading-relaxed space-y-2">
              {product.sku && (
                <p>
                  <strong>Collection:</strong> {product.category} • <strong>SKU:</strong> {product.sku}
                </p>
              )}
              <p className="font-semibold text-[#1B1717]">In the Box:</p>
              <ul className="space-y-1.5 list-disc list-inside">
                {(product.inTheBox || product.garmentDetails).map((item, idx) => (
                  <li key={idx} className="marker:text-[#810100]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Accordion 2: DIMENSIONS & MATERIAL */}
        <div className="py-4">
          <button
            type="button"
            onClick={() => toggleSection("dimensions")}
            className="w-full flex items-center justify-between text-left group cursor-pointer"
            aria-expanded={openSection === "dimensions"}
          >
            <span className="text-xs font-sans uppercase tracking-widest font-semibold text-[#1B1717] group-hover:text-[#810100] transition-colors">
              DIMENSIONS & MATERIAL
            </span>
            <span className="text-[#810100] text-sm group-hover:scale-110 transition-transform">
              {openSection === "dimensions" ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </span>
          </button>
          {openSection === "dimensions" && (
            <div className="mt-3.5 text-xs text-[#1B1717]/85 font-sans leading-relaxed space-y-2">
              {product.dimensionsText && (
                <p>
                  <strong>Dimensions:</strong> {product.dimensionsText}
                </p>
              )}
              <p>
                <strong>Material:</strong>{" "}
                {product.materialText ||
                  "Optical-grade shatterproof cast acrylic with silver nitrate reflection coating."}
              </p>
              <p>
                <strong>Frame / Rim:</strong>{" "}
                {product.finishText ||
                  "Laser diamond edge finish with smooth tactile border."}
              </p>
            </div>
          )}
        </div>

        {/* Accordion 3: SHIPPING & RETURNS */}
        <div className="py-4">
          <button
            type="button"
            onClick={() => toggleSection("shipping")}
            className="w-full flex items-center justify-between text-left group cursor-pointer"
            aria-expanded={openSection === "shipping"}
          >
            <span className="text-xs font-sans uppercase tracking-widest font-semibold text-[#1B1717] group-hover:text-[#810100] transition-colors">
              SHIPPING & RETURNS
            </span>
            <span className="text-[#810100] text-sm group-hover:scale-110 transition-transform">
              {openSection === "shipping" ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </span>
          </button>
          {openSection === "shipping" && (
            <div className="mt-3.5 text-xs text-[#1B1717]/85 font-sans leading-relaxed space-y-2">
              <p>
                <strong>Dispatch & Delivery:</strong>{" "}
                {product.shippingNote ||
                  "Dispatched from our studio with tracking across India."}
              </p>
              <p>
                <strong>Returns & Transit Issues:</strong>{" "}
                {product.returnsNote ||
                  "Contact studio support via WhatsApp or email within 48 hours of delivery for any transit issues."}
              </p>
            </div>
          )}
        </div>

        {/* Accordion 4: USER MANUAL — MOUNTING & CARE */}
        <div className="py-4">
          <button
            type="button"
            onClick={() => toggleSection("manual")}
            className="w-full flex items-center justify-between text-left group cursor-pointer"
            aria-expanded={openSection === "manual"}
          >
            <span className="text-xs font-sans uppercase tracking-widest font-semibold text-[#1B1717] group-hover:text-[#810100] transition-colors">
              USER MANUAL — MOUNTING & CARE
            </span>
            <span className="text-[#810100] text-sm group-hover:scale-110 transition-transform">
              {openSection === "manual" ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </span>
          </button>
          {openSection === "manual" && (
            <div className="mt-3.5 text-xs text-[#1B1717]/85 font-sans leading-relaxed space-y-2">
              {product.userManual ? (
                <>
                  <p>
                    <strong>Before Mounting:</strong> {product.userManual.beforeMounting}
                  </p>
                  <p>
                    <strong>Mounting:</strong> {product.userManual.mounting}
                  </p>
                  <p>
                    <strong>Care:</strong> {product.userManual.care}
                  </p>
                </>
              ) : (
                <ul className="space-y-1.5 list-disc list-inside">
                  {product.washCare.map((item, idx) => (
                    <li key={idx} className="marker:text-[#810100]">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Accordion 5: PRODUCT FAQS */}
        {product.faqs && product.faqs.length > 0 && (
          <div className="py-4">
            <button
              type="button"
              onClick={() => toggleSection("faqs")}
              className="w-full flex items-center justify-between text-left group cursor-pointer"
              aria-expanded={openSection === "faqs"}
            >
              <span className="text-xs font-sans uppercase tracking-widest font-semibold text-[#1B1717] group-hover:text-[#810100] transition-colors">
                PRODUCT FAQS
              </span>
              <span className="text-[#810100] text-sm group-hover:scale-110 transition-transform">
                {openSection === "faqs" ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>
            {openSection === "faqs" && (
              <div className="mt-3.5 text-xs text-[#1B1717]/85 font-sans leading-relaxed space-y-3">
                {product.faqs.map((faq, idx) => (
                  <div key={idx}>
                    <p className="font-semibold text-[#1B1717]">{faq.q}</p>
                    <p className="mt-0.5 text-[#5D5552]">{faq.a}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
