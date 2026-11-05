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
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#fefff5] text-[#141414] border-l border-[#e5e0cb] shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-5 border-b border-[#e5e0cb] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="font-mono text-sm tracking-widest uppercase font-bold text-[#141414]">Your Bag</h2>
              <span className="bg-[#f8f3dd] text-[#736e4e] font-mono text-xs px-2.5 py-0.5 rounded-full border border-[#e5e0cb] font-semibold">
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
              </span>
            </div>
            <button
              onClick={closeCart}
              className="text-[#736e4e] hover:text-[#141414] p-1 rounded-lg hover:bg-[#f8f3dd] transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="bg-[#f8f3dd] px-5 py-3 border-b border-[#e5e0cb]">
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              {remainingForFreeShipping > 0 ? (
                <span className="text-[#3a392d]">
                  Add <strong className="text-[#660707] font-bold">{formatPrice(remainingForFreeShipping)}</strong> for Free Express Shipping
                </span>
              ) : (
                <span className="text-[#660707] font-medium flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  You unlocked Free Express Shipping!
                </span>
              )}
              <span className="text-[#736e4e] font-medium">{progressPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#e5e0cb] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#660707] rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#f8f3dd] border border-[#e5e0cb] flex items-center justify-center text-[#736e4e]">
                  <Sparkles className="w-8 h-8 text-[#660707]" />
                </div>
                <div>
                  <h3 className="font-mono text-sm uppercase tracking-wider text-[#141414] font-bold">Your bag is empty</h3>
                  <p className="text-[#736e4e] text-xs mt-1 max-w-xs">
                    Explore our viral beverage silhouettes, convex selfie mirrors, and organic wavy designs.
                  </p>
                </div>
                <button
                  onClick={closeCart}
                  className="mt-2 bg-[#141414] text-[#fefff5] px-5 py-2.5 rounded-full text-xs font-mono tracking-wider hover:bg-[#660707] transition-colors cursor-pointer"
                >
                  <Link href="/collections/all">EXPLORE BESTSELLERS</Link>
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.variantId}
                  className="flex gap-4 p-3 bg-[#f8f3dd] rounded-xl border border-[#e5e0cb] shadow-xs"
                >
                  <div className="relative w-20 h-24 rounded-lg overflow-hidden bg-[#fefff5] border border-[#e5e0cb] shrink-0">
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
                          className="text-[#141414] text-xs font-medium hover:text-[#660707] transition-colors truncate"
                        >
                          {item.title}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.variantId)}
                          className="text-[#736e4e] hover:text-[#660707] transition-colors p-1"
                          aria-label={`Remove ${item.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.variantTitle && (
                        <p className="text-[#736e4e] text-[11px] font-mono mt-0.5 truncate">
                          {item.variantTitle}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-[#e5e0cb] rounded-lg bg-[#fefff5]">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="p-1 text-[#736e4e] hover:text-[#141414] transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-mono text-[#141414] font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="p-1 text-[#736e4e] hover:text-[#141414] transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-[#141414] font-mono text-xs font-semibold">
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
            <div className="p-5 border-t border-[#e5e0cb] bg-[#fefff5] space-y-4">
              <div className="space-y-1.5 font-mono text-xs">
                <div className="flex justify-between text-[#736e4e]">
                  <span>Subtotal</span>
                  <span className="text-[#141414] font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#736e4e]">
                  <span>Delivery</span>
                  <span className={remainingForFreeShipping === 0 ? "text-[#660707] font-semibold" : "text-[#141414]"}>
                    {remainingForFreeShipping === 0 ? "FREE" : "Calculated at checkout"}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-[#141414] pt-2 border-t border-[#e5e0cb]">
                  <span>Estimated Total</span>
                  <span className="text-[#660707] font-mono">{formatPrice(subtotal)}</span>
                </div>
              </div>

              {/* Security info */}
              <div className="flex items-center justify-center gap-2 text-[11px] font-mono text-[#736e4e] bg-[#f8f3dd] py-1.5 rounded-lg border border-[#e5e0cb]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#660707]" />
                <span>Shopify Encrypted Checkout • Razorpay & UPI</span>
              </div>

              {/* Checkout Button */}
              <button
                onClick={proceedToCheckout}
                disabled={isCheckingOut}
                className="w-full bg-[#141414] hover:bg-[#660707] text-[#fefff5] py-3.5 rounded-xl font-mono text-xs font-bold tracking-widest uppercase transition-all duration-200 flex items-center justify-center gap-2 group disabled:opacity-70 shadow-lg cursor-pointer"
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
