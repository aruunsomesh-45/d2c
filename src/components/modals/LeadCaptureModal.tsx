"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { X, ArrowRight, Check, Copy, ShieldCheck, Tag } from "lucide-react";

export function LeadCaptureModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [couponCode, setCouponCode] = useState<string | null>(null);

  // Never open on checkout, cart, order, tracking, or invoice pages.
  const pathname = usePathname();
  const onCheckoutPath =
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/cart") ||
    pathname.startsWith("/orders") ||
    pathname.startsWith("/track") ||
    pathname.startsWith("/invoice");

  useEffect(() => {
    if (onCheckoutPath) {
      setIsOpen(false);
      return;
    }
    const isDismissed = sessionStorage.getItem("juztmirrors_lead_dismissed");
    if (isDismissed) return;

    // Wait long enough for a first-time visitor to see the page before the offer appears.
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 8000);

    return () => clearTimeout(timer);
  }, [onCheckoutPath]);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem("juztmirrors_lead_dismissed", "true");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = contact.trim().toLowerCase();
    if (!email) return;

    // The voucher is sent to an email address, and the lead is saved to Shopify (not only in this browser).
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("Please enter an email address so we can send your voucher.");
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || "Guest Collector",
          email,
          subject: "10% voucher request",
          message: "Asked for the 10% first-order voucher from the website popup.",
          source: "lead-popup",
          website: "",
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.couponCode) {
        setError(body.error || "We could not create your voucher just now. Please try again.");
        return;
      }
      setCouponCode(body.couponCode);
      setSubmitted(true);
    } catch {
      setError("Connection problem. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!couponCode) return;
    navigator.clipboard?.writeText(couponCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShopNow = () => {
    handleClose();
    const collectionEl = document.getElementById("collection");
    if (collectionEl) {
      collectionEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-headline"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto font-sans"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="relative w-full max-w-xl bg-[#EDEBDD] rounded-3xl border border-[#C9C4B5] shadow-2xl overflow-hidden my-auto text-[#1B1717]"
      >
        {/* Top Header Accent Banner */}
        <div className="bg-[#810100]/10 border-b border-[#C9C4B5] text-[#810100] py-2.5 px-6 flex items-center justify-between text-[11px] font-sans tracking-wider uppercase font-semibold">
          <div className="flex items-center gap-2">
            <Tag className="w-3.5 h-3.5 text-[#810100]" />
            <span>FIRST ORDER OFFER</span>
          </div>
          <span className="hidden sm:inline text-[#5D5552] font-normal">10% OFF FIRST MIRROR</span>
        </div>

        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F5F3E9] border border-[#C9C4B5] text-[#1B1717] hover:border-[#810100] flex items-center justify-center cursor-pointer transition-colors"
          aria-label="Close modal"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <div className="p-5 sm:p-10">
          {!submitted ? (
            <>
              {/* Brand Emblem & Headline */}
              <div className="flex items-center gap-2.5 mb-3 sm:mb-4">
                <div className="relative w-6 h-6 sm:w-7 sm:h-7 rounded-lg overflow-hidden shrink-0 ring-1 ring-[#1B1717]/20 bg-[#1B1717]">
                  <Image
                    src="/icon.png"
                    alt="juztmirrors emblem"
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </div>
                <span className="font-serif text-base sm:text-lg font-bold text-[#1B1717]">
                  juztmirrors<span className="text-[#810100]">.</span>
                </span>
              </div>

              <h2
                id="modal-headline"
                className="text-xl sm:text-3xl lg:text-4xl font-serif font-normal tracking-tight text-[#1B1717] leading-tight mb-2 sm:mb-3"
              >
                Get 10% Off Your First Mirror
              </h2>

              <p className="text-[#5D5552] text-xs sm:text-sm font-sans font-normal leading-relaxed mb-6">
                Enter your email to generate a 10% welcome code for your first JuztMirrors order.
              </p>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="lead-name" className="block text-[10.5px] font-sans uppercase tracking-wider text-[#1B1717] mb-1 font-semibold">
                    YOUR NAME
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya Roy"
                    className="w-full px-4 py-3 bg-[#F5F3E9] border border-[#C9C4B5] rounded-xl text-sm text-[#1B1717] placeholder:text-[#5D5552] focus:outline-none focus:border-[#810100] focus:ring-1 focus:ring-[#810100] transition-colors font-sans"
                  />
                </div>

                <div>
                  <label htmlFor="lead-contact" className="block text-[10.5px] font-sans uppercase tracking-wider text-[#1B1717] mb-1 font-semibold">
                    EMAIL ADDRESS <span className="text-[#810100]">*</span>
                  </label>
                  <input
                    id="lead-contact"
                    type="email"
                    autoComplete="email"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="e.g. maya@studio.com"
                    className="w-full px-4 py-3 bg-[#F5F3E9] border border-[#C9C4B5] rounded-xl text-sm text-[#1B1717] placeholder:text-[#5D5552] focus:outline-none focus:border-[#810100] focus:ring-1 focus:ring-[#810100] transition-colors font-sans"
                  />
                  {error && (
                    <p role="alert" className="mt-2 text-xs text-[#810100]">
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-4 px-6 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-sans text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 transition-all duration-200 shadow-sm"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-[#EDEBDD]/20 border-t-[#EDEBDD] rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>CLAIM MY 10% VOUCHER</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Trust Indicators */}
              <div className="mt-5 pt-4 border-t border-[#C9C4B5] flex flex-wrap items-center justify-between gap-3 text-[10.5px] font-sans text-[#5D5552]">
                <div className="flex items-center gap-1.5 font-normal">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#810100]" />
                  <span>100% transit guarantee</span>
                </div>
                <div>•</div>
                <div className="flex items-center gap-1.5 font-normal">
                  <Tag className="w-3.5 h-3.5 text-[#810100]" />
                  <span>Zero spam, unsubscribe anytime</span>
                </div>
              </div>
            </>
          ) : (
            /* SUCCESS REVEAL STATE */
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-[#810100]/15 text-[#810100] border border-[#810100]/30 flex items-center justify-center mx-auto mb-4">
                <Check className="w-7 h-7 stroke-[2.5]" />
              </div>

              <span className="text-[11px] font-sans text-[#810100] font-semibold tracking-wider uppercase block mb-1">
                10% CODE UNLOCKED
              </span>

              <h3 id="modal-headline" className="text-2xl sm:text-3xl font-serif font-normal text-[#1B1717] mb-2">
                Your 10% Voucher is Ready!
              </h3>

              <p className="text-[#5D5552] text-xs sm:text-sm font-sans font-normal max-w-md mx-auto mb-6">
                Enter this code at checkout to take 10% off your first order. It can be used once.
              </p>

              {/* Coupon Code Pill */}
              <div className="p-4 bg-[#F5F3E9] border-2 border-dashed border-[#810100]/50 rounded-2xl flex items-center justify-between max-w-sm mx-auto mb-6">
                <div className="text-left">
                  <span className="text-[9.5px] font-sans uppercase tracking-wider text-[#5D5552] block font-medium">
                    YOUR PROMO CODE
                  </span>
                  <span className="font-sans text-xl sm:text-2xl font-bold tracking-wider text-[#810100] break-all">
                    {couponCode}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-4 py-2.5 rounded-xl bg-[#EDEBDD] hover:bg-[#810100] hover:text-[#EDEBDD] text-[#1B1717] border border-[#C9C4B5] text-xs font-sans font-semibold tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#810100]" />
                      <span>COPIED!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>COPY CODE</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleShopNow}
                className="w-full py-3.5 px-6 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-sans text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors shadow-sm"
              >
                EXPLORE COLLECTION NOW →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
