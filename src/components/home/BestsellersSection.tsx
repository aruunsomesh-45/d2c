"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ShopifyProduct } from "@/types/shopify";
import { ProductCard } from "@/components/cards/ProductCard";

interface BestsellersSectionProps {
  products: ShopifyProduct[];
}

export function BestsellersSection({ products }: BestsellersSectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const displayProducts = products.slice(0, 10);
  const count = displayProducts.length;
  const loopProducts = [...displayProducts, ...displayProducts, ...displayProducts];

  useEffect(() => {
    const viewport = scrollContainerRef.current;
    const track = viewport?.firstElementChild;
    if (!viewport || !track || !count) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let span = 0, position = 0, last = 0, resume = 0, frame = 0;
    let touching = false, hovered = false, visible = false;
    function measure() {
      if (!viewport || !track) return;
      const width = track.children[count].getBoundingClientRect().left -
        track.children[0].getBoundingClientRect().left;
      if (!width || width === span) return;
      position = span ? position * width / span : width;
      span = width;
      viewport.scrollLeft = position;
    }
    // Use the same scroll position for swipes and autoplay. Recenter by one
    // complete set, including its trailing gap, with identical cards in view.
    function onScroll() {
      if (!viewport || !span || Math.abs(viewport.scrollLeft - position) < 1) return;
      position = viewport.scrollLeft;
      resume = performance.now() + 1400;
      if (position < span * 0.5 || position >= span * 1.5) {
        position += position < span ? span : -span;
        viewport.scrollLeft = position;
      }
    }
    function tick(now: number) {
      if (!viewport || !visible || motion.matches) return;
      if (!touching && !hovered && now >= resume && !viewport.querySelector(":focus-visible")) {
        position += Math.min(now - last, 48) * span / 38000;
        if (position >= span * 1.5) position -= span;
        viewport.scrollLeft = position;
      }
      last = now;
      frame = requestAnimationFrame(tick);
    }
    function restart() {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (visible && !motion.matches) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    const resize = new ResizeObserver(measure);
    const start = () => { touching = true; };
    const end = () => { touching = false; resume = performance.now() + 1400; };
    const enter = (event: PointerEvent) => { hovered = event.pointerType === "mouse"; };
    const leave = () => { hovered = false; };
    measure();
    resize.observe(track);
    observer.observe(viewport);
    motion.addEventListener("change", restart);
    viewport.addEventListener("scroll", onScroll, {passive:true});
    viewport.addEventListener("touchstart", start, {passive:true});
    viewport.addEventListener("touchend", end);
    viewport.addEventListener("touchcancel", end);
    viewport.addEventListener("pointerenter", enter);
    viewport.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", restart);
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("touchstart", start);
      viewport.removeEventListener("touchend", end);
      viewport.removeEventListener("touchcancel", end);
      viewport.removeEventListener("pointerenter", enter);
      viewport.removeEventListener("pointerleave", leave);
    };
  }, [count]);

  if (!count) return null;

  return (
    <section
      id="collection"
      className="flex flex-col py-7 sm:py-20 lg:py-24 bg-[#EDEBDD] text-[#1B1717] border-b border-[#C9C4B5] scroll-mt-10 overflow-hidden"
    >
      {/* Section Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5 sm:mb-12 w-full">
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-semibold tracking-tight text-[#1B1717]">
          Curated Reflections
        </h2>
        <p className="mt-2 sm:mt-3 text-sm sm:text-base font-sans text-[#5D5552] max-w-xl">
          Sculptural acrylic mirrors crafted to catch the light and open up your space.
        </p>
      </div>

      {/* CONTINUOUS INFINITE PRODUCT CAROUSEL */}
      <div className="relative w-full overflow-hidden">
        {/* Marquee Track Container */}
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="product-loop-track flex w-max items-stretch gap-4 sm:gap-6 lg:gap-8 px-4">
            {loopProducts.map((product, idx) => (
              <div
                key={`${product.id}-loop-${idx}`}
                className="flex w-[76vw] max-w-[340px] sm:w-[300px] md:w-[360px] shrink-0"
              >
                <ProductCard carousel product={product} duplicate={idx < count || idx >= count * 2}
                  priority={idx >= count && idx < count + 4} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* View All Series CTA */}
      <div className="mt-5 sm:mt-14 flex justify-center px-4">
        <Link
          href="/collections/all"
          className="inline-flex items-center justify-center rounded-xl border border-[#1B1717] bg-[#1B1717] px-8 py-3.5 text-xs font-sans font-semibold uppercase tracking-[0.16em] text-[#EDEBDD] transition-colors hover:bg-[#810100] hover:border-[#810100]"
        >
          View All Series
        </Link>
      </div>
    </section>
  );
}
