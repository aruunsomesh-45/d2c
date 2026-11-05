"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { ShopifyProduct } from "@/types/shopify";
import { ProductCard } from "@/components/cards/ProductCard";
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  LayoutGrid,
  Repeat,
} from "lucide-react";

interface BestsellersSectionProps {
  products: ShopifyProduct[];
}

export function BestsellersSection({ products }: BestsellersSectionProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"loop" | "grid">("loop");
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const categories = [
    { id: "all", label: "ALL MIRRORS" },
    { id: "convex", label: "CONVEX & SELFIE" },
    { id: "beverage", label: "BEVERAGE POP" },
    { id: "wavy", label: "ORGANIC WAVY" },
    { id: "pop", label: "POP-CULTURE & ICONS" },
  ];

  const filteredProducts = products.filter((p) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "convex")
      return p.handle.includes("convex") || p.productType?.toLowerCase().includes("convex");
    if (activeCategory === "beverage")
      return p.handle.includes("coke") || p.productType?.toLowerCase().includes("beverage");
    if (activeCategory === "wavy")
      return (
        p.handle.includes("wavy") ||
        p.handle.includes("amoeba") ||
        p.handle.includes("squiggly") ||
        p.productType?.toLowerCase().includes("wavy")
      );
    if (activeCategory === "pop")
      return (
        p.handle.includes("damn") ||
        p.handle.includes("mclovin") ||
        p.productType?.toLowerCase().includes("pop")
      );
    return true;
  });

  // For the infinite loop, duplicate items to create a seamless infinite stream
  const loopProducts = [...filteredProducts, ...filteredProducts];

  const handleScrollManual = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const offset = direction === "left" ? -380 : 380;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  return (
    <section id="collection" className="py-24 bg-[#f8f3dd] text-[#141414] border-t border-[#e5e0cb] scroll-mt-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 text-[#736e4e] font-mono text-xs uppercase tracking-widest mb-2 font-medium">
              <Sparkles className="w-4 h-4 text-[#660707]" />
              <span>THE 2026 ARCHITECTURAL CATALOGUE</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-[#141414]">
              Curated Reflections<span className="text-[#660707]">.</span>
            </h2>
            <p className="text-[#3a392d] text-sm mt-2 font-sans font-light max-w-xl">
              Precision laser-cut optical cast acrylic mirrors, panoramic selfie curves, and undulating fluid art pieces.
            </p>
          </div>

          {/* View Mode & Loop Controls */}
          <div className="flex items-center gap-3 self-start md:self-end">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-[#fefff5] border border-[#e5e0cb] rounded-full p-1 text-xs font-mono shadow-sm">
              <button
                onClick={() => setViewMode("loop")}
                className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === "loop"
                    ? "bg-[#141414] text-[#fefff5] font-bold shadow-sm"
                    : "text-[#736e4e] hover:text-[#141414]"
                }`}
                title="Continuous Infinite Loop"
              >
                <Repeat className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">LOOP</span>
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#141414] text-[#fefff5] font-bold shadow-sm"
                    : "text-[#736e4e] hover:text-[#141414]"
                }`}
                title="Structured Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">GRID</span>
              </button>
            </div>

            {/* Loop Pause / Play */}
            {viewMode === "loop" && (
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="p-2.5 rounded-full bg-[#fefff5] border border-[#e5e0cb] hover:border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-[#fefff5] transition-all cursor-pointer shadow-sm"
                aria-label={isPaused ? "Play loop" : "Pause loop"}
                title={isPaused ? "Resume auto-loop" : "Pause auto-loop"}
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            )}

            {/* Manual Nudge Arrows */}
            {viewMode === "loop" && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleScrollManual("left")}
                  className="p-2.5 rounded-full bg-[#fefff5] border border-[#e5e0cb] hover:border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-[#fefff5] transition-all cursor-pointer shadow-sm"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleScrollManual("right")}
                  className="p-2.5 rounded-full bg-[#fefff5] border border-[#e5e0cb] hover:border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-[#fefff5] transition-all cursor-pointer shadow-sm"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map((cat) => {
            const count =
              cat.id === "all"
                ? products.length
                : products.filter((p) => {
                    if (cat.id === "convex") return p.handle.includes("convex");
                    if (cat.id === "beverage") return p.handle.includes("coke");
                    if (cat.id === "wavy")
                      return p.handle.includes("wavy") || p.handle.includes("amoeba") || p.handle.includes("squiggly");
                    if (cat.id === "pop") return p.handle.includes("damn") || p.handle.includes("mclovin");
                    return true;
                  }).length;

            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider transition-all duration-200 flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  activeCategory === cat.id
                    ? "bg-[#141414] text-[#fefff5] font-bold shadow-md scale-105"
                    : "bg-[#fefff5] text-[#141414] hover:text-black border border-[#e5e0cb] hover:border-[#141414]"
                }`}
              >
                <span>{cat.label}</span>
                <span className="opacity-60 text-[10px]">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CONTINUOUS INFINITE PRODUCT LOOP VIEW */}
      {viewMode === "loop" ? (
        <div className="relative w-full overflow-hidden py-4">
          {/* Subtle edge fade masks */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-[#f8f3dd] via-[#f8f3dd]/80 to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-[#f8f3dd] via-[#f8f3dd]/80 to-transparent z-10" />

          {/* Marquee Track Container */}
          <div
            ref={scrollContainerRef}
            className="overflow-x-auto scrollbar-none"
            style={{ scrollBehavior: "smooth" }}
          >
            <div className={`product-loop-track gap-6 sm:gap-8 px-4 ${isPaused ? "paused" : ""}`}>
              {loopProducts.map((product, idx) => (
                <div
                  key={`${product.id}-loop-${idx}`}
                  className="w-[280px] sm:w-[320px] md:w-[360px] shrink-0"
                >
                  <ProductCard product={product} priority={idx < 4} />
                </div>
              ))}
            </div>
          </div>

          {/* Micro Helper Status */}
          <div className="text-center mt-6">
            <span className="text-[11px] font-mono text-[#736e4e] uppercase tracking-widest flex items-center justify-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#660707] animate-pulse" />
              Continuous Loop • Hover over any card to pause & inspect
            </span>
          </div>
        </div>
      ) : (
        /* STRUCTURED GRID VIEW */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} priority={idx < 3} />
            ))}
          </div>
        </div>
      )}

      {/* Studio Specs Guarantee Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="p-8 rounded-2xl bg-[#fefff5] border border-[#e5e0cb] shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 text-xs font-mono">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#660707] animate-pulse" />
            <div>
              <span className="text-[#141414] font-bold block">100% SHATTERPROOF WARRANTY</span>
              <span className="text-[#736e4e]">Zero glass shards • 5x lighter than glass</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#736e4e] animate-pulse" />
            <div>
              <span className="text-[#141414] font-bold block">ZERO NAIL MOUNTING INCLUDED</span>
              <span className="text-[#736e4e]">3M Command strips & swivel kits in every box</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#141414] animate-pulse" />
            <div>
              <span className="text-[#141414] font-bold block">DIRECT SHOPIFY CHECKOUT</span>
              <span className="text-[#736e4e]">Razorpay, UPI, NetBanking & Cards</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
