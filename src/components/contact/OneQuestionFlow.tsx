"use client";

import React, { useState } from "react";
import { CheckCircle2, ArrowRight, AlertCircle } from "lucide-react";

const PRODUCT_TYPES = [
  "Custom Mirror (Bespoke Size, Shape & Rim)",
  "Convex Selfie Lens",
  "Pop-Culture Silhouette",
  "Cafe / Commercial Feature Wall",
  "Order Inquiry / Support",
];

export function OneQuestionFlow() {
  const [ready, setReady] = useState(false);
  React.useEffect(() => setReady(true), []);
  const [productType, setProductType] = useState(PRODUCT_TYPES[0]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (description.trim().length < 5) {
      setError("Please add a short description of how the mirror should look.");
      return;
    }

    setIsSubmitting(true);
    try {
      const compiledMessage = [
        `[Custom Mirror Quote]`,
        `• Product Type: ${productType}`,
        `• Email: ${email.trim()}`,
        `• Phone / WhatsApp: ${phone.trim()}`,
        `• Description: ${description.trim()}`,
      ].join("\n");

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: email.split("@")[0] || "Custom Mirror Client",
          email: email.trim(),
          subject: `Custom Inquiry: ${productType}`,
          source: "custom-quote",
          message: compiledMessage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit inquiry. Please try again.");
      }

      setIsSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-[#F5F3E9] border border-[#C9C4B5] rounded-2xl p-6 sm:p-8 text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-full bg-[#810100]/10 text-[#810100] flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1B1717]">
          Quote Request Received
        </h3>
        <p className="text-xs sm:text-sm text-[#5D5552] font-sans max-w-md mx-auto">
          Thank you! Our studio team will review your specs for <strong>{productType}</strong> and reach out via email or WhatsApp within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => {
            setIsSuccess(false);
            setEmail("");
            setPhone("");
            setDescription("");
          }}
          className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[#810100] hover:underline cursor-pointer"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form aria-busy={!ready}
      onSubmit={handleSubmit}
      className="bg-[#F5F3E9] border border-[#C9C4B5] rounded-2xl p-5 sm:p-7 space-y-5 shadow-xs"
    >
      {/* Product Type Hierarchical Dropdown */}
      <div>
        <label htmlFor="quote-product-type" className="block text-[11px] font-sans font-semibold uppercase tracking-wider text-[#1B1717] mb-1.5">
          What kind of mirror do you need?
        </label>
        <select
          id="quote-product-type"
          value={productType}
          onChange={(e) => setProductType(e.target.value)}
          className="w-full bg-[#EDEBDD] border border-[#C9C4B5] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1B1717] focus:outline-none focus:border-[#810100] focus:ring-1 focus:ring-[#810100] font-sans cursor-pointer"
        >
          <optgroup label="Custom &amp; Bespoke">
            <option value="Custom Mirror (Bespoke Size, Shape & Rim)">Custom Mirror (Bespoke Size, Shape &amp; Rim)</option>
            <option value="Pop-Culture Silhouette">Pop-Culture Silhouette</option>
          </optgroup>
          <optgroup label="Signature Mirrors">
            <option value="Convex Selfie Lens">Convex Selfie Lens</option>
          </optgroup>
          <optgroup label="Commercial &amp; Events">
            <option value="Cafe / Commercial Feature Wall">Cafe / Commercial Feature Wall</option>
          </optgroup>
          <optgroup label="Support">
            <option value="Order Inquiry / Support">Order Inquiry / Support</option>
          </optgroup>
        </select>
      </div>

      {/* Email & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="quote-email" className="block text-[11px] font-sans font-semibold uppercase tracking-wider text-[#1B1717] mb-1.5">
            Email Address
          </label>
          <input
            id="quote-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="yourname@domain.com"
            className="w-full bg-[#EDEBDD] border border-[#C9C4B5] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1B1717] placeholder-[#5D5552] focus:outline-none focus:border-[#810100] focus:ring-1 focus:ring-[#810100] font-sans"
          />
        </div>
        <div>
          <label htmlFor="quote-phone" className="block text-[11px] font-sans font-semibold uppercase tracking-wider text-[#1B1717] mb-1.5">
            Phone / WhatsApp
          </label>
          <input
            id="quote-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full bg-[#EDEBDD] border border-[#C9C4B5] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1B1717] placeholder-[#5D5552] focus:outline-none focus:border-[#810100] focus:ring-1 focus:ring-[#810100] font-sans"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="quote-description" className="block text-[11px] font-sans font-semibold uppercase tracking-wider text-[#1B1717] mb-1.5">
          How should your mirror look?
        </label>
        <textarea
          id="quote-description"
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe size, shape, frame/rim color, text or artwork..."
          className="w-full bg-[#EDEBDD] border border-[#C9C4B5] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1B1717] placeholder-[#5D5552] focus:outline-none focus:border-[#810100] focus:ring-1 focus:ring-[#810100] font-sans resize-none"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-[#810100] font-sans">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={!ready || isSubmitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#810100] hover:bg-[#630000] disabled:opacity-60 px-6 py-3 text-xs sm:text-sm font-sans font-semibold uppercase tracking-wider text-[#EDEBDD] transition-colors cursor-pointer"
      >
        <span>{isSubmitting ? "Sending..." : "Request Custom Quote"}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}
