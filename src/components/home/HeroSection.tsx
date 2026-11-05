"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, ShieldCheck, Eye } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative min-h-[85vh] sm:min-h-[90vh] flex items-center justify-center overflow-hidden bg-neutral-950 text-white">
      {/* Background Ambient Glow & Visual */}
      <div className="absolute inset-0 z-0" suppressHydrationWarning>
        <Image
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=85"
          alt="juztmirrors luxury aesthetic mirror hero context"
          fill
          priority
          suppressHydrationWarning
          className="object-cover opacity-25 filter grayscale contrast-125 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/70 to-neutral-950/50" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,10,10,0.8)_100%)]" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center">
        {/* Curated Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-900/80 border border-neutral-700/60 backdrop-blur-md mb-8 animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[11px] font-mono tracking-widest uppercase text-neutral-200">
            2026 Architectural Series • Handcrafted in India
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-black tracking-tighter text-white max-w-5xl leading-[1.08] drop-shadow-2xl">
          Aesthetic Reflections<span className="text-amber-400">.</span> <br />
          <span className="italic font-light text-neutral-300">Modern Sculptural</span> Mirrors
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-sm sm:text-base md:text-lg text-neutral-400 max-w-2xl font-sans font-light leading-relaxed">
          Shatterproof optical cast acrylic silhouettes, wide-angle convex selfie lenses, and organic wavy contours.
          Engineered for creators who treat every wall as a canvas.
        </p>

        {/* Action CTAs */}
        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <Link
            href="/collections/all"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-neutral-950 hover:bg-neutral-200 font-mono text-xs font-bold tracking-widest uppercase transition-all duration-300 shadow-xl flex items-center justify-center gap-2 group"
          >
            <span>SHOP ALL MIRRORS</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/collections/convex-selfie"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-white border border-neutral-700 font-mono text-xs font-semibold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2"
          >
            <Eye className="w-4 h-4 text-amber-400" />
            <span>CONVEX SELFIE SERIES</span>
          </Link>
        </div>

        {/* Floating Trust Pills */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl text-left">
          <div className="bg-neutral-900/60 backdrop-blur-md p-4 rounded-xl border border-neutral-800/80">
            <span className="text-white font-mono text-xs block font-bold">100% SHATTERPROOF</span>
            <span className="text-neutral-400 text-[11px] mt-0.5 block">5x stronger than glass</span>
          </div>

          <div className="bg-neutral-900/60 backdrop-blur-md p-4 rounded-xl border border-neutral-800/80">
            <span className="text-white font-mono text-xs block font-bold">ZERO NAIL MOUNTING</span>
            <span className="text-neutral-400 text-[11px] mt-0.5 block">Flush strips & swivel kits</span>
          </div>

          <div className="bg-neutral-900/60 backdrop-blur-md p-4 rounded-xl border border-neutral-800/80">
            <span className="text-white font-mono text-xs block font-bold">PAN-INDIA DISPATCH</span>
            <span className="text-neutral-400 text-[11px] mt-0.5 block">Free courier tracking</span>
          </div>

          <div className="bg-neutral-900/60 backdrop-blur-md p-4 rounded-xl border border-neutral-800/80">
            <span className="text-white font-mono text-xs block font-bold">TRANSIT GUARANTEE</span>
            <span className="text-neutral-400 text-[11px] mt-0.5 block">Free instant replacement</span>
          </div>
        </div>
      </div>
    </section>
  );
}
