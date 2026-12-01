"use client";

import React, { useState, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  ArrowRight,
  Quote,
} from "lucide-react";
import { ProductTestimonial, TestimonialGroup } from "@/types/testimonial";

interface HomeTestimonialShowcaseProps {
  initialTestimonials: ProductTestimonial[];
}

const CATEGORY_TABS: Array<{ key: TestimonialGroup; label: string; collectionHref: string }> = [
  { key: "convex", label: "Acrylic Convex Mirrors", collectionHref: "/collections/convex-selfie" },
  { key: "diet-coke", label: "Diet Coke Mirror", collectionHref: "/collections/beverage-silhouettes" },
  { key: "artistic", label: "Artistic Mirrors", collectionHref: "/collections/on-repeat-artist-edition" },
  { key: "custom", label: "Custom Mirrors", collectionHref: "/collections/the-custom-edit" },
];

export function HomeTestimonialShowcase({ initialTestimonials }: HomeTestimonialShowcaseProps) {
  const [activeGroup, setActiveGroup] = useState<TestimonialGroup>("convex");
  const [currentIndex, setCurrentIndex] = useState(0);

  // Touch swipe support
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const currentTab = CATEGORY_TABS.find((t) => t.key === activeGroup)!;
  const filtered = initialTestimonials
    .filter((t) => t.productGroup === activeGroup && t.status === "active")
    .slice(0, 3);

  const totalSlides = filtered.length;

  const nextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 45) {
      nextSlide();
    } else if (distance < -45) {
      prevSlide();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <section
      aria-labelledby="home-testimonials-heading"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-8 lg:px-14 bg-[#EDEBDD] text-[#1B1717] border-t border-[#C9C4B5] scroll-mt-20 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header Block */}
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F3E9] border border-[#C9C4B5] text-xs font-mono text-[#810100] uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Customer Testimonials</span>
          </div>
          <h2
            id="home-testimonials-heading"
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B1717] leading-tight"
          >
            A little love for your walls.
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#5D5552] mt-2.5 font-normal max-w-xl mx-auto leading-relaxed">
            Real stories from people who made their spaces their own.
          </p>

          {/* 4 Product Groupings Switcher Tabs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-[#F5F3E9] border border-[#C9C4B5] max-w-2xl mx-auto">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeGroup === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveGroup(tab.key);
                    setCurrentIndex(0);
                  }}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-sans font-semibold tracking-wide transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#810100] text-[#EDEBDD] shadow-sm"
                      : "text-[#5D5552] hover:text-[#1B1717]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Carousel Header Controls */}
        <div className="flex items-center justify-between mb-4 px-2">
          <span className="font-mono text-xs sm:text-sm text-[#5D5552]">
            Showing testimonial{" "}
            <span className="text-[#1B1717] font-semibold">0{currentIndex + 1}</span> of{" "}
            <span className="text-[#1B1717] font-semibold">0{totalSlides}</span>
          </span>

          {totalSlides > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous testimonial"
                className="w-9 h-9 rounded-full border border-[#C9C4B5] bg-[#F5F3E9] hover:bg-[#810100] text-[#1B1717] hover:text-[#EDEBDD] flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next testimonial"
                className="w-9 h-9 rounded-full border border-[#C9C4B5] bg-[#F5F3E9] hover:bg-[#810100] text-[#1B1717] hover:text-[#EDEBDD] flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* CAROUSEL STAGE */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative w-full rounded-3xl bg-[#F5F3E9] border border-[#C9C4B5] shadow-sm overflow-hidden"
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {filtered.map((item) => (
              <div
                key={item.id}
                className="w-full shrink-0 p-6 sm:p-10 lg:p-12 flex flex-col justify-between"
              >
                <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
                  {item.customerPhoto ? (
                    <div className="relative w-full md:w-5/12 aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden border border-[#C9C4B5] shrink-0 bg-[#EDEBDD] shadow-inner group">
                      <Image
                        src={item.customerPhoto}
                        alt={item.customerName ? `${item.customerName}'s wall installation` : "Customer wall review photo"}
                        fill
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, 380px"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1B1717]/30 via-transparent to-transparent pointer-events-none" />
                    </div>
                  ) : (
                    <div className="hidden md:flex w-24 h-24 rounded-2xl bg-[#EDEBDD] border border-[#C9C4B5] items-center justify-center shrink-0 text-[#810100]">
                      <Quote className="w-10 h-10 opacity-70" />
                    </div>
                  )}

                  <div className="flex-1 flex flex-col justify-between w-full">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3">
                        {item.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDEBDD] border border-[#C9C4B5] text-[10px] font-mono text-[#810100] uppercase tracking-wider font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#810100]" />
                            <span>Verified Order</span>
                          </span>
                        )}
                        {item.productTitle && (
                          <span className="text-[11px] font-mono text-[#5D5552]">
                            {item.productTitle}
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-[#1B1717] leading-tight mb-4">
                        &ldquo;{item.reviewTitle}&rdquo;
                      </h3>

                      <p className="font-sans text-sm sm:text-base lg:text-lg text-[#1B1717]/90 leading-relaxed font-normal whitespace-pre-line mb-6">
                        {item.reviewContent}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#C9C4B5]/60 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                      {(item.customerName || item.customerLocation) ? (
                        <div className="flex items-center gap-2">
                          {item.customerName && (
                            <span className="font-sans font-semibold text-[#1B1717]">
                              {item.customerName}
                            </span>
                          )}
                          {item.customerName && item.customerLocation && (
                            <span className="text-[#C9C4B5]">•</span>
                          )}
                          {item.customerLocation && (
                            <span className="flex items-center gap-1 text-[#5D5552] font-sans">
                              <MapPin className="w-3.5 h-3.5 text-[#810100] shrink-0" />
                              <span>{item.customerLocation}</span>
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="font-sans text-[#5D5552] italic">Verified Collector</span>
                      )}

                      <span className="font-mono text-[11px] text-[#5D5552]">
                        {new Date(item.reviewDate).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Pagination Dots & Collection CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
          {/* Dots */}
          <div className="flex items-center gap-2">
            {filtered.map((_, dotIdx) => (
              <button
                key={`home-dot-${dotIdx}`}
                type="button"
                onClick={() => setCurrentIndex(dotIdx)}
                aria-label={`Go to slide ${dotIdx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  currentIndex === dotIdx
                    ? "w-8 bg-[#810100]"
                    : "w-2 bg-[#C9C4B5] hover:bg-[#810100]/50"
                }`}
              />
            ))}
          </div>

          <Link
            href={currentTab.collectionHref}
            className="inline-flex items-center gap-2 text-xs font-sans font-semibold text-[#810100] hover:text-[#630000] tracking-wider uppercase transition-colors"
          >
            <span>Explore {currentTab.label}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
