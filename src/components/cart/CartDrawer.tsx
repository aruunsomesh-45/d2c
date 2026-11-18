"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { X, Plus, Minus, Trash2, ArrowRight, ShieldCheck, Sparkles, Loader2 } from "lucide-react";

export function CartDrawer() {
  const {
    cart,
    isOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    totalQuantity,
    subtotal,
    isCheckingOut,
    proceedToCheckout,
  } = useCart();

  const FREE_SHIPPING_THRESHOLD = 2499;
  const progressPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1C1D20]/80 backdrop-blur-sm transition-opacity duration-300"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-[#0B0C0E]/95 backdrop-blur-2xl text-white border-l border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col justify-between">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="font-sans text-sm tracking-wider uppercase font-medium text-white">Your Bag</h2>
              <span className="bg-white/[0.08] text-white font-sans text-xs px-2.5 py-0.5 rounded-full border border-white/15 font-normal">
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
              </span>
            </div>
            <button
              onClick={closeCart}
              className="text-neutral-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="bg-white/[0.02] px-5 py-3 border-b border-white/10">
            <div className="flex items-center justify-between text-xs font-sans font-normal mb-2">
              {remainingForFreeShipping > 0 ? (
                <span className="text-neutral-300">
                  Add <strong className="text-[#FFC928] font-semibold">{formatPrice(remainingForFreeShipping)}</strong> for Free Express Shipping
                </span>
              ) : (
                <span className="text-white font-medium flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
                  You unlocked Free Express Shipping!
                </span>
              )}
              <span className="text-[#FFC928] font-medium">{progressPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FFC928] to-[#FFD700] rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(255,201,40,0.5)]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-white/[0.05] border border-white/15 flex items-center justify-center text-white shadow-[0_0_20px_rgba(255,201,40,0.15)]">
                  <Sparkles className="w-8 h-8 text-[#FFC928]" />
                </div>
                <div>
                  <h3 className="font-sans text-sm uppercase tracking-wider text-white font-medium">Your bag is empty</h3>
                  <p className="text-neutral-400 text-xs mt-1 max-w-xs font-sans font-normal">
                    Explore our viral beverage silhouettes, convex selfie mirrors, and organic wavy designs.
                  </p>
                </div>
                <button
                  onClick={closeCart}
                  className="mt-2 bg-gradient-to-r from-[#FFC928] to-[#FFD700] text-[#07080A] font-semibold px-5 py-2.5 rounded-full text-xs font-sans tracking-wider border border-[#FFC928] shadow-[0_0_20px_rgba(255,201,40,0.3)] transition-all cursor-pointer"
                >
                  <Link href="/collections/all">EXPLORE BESTSELLERS</Link>
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.variantId}
                  className="flex gap-4 p-3 bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/10 shadow-xs"
                >
                  <div className="relative w-20 h-24 rounded-xl overflow-hidden bg-white/[0.04] border border-white/10 shrink-0">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      suppressHydrationWarning
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-col justify-between flex-1 min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.handle}`}
                          onClick={closeCart}
                          className="text-white text-xs font-bold hover:text-[#FFC928] transition-colors truncate"
                        >
                          {item.title}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.variantId)}
                          className="text-neutral-400 hover:text-red-400 transition-colors p-1 cursor-pointer"
                          aria-label={`Remove ${item.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.variantTitle && (
                        <p className="text-neutral-400 text-[11px] font-sans font-normal mt-0.5 truncate">
                          {item.variantTitle}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-white/15 rounded-lg bg-white/[0.05]">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="p-1 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-sans font-medium text-white">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="p-1 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-[#FFC928] font-sans font-semibold text-xs">
                        {formatPrice(item.price * item.quantity, item.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout Action */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-white/10 bg-[#07080A]/80 backdrop-blur-xl space-y-4">
              <div className="space-y-1.5 font-sans font-normal text-xs">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal</span>
                  <span className="text-white font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Delivery</span>
                  <span className={remainingForFreeShipping === 0 ? "text-[#FFC928] bg-white/[0.08] px-2 py-0.5 rounded font-medium border border-[#FFC928]/40" : "text-white"}>
                    {remainingForFreeShipping === 0 ? "FREE" : "Calculated at checkout"}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-medium text-white pt-2 border-t border-white/10">
                  <span>Estimated Total</span>
                  <span className="text-[#FFC928] font-sans font-semibold">{formatPrice(subtotal)}</span>
                </div>
              </div>

              {/* Security info */}
              <div className="flex items-center justify-center gap-2 text-[11px] font-sans font-normal text-neutral-300 bg-white/[0.04] py-1.5 rounded-lg border border-white/10 backdrop-blur-md">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FFC928]" />
                <span>Shopify Encrypted Checkout • Razorpay &amp; UPI</span>
              </div>

              {/* Checkout Button */}
              <button
                onClick={proceedToCheckout}
                disabled={isCheckingOut}
                className="w-full bg-gradient-to-r from-[#FFC928] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFC928] text-[#07080A] py-3.5 rounded-xl font-sans text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 group disabled:opacity-70 cursor-pointer transition-all duration-300 shadow-[0_0_24px_rgba(255,201,40,0.3)] border border-[#FFC928]"
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting to Shopify Checkout...</span>
                  </>
                ) : (
                  <>
                    <span>PROCEED TO CHECKOUT</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
