"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, CheckCircle2, AlertCircle, Mail, MessageSquare, Clock, MapPin } from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Custom Mirror Commission",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit enquiry");
      }

      setSuccessMessage(data.message || "Message sent successfully!");
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "Custom Mirror Commission",
        message: "",
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-16 sm:py-24 bg-[#f8f3dd] text-[#141414] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#736e4e] hover:text-[#141414] transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO HOME</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Info Side */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-[#660707] font-mono text-xs uppercase tracking-widest block mb-2 font-bold">
                Studio Concierge
              </span>
              <h1 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-[#141414] leading-tight">
                Let's Build Your Dream Reflection<span className="text-[#660707]">.</span>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#3a392d] font-sans font-light leading-relaxed">
                Whether you want a custom dimension pop silhouette for your cafe, need personalized wedding mirror guestbooks, or have questions regarding ongoing orders — our design studio responds within 24 hours.
              </p>
            </div>

            {/* Support channels */}
            <div className="space-y-4 pt-4 border-t border-[#e5e0cb]">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-[#fefff5] rounded-xl text-[#660707] border border-[#e5e0cb] shrink-0 shadow-xs">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#141414] font-bold">Direct Email</h4>
                  <p className="text-[#736e4e] text-xs mt-0.5">concierge@juztmirrors.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-[#fefff5] rounded-xl text-[#736e4e] border border-[#e5e0cb] shrink-0 shadow-xs">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#141414] font-bold">WhatsApp Studio Desk</h4>
                  <p className="text-[#736e4e] text-xs mt-0.5">+91 98765 43210 (Mon–Sat, 10 AM – 7 PM IST)</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-[#fefff5] rounded-xl text-[#141414] border border-[#e5e0cb] shrink-0 shadow-xs">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#141414] font-bold">Studio Workshop</h4>
                  <p className="text-[#736e4e] text-xs mt-0.5">Laser Craft Unit 4B, Industrial Estate, Bengaluru, India</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-7 bg-[#fefff5] p-6 sm:p-10 rounded-2xl border border-[#e5e0cb] shadow-lg">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#141414] mb-6">
              Send an Inquiry
            </h2>

            {successMessage && (
              <div className="mb-6 p-4 rounded-xl bg-[#f8f3dd] border border-[#736e4e]/40 text-[#141414] text-xs flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-[#660707]" />
                <span>{successMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-[#660707] text-xs flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#141414] mb-1.5 font-medium">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Maya Patel"
                    className="w-full bg-[#f8f3dd] border border-[#e5e0cb] rounded-xl px-4 py-3 text-xs text-[#141414] placeholder-[#736e4e]/70 focus:outline-none focus:border-[#660707]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#141414] mb-1.5 font-medium">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="maya@example.com"
                    className="w-full bg-[#f8f3dd] border border-[#e5e0cb] rounded-xl px-4 py-3 text-xs text-[#141414] placeholder-[#736e4e]/70 focus:outline-none focus:border-[#660707]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#141414] mb-1.5 font-medium">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 00000"
                    className="w-full bg-[#f8f3dd] border border-[#e5e0cb] rounded-xl px-4 py-3 text-xs text-[#141414] placeholder-[#736e4e]/70 focus:outline-none focus:border-[#660707]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#141414] mb-1.5 font-medium">
                    Inquiry Type
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-[#f8f3dd] border border-[#e5e0cb] rounded-xl px-4 py-3 text-xs text-[#141414] focus:outline-none focus:border-[#660707]"
                  >
                    <option value="Custom Mirror Commission">Custom Mirror Commission</option>
                    <option value="Order Tracking & Status">Order Tracking & Status</option>
                    <option value="Cafe / Commercial Bulk Order">Cafe / Commercial Bulk Order</option>
                    <option value="Transit Damage Replacement">Transit Damage Replacement</option>
                    <option value="Press / Creator Collab">Press / Creator Collab</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#141414] mb-1.5 font-medium">
                  Message / Custom Project Details *
                </label>
                <textarea
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Tell us about the dimensions, silhouette, wall type, or order ID you are inquiring about..."
                  className="w-full bg-[#f8f3dd] border border-[#e5e0cb] rounded-xl px-4 py-3 text-xs text-[#141414] placeholder-[#736e4e]/70 focus:outline-none focus:border-[#660707]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#141414] hover:bg-[#660707] text-[#fefff5] py-4 px-6 rounded-xl font-mono text-xs font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-60"
              >
                {loading ? (
                  <span>TRANSMITTING MESSAGE...</span>
                ) : (
                  <>
                    <span>SUBMIT INQUIRY</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
