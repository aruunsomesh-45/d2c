"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { ShopifyCollectionSummary } from "@/lib/shopify/products";
import { collectionOrder } from "@/lib/products/featuredOrder";

interface CategoryTile {
  handle: string;
  title: string;
  subtitle: string;
  href: string;
  badge: string;
  image: string;
  alt: string;
}

const FALLBACK_CATEGORIES: CategoryTile[] = [
  {
    handle: "convex-selfie",
    title: "Convex Mirrors",
    subtitle: "Outward-curving fisheye domes that bend the room into a cinematic wide-angle frame.",
    href: "/collections/convex-selfie",
    badge: "BESTSELLER",
    image: "/images/collections/convex-selfie.jpg",
    alt: "Convex dome acrylic mirror on wall",
  },
  {
    handle: "on-repeat-artist-edition",
    title: "Artist Edition",
    subtitle: "Artist-inspired convex mirrors with signature rims, motifs and collector details.",
    href: "/collections/on-repeat-artist-edition",
    badge: "COLLECTIBLE",
    image: "/images/collections/on-repeat-artist-edition.jpg",
    alt: "Pop culture themed acrylic mirror",
  },
  {
    handle: "the-custom-edit",
    title: "Custom Mirrors",
    subtitle: "Bespoke dimensions, vector cuts, and custom logos hand-crafted to your CAD sketch.",
    href: "/collections/the-custom-edit",
    badge: "MADE TO ORDER",
    image: "/images/collections/the-custom-edit.jpg",
    alt: "Custom acrylic mirror commission",
  },
  {
    handle: "beverage-silhouettes",
    title: "Diet Coke Mirror",
    subtitle: "A silver can and a flash of red, laser-cut from high-gloss acrylic.",
    href: "/collections/beverage-silhouettes",
    badge: "POP ART",
    image: "/images/collections/beverage-silhouettes.jpg",
    alt: "Diet Coke acrylic mirror on wall",
  },
];

interface CollectionDiscoveryProps {
  collections?: ShopifyCollectionSummary[];
}

export function CollectionDiscovery({ collections = [] }: CollectionDiscoveryProps) {
  const byHandle = new Map(collections.map((c) => [c.handle, c]));

  const tiles: CategoryTile[] = FALLBACK_CATEGORIES.map((fallback) => {
    const live = byHandle.get(fallback.handle);
    if (!live) return fallback;
    return {
      ...fallback,
      title: live.title || fallback.title,
      subtitle: live.description?.trim() ? live.description : fallback.subtitle,
      image: live.image?.url || fallback.image,
      alt: live.image?.altText || `${live.title || fallback.title} collection`,
    };
  });

  // Append any additional Shopify collections not in the default 4
  for (const live of collections) {
    if (!FALLBACK_CATEGORIES.some((f) => f.handle === live.handle)) {
      tiles.push({
        handle: live.handle,
        title: live.title,
        subtitle: live.description?.trim() || "Explore curated acrylic mirrors in this series.",
        href: `/collections/${live.handle}`,
        badge: "SERIES",
        image: live.image?.url || "/images/hero/hero-convex-mirror.jpg",
        alt: live.image?.altText || `${live.title} collection`,
      });
    }
  }
  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="py-14 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-14 bg-[#EDEBDD] text-[#1B1717] border-b border-[#C9C4B5] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-4">
          <div>
            <h2
              id="collections-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B1717]"
            >
              Find your mirror by shape and style
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#5D5552] mt-2 max-w-xl font-normal">
              Find the shape that matches your personal room aesthetic — from distortion-free fisheye convex lenses to fluid undulating edges.
            </p>
          </div>

          <Link
            href="/collections/all"
            className="inline-flex items-center gap-2 font-sans text-xs sm:text-sm font-semibold text-[#810100] hover:text-[#630000] tracking-wider uppercase group shrink-0"
          >
            <span>View all series</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* 4 Category Tiles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-6 lg:gap-8">
          {collectionOrder(tiles).map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group flex flex-col rounded-2xl overflow-hidden bg-[#F5F3E9] border border-[#C9C4B5] shadow-sm hover:shadow-xl hover:border-[#810100]/60 transition-all duration-300 active:scale-[0.99]"
            >
              {/* Image Container */}
              <div suppressHydrationWarning className="relative aspect-[4/5] w-full overflow-hidden bg-[#1B1717]/10">
                <Image
                  src={cat.image}
                  alt={cat.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  suppressHydrationWarning
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1B1717]/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
              </div>

              {/* Text Meta */}
              <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
                <div>
                  <span className="text-[10px] font-mono text-[#810100] uppercase tracking-wider font-semibold block mb-1">
                    {cat.badge}
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1B1717] group-hover:text-[#810100] transition-colors leading-snug">
                    {cat.title}
                  </h3>
                  <p className="font-sans text-xs text-[#5D5552] mt-1.5 leading-relaxed font-normal">
                    {cat.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#C9C4B5]/60 flex items-center justify-between text-[11px] font-sans font-semibold text-[#810100] uppercase tracking-wider">
                  <span>Explore Series</span>
                  <span className="text-base leading-none">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
