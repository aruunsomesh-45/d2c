"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { X, Sparkles, Check, Copy, ArrowRight, ShieldCheck, Tag } from "lucide-react";

export function LeadCaptureModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const backdropRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Trigger modal when user opens the website
  useEffect(() => {
    // Check if user already dismissed or submitted in this session
    const hasSeenModal = sessionStorage.getItem("juztmirrors_lead_dismissed");
    if (hasSeenModal) return;

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  // GSAP Entrance animation when modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (backdropRef.current && modalRef.current) {
      const tl = gsap.timeline();

      tl.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.35, ease: "power2.out" }
      );

      tl.fromTo(
        modalRef.current,
        { opacity: 0, scale: 0.9, y: 30 },
        { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.4)" },
        "-=0.2"
      );

      if (contentRef.current) {
        tl.fromTo(
          contentRef.current.children,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.35, stagger: 0.06, ease: "power2.out" },
          "-=0.3"
        );
      }
    }
  }, [isOpen]);

  const handleClose = () => {
    if (backdropRef.current && modalRef.current) {
      const tl = gsap.timeline({
        onComplete: () => {
          setIsOpen(false);
          sessionStorage.setItem("juztmirrors_lead_dismissed", "true");
        },
      });

      tl.to(modalRef.current, {
        opacity: 0,
        scale: 0.94,
        y: 20,
        duration: 0.25,
        ease: "power2.in",
      });
      tl.to(backdropRef.current, { opacity: 0, duration: 0.2 }, "-=0.15");
    } else {
      setIsOpen(false);
      sessionStorage.setItem("juztmirrors_lead_dismissed", "true");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;

    setIsLoading(true);

    // Save lead in localStorage for persistence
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

      // Micro-animation for success state transition
      if (modalRef.current) {
        gsap.fromTo(
          modalRef.current,
          { scale: 0.97 },
          { scale: 1, duration: 0.3, ease: "elastic.out(1.2, 0.4)" }
        );
      }
    }, 600);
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

  // Close on Escape key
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
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-headline"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === backdropRef.current) handleClose();
      }}
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-xl bg-[#fefff5] rounded-3xl border border-[#e5e0cb] shadow-2xl overflow-hidden my-auto"
      >
        {/* Top Header Accent Banner */}
        <div className="bg-[#660707] text-[#fefff5] py-2 px-6 flex items-center justify-between text-[11px] font-mono tracking-widest uppercase">
          <div className="flex items-center gap-2 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#f8f3dd]" />
            <span>COLLECTOR PRIVILEGE • 15% OFF</span>
          </div>
          <span className="hidden sm:inline text-[#fefff5]/80 font-normal">LIMITED TIME WELCOME</span>
        </div>

        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#f8f3dd] hover:bg-[#141414] text-[#141414] hover:text-[#fefff5] border border-[#e5e0cb] flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm group"
          aria-label="Close modal"
        >
          <X className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
        </button>

        <div ref={contentRef} className="p-6 sm:p-10">
          {!submitted ? (
            <>
              {/* Brand Emblem & Headline */}
              <div className="flex items-center gap-2.5 mb-4">
                <div className="relative w-7 h-7 rounded-full overflow-hidden shrink-0 ring-1 ring-[#660707]/30">
                  <Image
                    src="/icon.png"
                    alt="juztmirrors emblem"
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </div>
                <span className="font-serif italic text-lg font-bold text-[#141414]">
                  juztmirrors<span className="text-[#660707]">.</span>
                </span>
              </div>

              <h2
                id="modal-headline"
                className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight text-[#141414] leading-tight mb-3"
              >
                Unlock 15% Off Your First Mirror<span className="text-[#660707]">.</span>
              </h2>

              <p className="text-[#736e4e] text-xs sm:text-sm font-sans font-light leading-relaxed mb-6">
                Join our private Collector’s Circle for secret archival releases, bespoke commission invitations, and an immediate 15% voucher applied across our entire catalog.
              </p>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="lead-name" className="block text-[10.5px] font-mono uppercase tracking-wider text-[#736e4e] mb-1 font-semibold">
                    YOUR NAME
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya Roy"
                    className="w-full px-4 py-3 bg-[#f8f3dd]/70 border border-[#e5e0cb] rounded-xl text-sm text-[#141414] placeholder:text-[#736e4e]/50 focus:outline-hidden focus:border-[#660707] focus:ring-2 focus:ring-[#660707]/15 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="lead-contact" className="block text-[10.5px] font-mono uppercase tracking-wider text-[#736e4e] mb-1 font-semibold">
                    EMAIL OR WHATSAPP NUMBER <span className="text-[#660707]">*</span>
                  </label>
                  <input
                    id="lead-contact"
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="e.g. maya@studio.com or +91 98765 43210"
                    className="w-full px-4 py-3 bg-[#f8f3dd]/70 border border-[#e5e0cb] rounded-xl text-sm text-[#141414] placeholder:text-[#736e4e]/50 focus:outline-hidden focus:border-[#660707] focus:ring-2 focus:ring-[#660707]/15 transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-4 px-6 rounded-xl bg-[#141414] hover:bg-[#660707] text-[#fefff5] font-mono text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 transition-all duration-300 shadow-md hover:shadow-xl active:scale-[0.99] cursor-pointer group disabled:opacity-70"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>CLAIM MY 15% VOUCHER</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </form>

              {/* Trust Indicators */}
              <div className="mt-5 pt-4 border-t border-[#e5e0cb]/60 flex flex-wrap items-center justify-between gap-3 text-[10.5px] font-mono text-[#736e4e]">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#660707]" />
                  <span>100% transit guarantee</span>
                </div>
                <div>•</div>
                <div className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#660707]" />
                  <span>Zero spam, unsubscribe anytime</span>
                </div>
              </div>
            </>
          ) : (
            /* SUCCESS REVEAL STATE */
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-[#660707]/10 text-[#660707] flex items-center justify-center mx-auto mb-4 ring-8 ring-[#660707]/5">
                <Check className="w-7 h-7 stroke-[2.5]" />
              </div>

              <span className="text-[11px] font-mono text-[#660707] font-bold tracking-widest uppercase block mb-1">
                WELCOME TO THE CIRCLE
              </span>

              <h3 className="text-2xl sm:text-3xl font-serif font-black text-[#141414] mb-2">
                Your 15% Voucher is Ready!
              </h3>

              <p className="text-[#736e4e] text-xs sm:text-sm font-sans font-light max-w-md mx-auto mb-6">
                Use the promo code below at checkout to receive flat 15% off your statement mirror order.
              </p>

              {/* Coupon Code Pill */}
              <div className="p-4 bg-[#f8f3dd] border-2 border-dashed border-[#660707]/40 rounded-2xl flex items-center justify-between max-w-sm mx-auto mb-6">
                <div className="text-left">
                  <span className="text-[9.5px] font-mono uppercase tracking-wider text-[#736e4e] block">
                    DISCOUNT VOUCHER
                  </span>
                  <span className="font-mono text-xl sm:text-2xl font-bold tracking-wider text-[#660707]">
                    REFLECT15
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-4 py-2.5 rounded-xl bg-[#141414] hover:bg-[#660707] text-[#fefff5] text-xs font-mono font-bold tracking-wider flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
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
                className="w-full py-3.5 px-6 rounded-xl bg-[#141414] hover:bg-[#660707] text-[#fefff5] font-mono text-xs uppercase tracking-widest font-bold transition-all shadow-md cursor-pointer"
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
