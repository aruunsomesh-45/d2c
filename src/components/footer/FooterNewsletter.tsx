"use client";

import React, { useState } from "react";
import { ArrowRight, Check, Tag, Sliders, RefreshCw } from "lucide-react";

export function FooterNewsletter() {
  const [activeTab, setActiveTab] = useState<"voucher" | "custom">("voucher");

  // Newsletter state
  const [voucherEmail, setVoucherEmail] = useState("");
  const [isSubmittingVoucher, setIsSubmittingVoucher] = useState(false);
  const [voucherSubscribed, setVoucherSubscribed] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  // Custom quote state
  const [customStyle, setCustomStyle] = useState("Convex Selfie Lens");
  const [customEmail, setCustomEmail] = useState("");
  const [isSubmittingCustom, setIsSubmittingCustom] = useState(false);
  const [customSubmitted, setCustomSubmitted] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  const handleSubscribeVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = voucherEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setVoucherError("Please enter a valid email address.");
      return;
    }

    setIsSubmittingVoucher(true);
    setVoucherError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: email.split("@")[0] || "Mirror Club Subscriber",
          email,
          subject: "Mirror Club Newsletter Signup",
          source: "footer-newsletter",
          message: `[Mirror Club Newsletter Signup]\n• Subscriber Email: ${email}`,
        }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || "Could not save your signup right now. Please try again.");
      }

      setVoucherSubscribed(true);
      setVoucherEmail("");
    } catch (err: unknown) {
      setVoucherError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmittingVoucher(false);
    }
  };

  const handleSubmitCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = customEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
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
          name: email.split("@")[0] || "Custom Mirror Inquiry",
          email,
          subject: `Footer Custom Mirror Lead: ${customStyle}`,
          source: "footer-newsletter",
          message: `[Footer Quick Custom Lead]\n• Requested Style: ${customStyle}\n• Client Email: ${email}`,
        }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || "Unable to submit custom quote request. Please try again.");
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
    <div className="mt-6 bg-[#242020] border border-[#EDEBDD]/15 rounded-2xl p-4 sm:p-5 lg:p-6">
      {/* Mode Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-4 pb-3 border-b border-[#EDEBDD]/15">
        <button
          type="button"
          onClick={() => setActiveTab("voucher")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-sans font-medium transition-colors cursor-pointer ${
            activeTab === "voucher"
              ? "bg-[#810100] text-[#EDEBDD] font-semibold"
              : "bg-[#1B1717] text-[#EDEBDD]/75 hover:text-[#EDEBDD] border border-[#EDEBDD]/15"
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>Mirror Club</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("custom")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-sans font-medium transition-colors cursor-pointer ${
            activeTab === "custom"
              ? "bg-[#810100] text-[#EDEBDD] font-semibold"
              : "bg-[#1B1717] text-[#EDEBDD]/75 hover:text-[#EDEBDD] border border-[#EDEBDD]/15"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Custom Mirror Quote</span>
        </button>
      </div>

      {activeTab === "voucher" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          <div className="lg:col-span-5 space-y-1.5">
            <h4 className="font-serif text-lg sm:text-xl font-normal text-[#EDEBDD] tracking-tight">
              Join the Mirror Club<span className="text-[#810100]">.</span>
            </h4>
            <p className="text-[#EDEBDD]/75 text-xs leading-relaxed font-sans max-w-lg">
              Hear first about new mirror drops, limited artist editions, and seasonal releases.
            </p>
          </div>

          <div className="lg:col-span-7">
            {voucherSubscribed ? (
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#1B1717] bg-[#EDEBDD] p-4 rounded-xl font-medium">
                <Check className="w-5 h-5 shrink-0 text-[#810100]" />
                <div>
                  <p className="font-semibold text-sm">You&apos;re on the list!</p>
                  <p className="text-[#5D5552] text-xs mt-0.5">
                    Use code <span className="font-mono font-semibold text-[#810100]">WELCOME10</span> at checkout for 10% off your first mirror.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribeVoucher} className="space-y-2 w-full">
                <div className="flex flex-col sm:flex-row items-stretch gap-2.5 w-full">
                  <div className="relative flex-1">
                    <input
                      type="email"
                      value={voucherEmail}
                      onChange={(e) => setVoucherEmail(e.target.value)}
                      placeholder="Enter your email address"
                      required
                      aria-label="Email address for newsletter"
                      className="w-full bg-[#1B1717] border border-[#EDEBDD]/20 text-[#EDEBDD] text-base sm:text-sm px-4 py-3 rounded-xl focus:outline-none focus:border-[#EDEBDD] placeholder-[#EDEBDD]/45 font-sans transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingVoucher}
                    aria-label="Join Mirror Club"
                    className="bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-semibold py-3 px-6 rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 shrink-0 whitespace-nowrap disabled:opacity-60"
                  >
                    {isSubmittingVoucher ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <span>Join</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
                {voucherError && (
                  <p role="alert" className="text-xs text-[#F5C2C0]">{voucherError}</p>
                )}
              </form>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          <div className="lg:col-span-5 space-y-1.5">
            <h4 className="font-serif text-lg sm:text-xl font-normal text-[#EDEBDD] tracking-tight">
              Design a Custom Mirror<span className="text-[#810100]">.</span>
            </h4>
            <p className="text-[#EDEBDD]/75 text-xs leading-relaxed font-sans max-w-lg">
              Custom sizes, cutout shapes, engravings, and cafe or event mirrors—quote sent within 24 hours.
            </p>
          </div>

          <div className="lg:col-span-7">
            {customSubmitted ? (
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#1B1717] bg-[#EDEBDD] p-4 rounded-xl font-medium">
                <Check className="w-5 h-5 shrink-0 text-[#810100]" />
                <div>
                  <p className="font-semibold text-sm">Custom Request Received!</p>
                  <p className="text-[#5D5552] text-xs mt-0.5">
                    Our Chennai studio team will email your mockup and quote within 24 hours.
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
                    className="bg-[#1B1717] border border-[#EDEBDD]/20 text-[#EDEBDD] text-xs px-3.5 py-3 rounded-xl focus:outline-none focus:border-[#EDEBDD] font-sans transition-colors cursor-pointer"
                  >
                    <option value="Convex Selfie Lens" className="bg-[#1B1717] text-[#EDEBDD]">Convex Selfie Lens</option>
                    <option value="Pop-Culture Silhouette" className="bg-[#1B1717] text-[#EDEBDD]">Pop-Culture Silhouette</option>
                    <option value="Organic Wavy Profile" className="bg-[#1B1717] text-[#EDEBDD]">Organic Wavy Profile</option>
                    <option value="Commercial / Cafe Wall" className="bg-[#1B1717] text-[#EDEBDD]">Commercial / Cafe Wall</option>
                    <option value="Custom Geometric Cut" className="bg-[#1B1717] text-[#EDEBDD]">Custom Geometric Cut</option>
                  </select>

                  <input
                    type="email"
                    required
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="Your email address"
                    aria-label="Email for custom quote"
                    className="bg-[#1B1717] border border-[#EDEBDD]/20 text-[#EDEBDD] text-xs px-3.5 py-3 rounded-xl focus:outline-none focus:border-[#EDEBDD] placeholder-[#EDEBDD]/45 font-sans transition-colors"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-[#EDEBDD]/65 font-sans">
                    Quote and sizing mockup emailed within 24h
                  </span>

                  <button
                    type="submit"
                    disabled={isSubmittingCustom}
                    className="bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-semibold py-2.5 px-5 rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap disabled:opacity-60"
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
                  <p role="alert" className="text-[#F5C2C0] text-xs mt-1">{customError}</p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
