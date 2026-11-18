"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";

interface CategoryTile {
  title: string;
  subtitle: string;
  href: string;
  badge: string;
  image: string;
  alt: string;
}

const CATEGORIES: CategoryTile[] = [
  {
    title: "Convex & Selfie Lenses",
    subtitle: "Outward-curving fisheye domes that bend the room into a cinematic wide-angle frame.",
    href: "/collections/convex-selfie",
    badge: "BESTSELLER",
    image: "/images/hero/hero-convex-mirror.jpg",
    alt: "Convex dome acrylic mirror on wall",
  },
  {
    title: "Artist & Theme Editions",
    subtitle: "Pop-culture tributes, album silhouettes, and expressive collectibles.",
    href: "/collections/pop-culture",
    badge: "COLLECTIBLE",
    image: "/images/editorial-red.jpg",
    alt: "Pop culture themed acrylic mirror",
  },
  {
    title: "Custom-Code Mirrors",
    subtitle: "Bespoke dimensions, vector cuts, and custom logos hand-crafted to your CAD sketch.",
    href: "/contact",
    badge: "1-OF-1 COMMISSIONS",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
    alt: "Custom acrylic mirror commission",
  },
  {
    title: "Artistic Canvas & Wavy",
    subtitle: "Fluid undulating borders and asymmetrical silhouettes designed for contemporary decor.",
    href: "/collections/organic-wavy",
    badge: "ORGANIC AESTHETIC",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
    alt: "Organic wavy silhouette acrylic mirror",
  },
];

export function CollectionDiscovery() {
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1717]/5 border border-[#1B1717]/15 text-[11px] sm:text-xs font-sans text-[#810100] mb-3 tracking-widest uppercase font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#810100]" />
              <span>COLLECTION DISCOVERY</span>
            </div>
            <h2
              id="collections-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B1717]"
            >
              Curated by Vibe &amp; Silhouette<span className="text-[#810100]">.</span>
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
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group flex flex-col rounded-2xl overflow-hidden bg-[#F5F3E9] border border-[#C9C4B5] shadow-sm hover:shadow-xl hover:border-[#810100]/60 transition-all duration-300 active:scale-[0.99]"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#1B1717]/10">
                <Image
                  src={cat.image}
                  alt={cat.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1B1717]/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                {/* Badge */}
                <div className="absolute top-3.5 left-3.5">
                  <span className="px-2.5 py-1 rounded-full bg-[#EDEBDD]/90 backdrop-blur-sm text-[#810100] font-sans font-semibold text-[10px] tracking-wider uppercase shadow-xs">
                    {cat.badge}
                  </span>
                </div>

                {/* Arrow Button */}
                <div className="absolute bottom-3.5 right-3.5 w-8 h-8 rounded-full bg-[#EDEBDD] text-[#1B1717] group-hover:bg-[#810100] group-hover:text-[#EDEBDD] flex items-center justify-center transition-colors shadow-md">
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>

              {/* Text Meta */}
              <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
                <div>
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
