"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShopifyProduct } from "@/types/shopify";
import { ProductCard } from "@/components/cards/ProductCard";
import { ArrowRight, Flame } from "lucide-react";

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
  ];

  const filteredProducts = products.filter((p) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "convex") return p.handle.includes("convex") || p.productType?.toLowerCase().includes("convex");
    if (activeCategory === "beverage") return p.handle.includes("coke") || p.productType?.toLowerCase().includes("beverage");
    if (activeCategory === "wavy") return p.handle.includes("wavy") || p.handle.includes("amoeba") || p.handle.includes("squiggly");
    return true;
  });

  return (
    <section className="py-24 bg-neutral-950 text-white border-t border-neutral-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase tracking-widest mb-2">
              <Flame className="w-4 h-4" />
              <span>Viral Bestsellers</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight">
              Curated Reflections<span className="text-amber-400">.</span>
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider transition-all duration-200 ${
                  activeCategory === cat.id
                    ? "bg-white text-neutral-950 font-bold shadow-md"
                    : "bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800 hover:border-neutral-700"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.slice(0, 6).map((product, idx) => (
            <ProductCard key={product.id} product={product} priority={idx < 2} />
          ))}
        </div>

        {/* View All Bottom Link */}
        <div className="mt-16 text-center">
          <Link
            href="/collections/all"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-800 font-mono text-xs font-semibold tracking-widest uppercase transition-all group"
          >
            <span>VIEW FULL COLLECTION ({products.length} STYLES)</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
