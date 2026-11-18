"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X, Sparkles, ArrowRight, Check, Copy, ShieldCheck, Tag } from "lucide-react";

export function LeadCaptureModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const isDismissed = sessionStorage.getItem("juztmirrors_lead_dismissed");
    if (isDismissed) return;

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem("juztmirrors_lead_dismissed", "true");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;

    setIsLoading(true);

    try {
      const existingLeads = JSON.parse(localStorage.getItem("juztmirrors_leads") || "[]");
      existingLeads.push({
        name: name.trim() || "Guest Collector",
        contact: contact.trim(),
        date: new Date().toISOString(),
      });
      localStorage.setItem("juztmirrors_leads", JSON.stringify(existingLeads));
    } catch {
      // ignore storage error
    }

    setTimeout(() => {
      setIsLoading(false);
      setSubmitted(true);
    }, 400);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText("REFLECT15");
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="relative w-full max-w-xl bg-[#0B0C0E] rounded-3xl border border-white/15 shadow-2xl overflow-hidden my-auto text-[#EDEBDD]"
      >
        {/* Top Header Accent Banner */}
        <div className="bg-white/[0.05] border-b border-white/10 text-[#FFC928] py-2.5 px-6 flex items-center justify-between text-[11px] font-sans tracking-wider uppercase font-semibold">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
            <span>COLLECTOR PRIVILEGE • 15% OFF</span>
          </div>
          <span className="hidden sm:inline text-neutral-400 font-normal">LIMITED TIME WELCOME</span>
        </div>

        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/[0.08] border border-white/20 text-neutral-300 hover:text-white hover:border-[#FFC928] flex items-center justify-center cursor-pointer transition-colors"
          aria-label="Close modal"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <div className="p-5 sm:p-10">
          {!submitted ? (
            <>
              {/* Brand Emblem & Headline */}
              <div className="flex items-center gap-2.5 mb-3 sm:mb-4">
                <div className="relative w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden shrink-0 ring-1 ring-white/20">
                  <Image
                    src="/icon.png"
                    alt="juztmirrors emblem"
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </div>
                <span className="font-serif italic text-base sm:text-lg font-bold text-[#EDEBDD]">
                  juztmirrors<span className="text-[#FFC928]">.</span>
                </span>
              </div>

              <h2
                id="modal-headline"
                className="text-xl sm:text-3xl lg:text-4xl font-serif font-normal tracking-tight text-[#EDEBDD] leading-tight mb-2 sm:mb-3"
              >
                Unlock 15% Off Your First Mirror<span className="text-[#FFC928]">.</span>
              </h2>

              <p className="text-neutral-300 text-xs sm:text-sm font-sans font-normal leading-relaxed mb-6">
                Join our private Collector’s Circle for secret archival releases, bespoke commission invitations, and an immediate 15% voucher applied across our entire catalog.
              </p>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="lead-name" className="block text-[10.5px] font-sans uppercase tracking-wider text-neutral-300 mb-1 font-medium">
                    YOUR NAME
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya Roy"
                    className="w-full px-4 py-3 bg-white/[0.05] border border-white/20 rounded-xl text-sm text-[#EDEBDD] placeholder:text-neutral-500 focus:outline-hidden focus:border-[#FFC928] focus:ring-1 focus:ring-[#FFC928] transition-colors font-sans"
                  />
                </div>

                <div>
                  <label htmlFor="lead-contact" className="block text-[10.5px] font-sans uppercase tracking-wider text-neutral-300 mb-1 font-medium">
                    EMAIL OR WHATSAPP NUMBER <span className="text-[#FFC928]">*</span>
                  </label>
                  <input
                    id="lead-contact"
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="e.g. maya@studio.com or +91 98765 43210"
                    className="w-full px-4 py-3 bg-white/[0.05] border border-white/20 rounded-xl text-sm text-[#EDEBDD] placeholder:text-neutral-500 focus:outline-hidden focus:border-[#FFC928] focus:ring-1 focus:ring-[#FFC928] transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-4 px-6 rounded-xl bg-gradient-to-r from-[#FFC928] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFC928] text-[#07080A] font-sans text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 transition-all duration-200 border border-[#FFC928]"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-[#07080A]/20 border-t-[#07080A] rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>CLAIM MY 15% VOUCHER</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Trust Indicators */}
              <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[10.5px] font-sans text-neutral-400">
                <div className="flex items-center gap-1.5 font-normal">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FFC928]" />
                  <span>100% transit guarantee</span>
                </div>
                <div>•</div>
                <div className="flex items-center gap-1.5 font-normal">
                  <Tag className="w-3.5 h-3.5 text-[#FFC928]" />
                  <span>Zero spam, unsubscribe anytime</span>
                </div>
              </div>
            </>
          ) : (
            /* SUCCESS REVEAL STATE */
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-r from-[#FFC928] to-[#FFD700] text-[#07080A] flex items-center justify-center mx-auto mb-4 ring-4 ring-[#FFC928]/20">
                <Check className="w-7 h-7 stroke-[2.5]" />
              </div>

              <span className="text-[11px] font-sans text-[#FFC928] font-semibold tracking-wider uppercase block mb-1">
                WELCOME TO THE CIRCLE
              </span>

              <h3 className="text-2xl sm:text-3xl font-serif font-normal text-[#EDEBDD] mb-2">
                Your 15% Voucher is Ready!
              </h3>

              <p className="text-neutral-300 text-xs sm:text-sm font-sans font-normal max-w-md mx-auto mb-6">
                Use the promo code below at checkout to receive flat 15% off your statement mirror order.
              </p>

              {/* Coupon Code Pill */}
              <div className="p-4 bg-white/[0.04] border-2 border-dashed border-[#FFC928]/60 rounded-2xl flex items-center justify-between max-w-sm mx-auto mb-6">
                <div className="text-left">
                  <span className="text-[9.5px] font-sans uppercase tracking-wider text-neutral-400 block font-medium">
                    DISCOUNT VOUCHER
                  </span>
                  <span className="font-sans text-xl sm:text-2xl font-bold tracking-wider text-[#FFC928]">
                    REFLECT15
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-4 py-2.5 rounded-xl bg-white/[0.1] hover:bg-[#FFC928] hover:text-[#07080A] text-white border border-white/15 text-xs font-sans font-semibold tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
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
                className="w-full py-3.5 px-6 rounded-xl bg-[#FFC928] hover:bg-[#FFC928]/90 text-[#1C1D20] font-sans text-xs uppercase tracking-wider font-medium cursor-pointer transition-colors"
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
