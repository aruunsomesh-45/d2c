"use client";

import React, { useState } from "react";
import { ShopifyProduct, ShopifyVariant } from "@/types/shopify";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import {
  ShoppingBag,
  Zap,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  MapPin,
  Clock,
  Plus,
  Minus,
} from "lucide-react";

interface VariantSelectorProps {
  product: ShopifyProduct;
}

export function VariantSelector({ product }: VariantSelectorProps) {
  const { addToCart, proceedToCheckout } = useCart();
  const variants = product.variants.edges.map((e) => e.node);
  const [selectedVariant, setSelectedVariant] = useState<ShopifyVariant>(
    variants[0] || {
      id: "fallback",
      title: "Default",
      availableForSale: true,
      price: product.priceRange.minVariantPrice,
    }
  );

  const [quantity, setQuantity] = useState(1);
  const [pinCode, setPinCode] = useState("");
  const [deliveryResult, setDeliveryResult] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const price = parseFloat(selectedVariant.price.amount);
  const compareAtPrice = selectedVariant.compareAtPrice
    ? parseFloat(selectedVariant.compareAtPrice.amount)
    : product.compareAtPriceRange?.minVariantPrice?.amount
    ? parseFloat(product.compareAtPriceRange.minVariantPrice.amount)
    : null;

  const handleAddToCart = () => {
    const mainImage = product.images.edges[0]?.node?.url || "";

    addToCart(
      {
        variantId: selectedVariant.id,
        productId: product.id,
        title: product.title,
        variantTitle: selectedVariant.title !== "Default Title" ? selectedVariant.title : undefined,
        handle: product.handle,
        price: price,
        currency: selectedVariant.price.currencyCode,
        imageUrl: selectedVariant.image?.url || mainImage,
      },
      quantity
    );

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = async () => {
    handleAddToCart();
    setTimeout(() => {
      proceedToCheckout();
    }, 150);
  };

  const checkPinCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode.length === 6 && /^\d+$/.test(pinCode)) {
      setDeliveryResult(`Express Delivery available to ${pinCode} in 2-4 business days (Free)`);
    } else {
      setDeliveryResult("Please enter a valid 6-digit Indian PIN code");
    }
  };

  return (
    <div className="space-y-6">
      {/* Price Header */}
      <div>
        <div className="flex items-baseline gap-3">
          <span className="text-3xl sm:text-4xl font-serif font-black text-white">
            {formatPrice(price, selectedVariant.price.currencyCode)}
          </span>
          {compareAtPrice && compareAtPrice > price && (
            <span className="text-neutral-500 line-through font-mono text-base">
              {formatPrice(compareAtPrice, selectedVariant.price.currencyCode)}
            </span>
          )}
          {compareAtPrice && compareAtPrice > price && (
            <span className="bg-rose-950/80 text-rose-300 text-xs font-mono px-2 py-0.5 rounded border border-rose-900/40">
              Save {Math.round(((compareAtPrice - price) / compareAtPrice) * 100)}%
            </span>
          )}
        </div>
        <p className="text-neutral-400 text-xs mt-1 font-mono">
          Inclusive of all taxes • Free express shipping nationwide
        </p>
      </div>

      {/* Variant Selector */}
      {variants.length > 1 && (
        <div className="space-y-3 pt-2">
          <label className="block text-xs font-mono uppercase tracking-widest text-neutral-300">
            Select Size / Variation:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedVariant(v)}
                className={`p-3 rounded-xl text-left border text-xs font-mono transition-all flex flex-col justify-between ${
                  selectedVariant.id === v.id
                    ? "bg-neutral-900 border-amber-400 text-white shadow-md ring-1 ring-amber-400/30"
                    : "bg-neutral-900/40 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700"
                }`}
              >
                <span className="font-semibold">{v.title}</span>
                <span className="mt-1 text-[11px] text-neutral-400">
                  {formatPrice(v.price.amount, v.price.currencyCode)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity & CTA Buttons */}
      <div className="space-y-3 pt-2">
        <div className="flex gap-4 items-center">
          {/* Quantity Controls */}
          <div className="flex items-center border border-neutral-800 rounded-xl bg-neutral-900 px-2 py-2">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-1.5 text-neutral-400 hover:text-white transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-4 text-sm font-mono font-bold text-white">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="p-1.5 text-neutral-400 hover:text-white transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Bag */}
          <button
            onClick={handleAddToCart}
            className={`flex-1 py-4 px-6 rounded-xl font-mono text-xs font-bold tracking-widest uppercase transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
              added
                ? "bg-emerald-500 text-neutral-950"
                : "bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-700"
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" />
                <span>ADDED TO BAG!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>ADD TO BAG</span>
              </>
            )}
          </button>
        </div>

        {/* Buy Now Instant Checkout */}
        <button
          onClick={handleBuyNow}
          className="w-full bg-white hover:bg-neutral-200 text-neutral-950 py-4 px-6 rounded-xl font-mono text-xs font-black tracking-widest uppercase transition-all duration-200 flex items-center justify-center gap-2 shadow-xl cursor-pointer"
        >
          <Zap className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span>BUY NOW (SHOPIFY CHECKOUT)</span>
        </button>
      </div>

      {/* Pin Code Checker */}
      <div className="pt-4 border-t border-neutral-800/80">
        <label className="block text-xs font-mono uppercase tracking-widest text-neutral-400 mb-2">
          Estimated Delivery Date:
        </label>
        <form onSubmit={checkPinCode} className="flex gap-2">
          <div className="relative flex-1">
            <MapPin className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
            <input
              type="text"
              maxLength={6}
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 6-digit PIN code"
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-600 font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-mono rounded-xl transition-colors"
          >
            Check
          </button>
        </form>
        {deliveryResult && (
          <p
            className={`text-xs font-mono mt-2 flex items-center gap-1.5 ${
              deliveryResult.includes("valid") ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{deliveryResult}</span>
          </p>
        )}
      </div>

      {/* Trust Bullet List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs font-mono text-neutral-400">
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Free Express Pan-India Courier</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>100% Zero-Damage Transit Warranty</span>
        </div>
        <div className="flex items-center gap-2">
          <RotateCcw className="w-4 h-4 text-sky-400 shrink-0" />
          <span>Free 24h Replacement Guarantee</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-yellow-400 shrink-0" />
          <span>Razorpay, UPI & NetBanking</span>
        </div>
      </div>
    </div>
  );
}
