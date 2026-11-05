"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShopifyProduct } from "@/types/shopify";
import { ProductCard } from "@/components/cards/ProductCard";
import { ArrowRight, Flame, Sparkles, SlidersHorizontal } from "lucide-react";

interface BestsellersSectionProps {
  products: ShopifyProduct[];
}

export function BestsellersSection({ products }: BestsellersSectionProps) {
  const [activeCategory, setActiveCategory] = useState("all");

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

  return (
    <section id="collection" className="py-24 bg-[#0a0a0b] text-white border-t border-neutral-900 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase tracking-widest mb-2">
              <Sparkles className="w-4 h-4" />
              <span>THE COMPLETE 2026 CATALOGUE</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-black tracking-tight">
              Curated Reflections<span className="text-amber-400">.</span>
            </h2>
            <p className="text-neutral-400 text-sm mt-2 font-sans font-light max-w-xl">
              Precision laser-cut optical cast acrylic mirrors, panoramic selfie convex curves, and undulating fluid art pieces.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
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
                  className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider transition-all duration-200 flex items-center gap-1.5 ${
                    activeCategory === cat.id
                      ? "bg-white text-neutral-950 font-bold shadow-md scale-105"
                      : "bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800 hover:border-neutral-700"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className="opacity-60 text-[10px]">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} priority={idx < 3} />
          ))}
        </div>

        {/* Studio Specs Bar */}
        <div className="mt-20 p-8 rounded-2xl bg-neutral-900/50 border border-neutral-800/80 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs font-mono">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <div>
              <span className="text-white font-bold block">100% SHATTERPROOF WARRANTY</span>
              <span className="text-neutral-400">Zero glass shards • 5x lighter than glass</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <div>
              <span className="text-white font-bold block">ZERO NAIL MOUNTING INCLUDED</span>
              <span className="text-neutral-400">3M Command strips & swivel kits in every box</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <div>
              <span className="text-white font-bold block">DIRECT SHOPIFY CHECKOUT</span>
              <span className="text-neutral-400">Razorpay, UPI, NetBanking & Cards</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
