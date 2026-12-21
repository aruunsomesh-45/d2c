"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Package, ArrowRight, AlertCircle } from "lucide-react";

interface OrderTrackingResult {
  found: boolean;
  awb?: string;
  company?: string;
  otherAwbs?: string[];

  status?: string;

  message?: string;
}

export default function OrdersPage() {
  const [ready, setReady] = useState(false);
  React.useEffect(() => setReady(true), []);
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OrderTrackingResult | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/track/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: orderNumber.trim(), email: email.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not find an order with those details.");
      }
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lookup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EDEBDD] text-[#1B1717] py-14 sm:py-20">
      <div className="max-w-xl mx-auto px-4 sm:px-6 space-y-8">
        <div>
          <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#810100]">
            Order Status
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#1B1717]">
            Your orders
          </h1>
          <p className="mt-2 text-sm font-sans text-[#5D5552]">
            Enter your order number to check its status.
          </p>
          <h2 className="mt-3 text-sm"><Link href="/contact" className="underline">Order help</Link></h2>
        </div>

        <form aria-busy={!ready}
          onSubmit={handleLookup}
          className="rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] p-6 space-y-4 shadow-xs"
        >
          <div>
            <label htmlFor="order-num" className="block text-[11px] font-sans font-semibold uppercase tracking-wider mb-1.5">
              Order Number
            </label>
            <input
              id="order-num"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="#1001"
              className="w-full rounded-xl border border-[#C9C4B5] bg-[#EDEBDD] px-3.5 py-2.5 text-sm font-sans focus:outline-none focus:border-[#810100]"
            />
          </div>

          <label className="block text-sm">Checkout email (optional, required for tracking numbers)
            <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[#C9C4B5] bg-[#EDEBDD] px-3.5 py-2.5" />
          </label>
          {error && (
            <div className="flex items-center gap-2 text-xs text-[#810100] font-sans">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!ready || loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#810100] hover:bg-[#630000] disabled:opacity-60 px-6 py-3 text-xs font-sans font-semibold uppercase tracking-wider text-[#EDEBDD] transition-colors cursor-pointer"
          >
            <Package className="w-4 h-4" />
            <span>{loading ? "Checking..." : "Find & Track Order"}</span>
          </button>
        </form>

        {result && (
          <div className="rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] p-6 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-[#1B1717]">
              Order status
            </h2>
            {result.message && <p>{result.message}</p>}
            {result.awb && <p>{result.company} · {[result.awb, ...(result.otherAwbs || [])].join(", ")}</p>}
            {result.status && (
              <p className="text-sm font-sans text-[#5D5552]">
                {result.status}
              </p>
            )}

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={result.awb && /^delhivery\b/i.test(result.company || "") ? "/track?awb=" + encodeURIComponent(result.awb) : "/track"}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#810100] px-5 py-2.5 text-xs font-sans font-semibold uppercase tracking-wider text-[#EDEBDD] hover:bg-[#630000]"
              >
                <span>Track with AWB</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href="https://wa.me/message/5YV2AUOGPQF2D1"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1B1717] px-5 py-2.5 text-xs font-sans font-semibold uppercase tracking-wider text-[#1B1717] hover:bg-[#1B1717] hover:text-[#EDEBDD]"
              >
                <span>Verify on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
