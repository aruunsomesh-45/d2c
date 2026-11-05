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
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800">
      {/* Guarantees Bar */}
      <div className="border-b border-neutral-800/80 py-10 bg-neutral-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center shrink-0 text-amber-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-mono text-sm tracking-wider uppercase">Free Express Shipping</h4>
              <p className="text-neutral-400 text-xs mt-1 leading-relaxed">
                Fast courier dispatch across all Indian pin codes. Delivered in shock-absorbent multi-layer wood frames.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center shrink-0 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-mono text-sm tracking-wider uppercase">100% Transit Guarantee</h4>
              <p className="text-neutral-400 text-xs mt-1 leading-relaxed">
                If your mirror arrives damaged or cracked, we dispatch a brand-new replacement within 24 hours with zero questions.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center shrink-0 text-sky-400">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-mono text-sm tracking-wider uppercase">Optical Cast Acrylic</h4>
              <p className="text-neutral-400 text-xs mt-1 leading-relaxed">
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
            <span className="font-serif text-3xl font-black text-white tracking-tight">
              juztmirrors<span className="text-amber-400">.</span>
            </span>
          </Link>
          <p className="text-neutral-400 text-xs leading-relaxed max-w-sm">
            Contemporary sculptural mirrors designed for modern creators, architectural spaces, and vibrant homes.
            Precision-cut in India with premium shatterproof optical acrylic.
          </p>
          <div className="pt-2 flex items-center space-x-4">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors"
              aria-label="Instagram"
            >
              <InstagramIcon className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Collections */}
        <div>
          <h5 className="font-mono text-xs uppercase tracking-widest text-white mb-4">Collections</h5>
          <ul className="space-y-2.5 text-xs text-neutral-400 font-sans">
            <li>
              <Link href="/collections/all" className="hover:text-white transition-colors">
                All Mirrors
              </Link>
            </li>
            <li>
              <Link href="/collections/convex-selfie" className="hover:text-white transition-colors">
                Convex & Selfie
              </Link>
            </li>
            <li>
              <Link href="/collections/beverage-silhouettes" className="hover:text-white transition-colors">
                Beverage Silhouettes
              </Link>
            </li>
            <li>
              <Link href="/collections/organic-wavy" className="hover:text-white transition-colors">
                Organic Wavy
              </Link>
            </li>
            <li>
              <Link href="/collections/pop-culture" className="hover:text-white transition-colors">
                Pop-Culture & Music
              </Link>
            </li>
          </ul>
        </div>

        {/* Studio & Help */}
        <div>
          <h5 className="font-mono text-xs uppercase tracking-widest text-white mb-4">Support & Studio</h5>
          <ul className="space-y-2.5 text-xs text-neutral-400 font-sans">
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                Contact & Concierge
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="hover:text-white transition-colors">
                Mounting Guide & FAQs
              </Link>
            </li>
            <li>
              <Link href="/#story" className="hover:text-white transition-colors">
                The juztmirrors Story
              </Link>
            </li>
            <li>
              <span className="text-neutral-500">Shipping Policy (3-5 Days)</span>
            </li>
            <li>
              <span className="text-neutral-500">Transit Damage Warranty</span>
            </li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h5 className="font-mono text-xs uppercase tracking-widest text-white mb-4">The Mirror Club</h5>
          <p className="text-neutral-400 text-xs mb-3">
            Get 10% off your first mirror and exclusive drops before they sell out.
          </p>
          {subscribed ? (
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/60 p-2.5 rounded-lg">
              <Check className="w-4 h-4 shrink-0" />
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
                  className="w-full bg-neutral-900 border border-neutral-800 text-white text-xs px-3.5 py-2.5 rounded-lg focus:outline-none focus:border-neutral-500 pr-10"
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1 bottom-1 px-2.5 bg-white hover:bg-neutral-200 text-neutral-950 rounded text-xs flex items-center justify-center transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Legal / Checkout Bar */}
      <div className="border-t border-neutral-900 py-8 bg-neutral-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-neutral-500">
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
