"use client";

import React, { useState } from "react";
import { ArrowRight, Check, Tag, Sliders, RefreshCw } from "lucide-react";

export function FooterNewsletter() {
  const [activeTab, setActiveTab] = useState<"voucher" | "custom">("voucher");

  // Voucher state
  const [voucherEmail, setVoucherEmail] = useState("");
  const [voucherSubscribed, setVoucherSubscribed] = useState(false);

  // Customization state
  const [customStyle, setCustomStyle] = useState("Convex Selfie Lens");
  const [customEmail, setCustomEmail] = useState("");
  const [isSubmittingCustom, setIsSubmittingCustom] = useState(false);
  const [customSubmitted, setCustomSubmitted] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  const handleSubscribeVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (voucherEmail && voucherEmail.includes("@")) {
      setVoucherSubscribed(true);
      setVoucherEmail("");
    }
  };

  const handleSubmitCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail || !customEmail.includes("@")) {
      setCustomError("Please enter a valid email address.");
      return;
    }

    setIsSubmittingCustom(true);
    setCustomError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customEmail.split("@")[0] || "Custom Mirror Inquiry",
          email: customEmail.trim(),
          subject: `Footer Custom Mirror Lead: ${customStyle}`,
          source: "footer-newsletter",
          message: `[Footer Quick Custom Lead]\n• Requested Style: ${customStyle}\n• Client Email: ${customEmail.trim()}`,
        }),
      });

      if (!res.ok) {
        throw new Error("Unable to submit customization lead. Please try again.");
      }

      setCustomSubmitted(true);
      setCustomEmail("");
    } catch (err: unknown) {
      setCustomError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmittingCustom(false);
    }
  };

  return (
    <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 sm:p-5 lg:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.6)]">
      {/* Mode Selector Tabs */}
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
        <button
          type="button"
          onClick={() => setActiveTab("voucher")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer ${
            activeTab === "voucher"
              ? "bg-[#FFC928] text-[#07080A] font-semibold shadow-[0_0_15px_rgba(255,201,40,0.35)]"
              : "bg-white/[0.05] text-neutral-400 hover:text-white hover:bg-white/[0.1] border border-white/10"
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>10% Off Voucher</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("custom")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer ${
            activeTab === "custom"
              ? "bg-[#FFC928] text-[#07080A] font-semibold shadow-[0_0_15px_rgba(255,201,40,0.35)]"
              : "bg-white/[0.05] text-neutral-400 hover:text-white hover:bg-white/[0.1] border border-white/10"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Custom Mirror Commission</span>
        </button>
      </div>

      {activeTab === "voucher" ? (
        /* TAB 1: 10% VOUCHER BENEFIT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          <div className="lg:col-span-5 space-y-1.5">
            <h4 className="font-serif text-lg sm:text-xl font-normal text-white tracking-tight">
              Receive 10% Off Your First Mirror<span className="text-[#FFC928]">.</span>
            </h4>
            <p className="text-neutral-400 text-xs leading-relaxed font-sans max-w-lg">
              Join our inner circle for limited-edition release drops, private studio access &amp; interior architectural insights.
            </p>
          </div>

          <div className="lg:col-span-7">
            {voucherSubscribed ? (
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#07080A] bg-gradient-to-r from-[#FFC928] to-[#FFD700] p-4 rounded-xl font-medium shadow-[0_0_20px_rgba(255,201,40,0.3)]">
                <Check className="w-5 h-5 shrink-0 text-[#07080A]" />
                <div>
                  <p className="font-semibold text-sm">Welcome to The Mirror Club!</p>
                  <p className="text-neutral-900 text-xs mt-0.5">
                    Use coupon code <strong className="font-mono bg-black/15 px-1.5 py-0.5 rounded">JUZT10</strong> at checkout for 10% off.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribeVoucher} className="flex flex-col sm:flex-row items-stretch gap-2.5 w-full">
                <div className="relative flex-1">
                  <input
                    type="email"
                    value={voucherEmail}
                    onChange={(e) => setVoucherEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    aria-label="Email address for voucher"
                    className="w-full bg-white/[0.05] border border-white/15 text-white text-base sm:text-sm px-4 py-3 rounded-xl focus:outline-none focus:border-[#FFC928] focus:ring-1 focus:ring-[#FFC928] placeholder-neutral-500 font-sans transition-all backdrop-blur-md"
                  />
                </div>

                <button
                  type="submit"
                  aria-label="Claim voucher"
                  className="bg-gradient-to-r from-[#FFC928] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFC928] text-[#07080A] font-bold py-3 px-5 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,201,40,0.3)] border border-[#FFC928] shrink-0 whitespace-nowrap"
                >
                  <span>Claim 10% Off</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        /* TAB 2: FOOTER CUSTOMIZATION LEAD GENERATION */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          <div className="lg:col-span-5 space-y-1.5">
            <h4 className="font-serif text-lg sm:text-xl font-normal text-white tracking-tight">
              Design a Bespoke Mirror<span className="text-[#FFC928]">.</span>
            </h4>
            <p className="text-neutral-400 text-xs leading-relaxed font-sans max-w-lg">
              Custom dimensions, bespoke silhouette cuts, laser engravings, and hospitality commissions. Receive a mockup &amp; quote in 24h.
            </p>
          </div>

          <div className="lg:col-span-7">
            {customSubmitted ? (
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#07080A] bg-gradient-to-r from-[#FFC928] to-[#FFD700] p-4 rounded-xl font-medium shadow-[0_0_20px_rgba(255,201,40,0.3)]">
                <Check className="w-5 h-5 shrink-0 text-[#07080A]" />
                <div>
                  <p className="font-semibold text-sm">Custom Request Dispatched!</p>
                  <p className="text-neutral-900 text-xs mt-0.5">
                    Our studio concierge will review your specs and email your design mockup within 24 hours.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitCustom} className="space-y-2.5 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={customStyle}
                    onChange={(e) => setCustomStyle(e.target.value)}
                    aria-label="Select custom mirror format"
                    className="bg-white/[0.05] border border-white/15 text-neutral-200 text-xs px-3.5 py-3 rounded-xl focus:outline-none focus:border-[#FFC928] font-sans transition-all backdrop-blur-md cursor-pointer"
                  >
                    <option value="Convex Selfie Lens" className="bg-[#0B0C0E] text-white">Convex Selfie Lens</option>
                    <option value="Pop-Culture Silhouette" className="bg-[#0B0C0E] text-white">Pop-Culture Silhouette</option>
                    <option value="Organic Wavy Profile" className="bg-[#0B0C0E] text-white">Organic Wavy Profile</option>
                    <option value="Commercial / Cafe Wall" className="bg-[#0B0C0E] text-white">Commercial / Cafe Wall</option>
                    <option value="Bespoke Geometric Cut" className="bg-[#0B0C0E] text-white">Bespoke Geometric Cut</option>
                  </select>

                  <input
                    type="email"
                    required
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="Your email address"
                    aria-label="Email for custom quote"
                    className="bg-white/[0.05] border border-white/15 text-white text-xs px-3.5 py-3 rounded-xl focus:outline-none focus:border-[#FFC928] placeholder-neutral-500 font-sans transition-all backdrop-blur-md"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-neutral-400 font-sans">
                    Fast quote + 3D material preview delivered to inbox
                  </span>

                  <button
                    type="submit"
                    disabled={isSubmittingCustom}
                    className="bg-gradient-to-r from-[#FFC928] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFC928] text-[#07080A] font-bold py-2.5 px-5 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(255,201,40,0.3)] border border-[#FFC928] shrink-0 whitespace-nowrap disabled:opacity-60"
                  >
                    {isSubmittingCustom ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>Get Custom Quote</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {customError && (
                  <p className="text-red-400 text-xs mt-1">{customError}</p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
