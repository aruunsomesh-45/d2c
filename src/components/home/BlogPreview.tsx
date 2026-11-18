"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Sparkles, BookOpen } from "lucide-react";

interface Article {
  title: string;
  category: string;
  readTime: string;
  description: string;
  image: string;
  href: string;
}

const ARTICLES: Article[] = [
  {
    title: "How to Style an Acrylic Convex Mirror in a Small Bedroom",
    category: "ROOM STYLING",
    readTime: "4 min read",
    description: "Learn how wide-angle fisheye optics capture natural window light and create the illusion of expanded depth on tight dorm or apartment walls.",
    image: "/images/hero/hero-convex-bookstore.jpg",
    href: "/#story",
  },
  {
    title: "Ideas for Refreshing Your Study Desk Corner on a Budget",
    category: "CREATIVE CORNERS",
    readTime: "3 min read",
    description: "Simple, high-impact aesthetic tweaks that turn a routine laptop setup into a cohesive, Pinterest-worthy workspace without repainting.",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
    href: "/#story",
  },
  {
    title: "How to Choose the Right Mirror Silhouette for Your Aesthetic",
    category: "DESIGN GUIDE",
    readTime: "5 min read",
    description: "Comparing convex domes, organic wavy edges, and laser-cut pop silhouettes to find the exact framing that expresses your room's mood.",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
    href: "/#story",
  },
];

export function BlogPreview() {
  return (
    <section
      id="blogs"
      aria-label="Editorial Room Styling Guides"
      className="py-14 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-14 bg-[#F5F3E9] text-[#1B1717] border-b border-[#C9C4B5] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1717]/5 border border-[#1B1717]/15 text-[11px] sm:text-xs font-sans text-[#810100] mb-3 tracking-widest uppercase font-semibold">
              <BookOpen className="w-3.5 h-3.5 text-[#810100]" />
              <span>EDITORIAL &amp; STYLING JOURNAL</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B1717]">
              Room Styling Notes<span className="text-[#810100]">.</span>
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#5D5552] mt-2 max-w-xl font-normal">
              Practical design guides, lighting tricks, and layout inspiration from our studio team to help you curate your personal sanctuary.
            </p>
          </div>

          <Link
            href="/#story"
            className="inline-flex items-center gap-1.5 font-sans text-xs sm:text-sm font-semibold text-[#810100] hover:text-[#630000] tracking-wider uppercase group shrink-0"
          >
            <span>Read all stories</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* 3 Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {ARTICLES.map((article, idx) => (
            <Link
              key={idx}
              href={article.href}
              className="group flex flex-col rounded-2xl overflow-hidden bg-[#EDEBDD] border border-[#C9C4B5] shadow-xs hover:shadow-lg hover:border-[#810100]/40 transition-all"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1B1717]/10">
                <Image
                  src={article.image}
                  alt={article.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#5D5552] uppercase mb-2">
                    <span className="text-[#810100] font-semibold">{article.category}</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1B1717] group-hover:text-[#810100] transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-[#5D5552] mt-2 leading-relaxed font-normal">
                    {article.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#C9C4B5]/60 flex items-center justify-between text-xs font-sans font-semibold text-[#810100]">
                  <span>Read story</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
