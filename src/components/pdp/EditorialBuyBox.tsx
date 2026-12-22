"use client";

import React, { useRef, useState } from "react";
import { PurchaseBar, Quantity } from "./PurchaseBar";
import Link from "next/link";
import { EditorialProduct, EditorialVariant } from "@/types/editorialProduct";
import { useCart } from "@/context/CartContext";
import { Check, ChevronDown, Truck, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { depositPaise, PREORDER_DEPOSIT_PERCENT } from "@/lib/checkout/preorder";
import {
  InstagramMirrorCustomizer,
  type InstagramMirrorCustomizerHandle,
} from "./InstagramMirrorCustomizer";

const rupees = (paise: number) =>
  (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

interface EditorialBuyBoxProps {
  product: EditorialProduct;
  heading?: string;
}

export function EditorialBuyBox({ product, heading }: EditorialBuyBoxProps) {
  const { addToCart, isOpen, isCheckingOut } = useCart();
  const buyButton = useRef<HTMLButtonElement>(null);
  const [quantity, setQuantity] = useState(1);

  // Find initial available variant
  const initialVariant =
    product.variants.find((v) => v.available) || product.variants[0] || null;

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariant ? initialVariant.id : ""
  );
  const [customInput, setCustomInput] = useState("");
  const [isAdded, setIsAdded] = useState(false);
  const [isSavingDesign, setIsSavingDesign] = useState(false);
  const customizerRef = useRef<InstagramMirrorCustomizerHandle | null>(null);
  const isInstagramCustomMirror =
    product.slug === "instagram-custom-mirror" || product.sku === "JZM-IGM-4824";

  const activeVariant: EditorialVariant | undefined =
    product.variants.find((v) => v.id === selectedVariantId) || initialVariant || undefined;

  const currentPrice = activeVariant ? activeVariant.price : product.sellingPrice;
  const isPriceTba = Boolean(product.isPriceTba) || currentPrice <= 0;
  const currentOriginalPrice =
    activeVariant && activeVariant.compareAtPrice !== null
      ? activeVariant.compareAtPrice
      : product.originalPrice;

  const isSoldOut = !product.availability || (activeVariant && !activeVariant.available);

  // Pre-orders: 40% deposit now (same rule the server uses), the balance is collected before the item ships.
  const unitPaise = Math.round(currentPrice * 100);
  const depositNowPaise = product.isPreorder ? depositPaise([{ unitPaise, quantity, preorder: true }]) : 0;
  const balancePaiseDue = product.isPreorder ? unitPaise * quantity - depositNowPaise : 0;

  const busy = isAdded || isCheckingOut || isSavingDesign;
  const handleAddToCart = async (checkout = false) => {
    if (isSoldOut || isPriceTba || !activeVariant || busy) return;

    if (isInstagramCustomMirror) {
      if (!customizerRef.current) return;
      setIsSavingDesign(true);
      try {
        const saved = await customizerRef.current.exportAndSaveDesign();
        if (!saved) return;

        const songPart = saved.song ? ` · ${saved.song}` : "";
        const variantLabel = `${saved.handle}${songPart}`;
        const customAttributes = [
          { key: "Custom @Handle", value: saved.handle },
          ...(saved.song ? [{ key: "Song title", value: saved.song }] : []),
          ...(saved.caption ? [{ key: "Caption", value: saved.caption }] : []),
          { key: "Mirror Dimensions", value: "48 x 24 in (4 x 2 ft)" },
          { key: "Glass", value: "Clear centre - do not print" },
          { key: "Artwork Source", value: saved.sourceLabel },
          ...(saved.instagramUrl ? [{ key: "Instagram URL", value: saved.instagramUrl }] : []),
          ...Object.entries(saved.counts).filter(([,value]) => value).map(([key,value]) => ({key,value})),
          { key: "Print Design ID", value: saved.designId },
          { key: "Print Design URL", value: saved.designUrl },
        ];

        addToCart(
          {
            variantId: activeVariant.id,
            productId: product.id,
            title: product.title,
            variantTitle: variantLabel,
            handle: product.slug,
            price: activeVariant.price,
            imageUrl: saved.designPath,
            currency: product.currency,
            preorder: Boolean(product.isPreorder),
            lineKey: `mirror:${saved.designId}`,
            customAttributes,
            customPreview: {
              designId: saved.designId,
              designUrl: saved.designUrl,
              designPath: saved.designPath,
              handle: saved.handle,
              sourceLabel: saved.sourceLabel,
            },
          },
          quantity, checkout
        );

        setIsAdded(true);
        setTimeout(() => setIsAdded(false), 600);
      } finally {
        setIsSavingDesign(false);
      }
      return;
    }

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
        preorder: Boolean(product.isPreorder),
      },
      quantity, checkout
    );

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 600);
  };

  return (
    <div className="w-full min-w-0 flex flex-col space-y-5 text-[#1B1717] font-sans">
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
          {heading || product.title}
        </h1>

        {product.isPreorder && (
          <span className="inline-block w-fit rounded-xs bg-[#810100] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#EDEBDD]">
            Pre-order
          </span>
        )}

        {product.subtitle && product.subtitle !== product.category && (
          <p className="text-xs sm:text-sm text-[#5D5552] font-sans">
            {product.subtitle}
          </p>
        )}
      </div>

      {/* 3. Pricing */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {isPriceTba ? (
          <span className="text-xl sm:text-2xl font-serif font-normal text-[#810100]">
            Price to be announced
          </span>
        ) : (
          <>
            <span className="text-2xl sm:text-3xl font-sans font-semibold text-[#810100] tabular-nums">
              ₹{currentPrice.toLocaleString("en-IN")}
            </span>
            {product.isPreorder && (
              <span className="text-xs font-sans text-[#5D5552] tabular-nums">
                Pay ₹{rupees(depositNowPaise)} now ({PREORDER_DEPOSIT_PERCENT}%)
              </span>
            )}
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
        <p className="whitespace-pre-line text-base text-[#1B1717] font-semibold leading-snug">
          {product.shortDescription ||
            product.description ||
            "Shatterproof cast acrylic mirror, cut and finished to order in Chennai with damage-free mounting strips included."}
        </p>
        {product.designStory && product.designStory !== product.shortDescription && (
          <p className="text-sm text-[#5D5552] leading-relaxed">
            {product.designStory}
          </p>
        )}
      </div>

      {/* Interactive Mirror Customizer for JZM-IGM-4824 OR plain custom text input for other mirrors */}
      {isInstagramCustomMirror ? (
        <InstagramMirrorCustomizer
          ref={customizerRef}
          frameWidthIn={product.customMirrorSpec?.frameWidthIn ?? 24}
          frameHeightIn={product.customMirrorSpec?.frameHeightIn ?? 48}
          placeholderHandle="@yourhandle"
        />
      ) : (
        product.customInputLabel && (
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5] text-xs sm:text-sm font-sans text-[#1B1717] placeholder:text-[#5D5552]/70 focus:outline-none focus:border-[#810100]"
            />
            <p className="text-[11px] font-sans text-[#5D5552]">
              Or send your custom details directly via{" "}
              <Link href="/contact" className="text-[#810100] underline underline-offset-2">
                our quote form
              </Link>{" "}
              or Instagram{" "}
              <a
                href="https://www.instagram.com/juztmirrors/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#810100] underline underline-offset-2"
              >
                @juztmirrors
              </a>
              .
            </p>
          </div>
        )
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
                  className={`py-2.5 px-3 rounded-xl text-center transition-all cursor-pointer border text-xs font-sans ${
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

      {!isPriceTba && !isSoldOut && activeVariant && (
        <>
          <div className="flex items-center gap-4 text-sm">
            Quantity <Quantity quantity={quantity} change={setQuantity} busy={busy} />
          </div>
          <PurchaseBar anchor={buyButton} title={[product.title, activeVariant.title !== "Default Title" && activeVariant.title].filter(Boolean).join(" · ")}
            price={currentPrice} original={currentOriginalPrice} deposit={depositNowPaise} quantity={quantity}
            change={setQuantity} purchase={handleAddToCart} busy={busy} hidden={isOpen || isCheckingOut} />
        </>
      )}

      {/* 6. Purchasing Actions (Cherry Red Add to Cart or TBA Enquire) */}
      <div className="space-y-3 pt-1">
        {isPriceTba ? (
          <Link
            href="/contact"
            className="w-full py-4 rounded-xl font-sans text-xs sm:text-sm uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer shadow-sm bg-[#1B1717] hover:bg-[#810100] text-[#EDEBDD]"
          >
            <span>ENQUIRE OR NOTIFY ME</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <button
            ref={buyButton}
            onClick={() => handleAddToCart()}
            disabled={isSoldOut || busy || !activeVariant}
            aria-label="Add to cart"
            className={`w-full py-4 rounded-xl font-sans text-xs sm:text-sm uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-sm ${
              isSoldOut || isSavingDesign
                ? "bg-[#C9C4B5] text-[#5D5552] cursor-not-allowed"
                : isAdded
                ? "bg-[#630000] text-[#EDEBDD] scale-[0.99]"
                : "bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] active:scale-[0.98]"
            }`}
          >
            {isSoldOut ? (
              <span>SOLD OUT</span>
            ) : isSavingDesign ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>SAVING CUSTOM ARTWORK…</span>
              </>
            ) : isAdded ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>ADDED TO BAG</span>
              </>
            ) : isInstagramCustomMirror ? (
              <span>ADD MIRROR TO BAG</span>
            ) : product.isPreorder ? (
              <span>PRE-ORDER · PAY ₹{rupees(depositNowPaise)}</span>
            ) : (
              <span>ADD TO CART</span>
            )}
          </button>
        )}

        {product.isPreorder && !isPriceTba && (
          <div className="rounded-xs border border-[#C9C4B5] bg-[#F5F3E9] p-4 text-xs font-sans leading-relaxed text-[#1B1717]">
            <p className="font-semibold uppercase tracking-wider text-[#810100]">Pre-order terms</p>
            <p className="mt-1.5">
              Pay {PREORDER_DEPOSIT_PERCENT}% now: <strong>₹{rupees(depositNowPaise)}</strong>. The remaining{" "}
              <strong>₹{rupees(balancePaiseDue)}</strong> is requested before the item ships. Pre-orders are made to order.
            </p>
          </div>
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

      <section aria-label="Mirror specifications" className="divide-y divide-[#C9C4B5] border-y border-[#C9C4B5]">
        <InfoGroup title="Product details" expanded>
          <p className="mb-2 font-medium">In the box</p>
          <BulletList items={product.inTheBox || product.garmentDetails} />
        </InfoGroup>
        <InfoGroup title="Dimensions and material" expanded>
          <BulletList items={[
            product.dimensionsText && <><strong>Size</strong>{" "}{product.dimensionsText}</>,
            <><strong>Material</strong>{" "}{product.materialText || "Acrylic mirror"}</>,
            product.finishText && <><strong>Finish</strong>{" "}{product.finishText}</>,
          ]} />
        </InfoGroup>
        {(product.shippingNote || product.returnsNote) && (
          <InfoGroup title="Shipping and returns">
            <BulletList items={[product.shippingNote, product.returnsNote]} />
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#810100] underline underline-offset-4">
              <Link href="/pages/shipping-policy">Shipping policy</Link>
              <Link href="/pages/refund-policy">Returns policy</Link>
            </div>
          </InfoGroup>
        )}
        <InfoGroup title="Mounting and care">
          <BulletList items={product.mountingCare ? [product.mountingCare] : product.washCare} />
        </InfoGroup>
      </section>
    </div>
  );
}

function InfoGroup({title, expanded = false, children}: {
  title: string; expanded?: boolean; children: React.ReactNode;
}) {
  return (
    <details open={expanded} className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[15px] font-semibold hover:text-[#810100] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown aria-hidden size={17} className="shrink-0 text-[#810100] group-open:rotate-180"/>
      </summary>
      <div className="pb-5 text-sm leading-6 text-[#514946]">{children}</div>
    </details>
  );
}

function BulletList({items}: {items: React.ReactNode[]}) {
  return (
    <ul className="list-outside list-disc space-y-1.5 pl-5 marker:text-[#810100] [&_strong]:font-semibold [&_strong]:text-[#1B1717]">
      {items.filter(Boolean).map((item, index) => <li key={index} className="pl-1">{item}</li>)}
    </ul>
  );
}
