"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes("@")) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-[#141414] text-[#fefff5] border-t border-[#141414]">
      {/* Guarantees Bar */}
      <div className="border-b border-[#242424] py-10 bg-[#191919]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#242424] flex items-center justify-center shrink-0 text-[#736e4e]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[#fefff5] font-mono text-sm tracking-wider uppercase font-semibold">Free Express Shipping</h4>
              <p className="text-[#999999] text-xs mt-1 leading-relaxed">
                Fast courier dispatch across all Indian pin codes. Delivered in shock-absorbent multi-layer wood frames.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#242424] flex items-center justify-center shrink-0 text-[#660707]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[#fefff5] font-mono text-sm tracking-wider uppercase font-semibold">100% Transit Guarantee</h4>
              <p className="text-[#999999] text-xs mt-1 leading-relaxed">
                If your mirror arrives damaged or cracked, we dispatch a brand-new replacement within 24 hours with zero questions.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#242424] flex items-center justify-center shrink-0 text-[#fefff5]">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[#fefff5] font-mono text-sm tracking-wider uppercase font-semibold">Optical Cast Acrylic</h4>
              <p className="text-[#999999] text-xs mt-1 leading-relaxed">
                3mm and 4mm shatterproof virgin acrylic sheets offering glass-like clarity with 5x lighter weight.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
        {/* Brand & Manifesto */}
        <div className="lg:col-span-2 space-y-4">
          <Link href="/" className="inline-block">
            <span className="font-serif text-3xl font-black text-[#fefff5] tracking-tight">
              juztmirrors<span className="text-[#660707]">.</span>
            </span>
          </Link>
          <p className="text-[#999999] text-xs leading-relaxed max-w-sm">
            Contemporary sculptural mirrors designed for modern creators, architectural spaces, and vibrant homes.
            Precision-cut in India with premium shatterproof optical acrylic.
          </p>
          <div className="pt-2 flex items-center space-x-4">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-[#222222] border border-[#333333] flex items-center justify-center text-[#999999] hover:text-[#fefff5] hover:border-[#660707] transition-colors"
              aria-label="Instagram"
            >
              <InstagramIcon className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Collections */}
        <div>
          <h5 className="font-mono text-xs uppercase tracking-widest text-[#736e4e] mb-4 font-bold">Collections</h5>
          <ul className="space-y-2.5 text-xs text-[#999999] font-sans">
            <li>
              <Link href="/collections/all" className="hover:text-[#fefff5] transition-colors">
                All Mirrors
              </Link>
            </li>
            <li>
              <Link href="/collections/convex-selfie" className="hover:text-[#fefff5] transition-colors">
                Convex & Selfie
              </Link>
            </li>
            <li>
              <Link href="/collections/beverage-silhouettes" className="hover:text-[#fefff5] transition-colors">
                Beverage Silhouettes
              </Link>
            </li>
            <li>
              <Link href="/collections/organic-wavy" className="hover:text-[#fefff5] transition-colors">
                Organic Wavy
              </Link>
            </li>
            <li>
              <Link href="/collections/pop-culture" className="hover:text-[#fefff5] transition-colors">
                Pop-Culture & Music
              </Link>
            </li>
          </ul>
        </div>

        {/* Studio & Help */}
        <div>
          <h5 className="font-mono text-xs uppercase tracking-widest text-[#736e4e] mb-4 font-bold">Support & Studio</h5>
          <ul className="space-y-2.5 text-xs text-[#999999] font-sans">
            <li>
              <Link href="/contact" className="hover:text-[#fefff5] transition-colors">
                Contact & Concierge
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="hover:text-[#fefff5] transition-colors">
                Mounting Guide & FAQs
              </Link>
            </li>
            <li>
              <Link href="/#story" className="hover:text-[#fefff5] transition-colors">
                The juztmirrors Story
              </Link>
            </li>
            <li>
              <span className="text-[#666666]">Shipping Policy (3-5 Days)</span>
            </li>
            <li>
              <span className="text-[#666666]">Transit Damage Warranty</span>
            </li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h5 className="font-mono text-xs uppercase tracking-widest text-[#736e4e] mb-4 font-bold">The Mirror Club</h5>
          <p className="text-[#999999] text-xs mb-3">
            Get 10% off your first mirror and exclusive drops before they sell out.
          </p>
          {subscribed ? (
            <div className="flex items-center gap-2 text-xs text-[#fefff5] bg-[#222222] border border-[#660707] p-2.5 rounded-lg">
              <Check className="w-4 h-4 shrink-0 text-[#660707]" />
              <span>You're in! Check your inbox.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full bg-[#222222] border border-[#333333] text-[#fefff5] text-xs px-3.5 py-2.5 rounded-lg focus:outline-none focus:border-[#660707] pr-10 placeholder-[#666666]"
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1 bottom-1 px-2.5 bg-[#fefff5] hover:bg-[#660707] hover:text-[#fefff5] text-[#141414] rounded text-xs flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Legal / Checkout Bar */}
      <div className="border-t border-[#222222] py-8 bg-[#111111]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-[#736e4e]">
          <p suppressHydrationWarning>© {new Date().getFullYear()} juztmirrors. All rights reserved. Crafted in India.</p>
          <div className="flex items-center gap-3">
            <span>Powered by Shopify</span>
            <span>•</span>
            <span>Razorpay Secure</span>
            <span>•</span>
            <span>UPI / NetBanking / Cards</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
