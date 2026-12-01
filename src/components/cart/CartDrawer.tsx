"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { X, Plus, Minus, Trash2, ArrowRight, ShieldCheck, Check, ShoppingBag, Loader2 } from "lucide-react";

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
    checkoutError,
    proceedToCheckout,
  } = useCart();

  const FREE_SHIPPING_THRESHOLD = 2499;
  const progressPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-[#EDEBDD] text-[#1B1717] border-l border-[#C9C4B5] shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#C9C4B5]/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="font-sans text-sm tracking-wider uppercase font-semibold text-[#1B1717]">Your Bag</h2>
              <span className="bg-[#810100]/10 text-[#810100] font-sans text-xs px-2.5 py-0.5 rounded-full border border-[#810100]/20 font-medium">
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
              </span>
            </div>
            <button
              onClick={closeCart}
              className="text-[#5D5552] hover:text-[#810100] p-1.5 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="bg-[#F5F3E9] px-5 py-3 border-b border-[#C9C4B5]/60">
            <div className="flex items-center justify-between text-xs font-sans font-normal mb-2">
              {remainingForFreeShipping > 0 ? (
                <span className="text-[#5D5552]">
                  Add <strong className="text-[#810100] font-semibold">{formatPrice(remainingForFreeShipping)}</strong> for Free Express Shipping
                </span>
              ) : (
                <span className="text-[#810100] font-medium flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#810100]" />
                  You unlocked Free Express Shipping!
                </span>
              )}
              <span className="text-[#810100] font-semibold">{progressPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#C9C4B5]/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#810100] rounded-full transition-all duration-500 shadow-xs"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#F5F3E9] border border-[#C9C4B5] flex items-center justify-center text-[#810100] shadow-xs">
                  <ShoppingBag className="w-8 h-8 text-[#810100]" />
                </div>
                <div>
                  <h3 className="font-sans text-sm uppercase tracking-wider text-[#1B1717] font-semibold">Your bag is empty</h3>
                  <p className="text-[#5D5552] text-xs mt-1 max-w-xs font-sans font-normal">
                    Explore our viral beverage silhouettes, convex selfie mirrors, and organic wavy designs.
                  </p>
                </div>
                <button
                  onClick={closeCart}
                  className="mt-2 bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-semibold px-5 py-2.5 rounded-full text-xs font-sans tracking-wider shadow-sm transition-all cursor-pointer"
                >
                  <Link href="/collections/all">EXPLORE BESTSELLERS</Link>
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.variantId}
                  className="flex gap-4 p-3 bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5] shadow-xs"
                >
                  <div className="relative w-20 h-24 rounded-xl overflow-hidden bg-[#EDEBDD] border border-[#C9C4B5] shrink-0">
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
                          className="text-[#1B1717] text-xs font-bold hover:text-[#810100] transition-colors truncate"
                        >
                          {item.title}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.variantId)}
                          className="text-[#5D5552] hover:text-[#810100] transition-colors p-1 cursor-pointer"
                          aria-label={`Remove ${item.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.variantTitle && (
                        <p className="text-[#5D5552] text-[11px] font-sans font-normal mt-0.5 truncate">
                          {item.variantTitle}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-[#C9C4B5] rounded-lg bg-[#EDEBDD]">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="p-1 text-[#5D5552] hover:text-[#1B1717] transition-colors cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-sans font-medium text-[#1B1717]">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="p-1 text-[#5D5552] hover:text-[#1B1717] transition-colors cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-[#810100] font-sans font-semibold text-xs">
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
            <div className="p-5 border-t border-[#C9C4B5] bg-[#F5F3E9] space-y-4">
              <div className="space-y-1.5 font-sans font-normal text-xs">
                <div className="flex justify-between text-[#5D5552]">
                  <span>Subtotal</span>
                  <span className="text-[#1B1717] font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#5D5552]">
                  <span>Delivery</span>
                  <span className={remainingForFreeShipping === 0 ? "text-[#810100] bg-[#810100]/10 px-2 py-0.5 rounded font-medium border border-[#810100]/20" : "text-[#1B1717]"}>
                    {remainingForFreeShipping === 0 ? "FREE" : "Calculated at checkout"}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-medium text-[#1B1717] pt-2 border-t border-[#C9C4B5]">
                  <span>Estimated Total</span>
                  <span className="text-[#810100] font-sans font-bold text-base">{formatPrice(subtotal)}</span>
                </div>
              </div>

              {/* Security info */}
              <div className="flex items-center justify-center gap-2 text-[11px] font-sans font-normal text-[#5D5552] bg-[#EDEBDD] py-1.5 rounded-lg border border-[#C9C4B5]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#810100]" />
                <span>Shopify Encrypted Checkout • Razorpay &amp; UPI</span>
              </div>

              {checkoutError && (
                <p role="alert" className="mb-3 text-xs text-[#810100]">
                  {checkoutError}
                </p>
              )}

              {/* Checkout Button */}
              <button
                onClick={proceedToCheckout}
                disabled={isCheckingOut}
                className="w-full bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] py-3.5 rounded-xl font-sans text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 group disabled:opacity-70 cursor-pointer transition-all duration-200 shadow-sm"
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
