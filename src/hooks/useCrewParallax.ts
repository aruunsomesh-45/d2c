"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface CachedPersonMetric {
  element: HTMLDivElement | null;
  parallaxFactor: number;
  initialOffset: number;
  pageTop: number;
  height: number;
}

interface UseCrewParallaxOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
  personRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  parallaxFactors: number[];
  initialOffsets: number[];
}

export function useCrewParallax({
  sectionRef,
  personRefs,
  parallaxFactors,
  initialOffsets,
}: UseCrewParallaxOptions) {
  const cachedMetricsRef = useRef<CachedPersonMetric[]>([]);
  const scrollRef = useRef({
    currentScrollY: 0,
    lerpedScrollY: 0,
    windowHeight: 0,
    isSectionInView: true,
    isMobileOrReduced: false,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkReducedOrMobile = () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isMobile = window.innerWidth <= 900;
      scrollRef.current.isMobileOrReduced = reduced || isMobile;
      scrollRef.current.windowHeight = window.innerHeight;
    };

    checkReducedOrMobile();

    // Cache measurements once on mount and on debounced resize
    const cacheLayout = () => {
      checkReducedOrMobile();
      if (scrollRef.current.isMobileOrReduced) {
        // Reset transforms to initial offsets on mobile/reduced motion
        personRefs.current.forEach((el, i) => {
          if (el) {
            el.style.transform = `translate3d(0, ${initialOffsets[i] || 0}px, 0)`;
          }
        });
        return;
      }

      const windowScrollY = window.scrollY || window.pageYOffset;
      const metrics: CachedPersonMetric[] = [];

      personRefs.current.forEach((el, index) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const pageTop = rect.top + windowScrollY;
        const height = rect.height;

        metrics.push({
          element: el,
          parallaxFactor: parallaxFactors[index] || 0,
          initialOffset: initialOffsets[index] || 0,
          pageTop,
          height,
        });
      });

      cachedMetricsRef.current = metrics;
    };

    cacheLayout();

    let resizeTimer: NodeJS.Timeout | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(cacheLayout, 150);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleResize);

    // Section visibility observer: pause loop calculations when crew section is off-screen
    const section = sectionRef.current;
    let sectionObserver: IntersectionObserver | null = null;

    if (section && typeof IntersectionObserver !== "undefined") {
      sectionObserver = new IntersectionObserver(
        (entries) => {
          scrollRef.current.isSectionInView = entries[0].isIntersecting;
        },
        { rootMargin: "250px 0px 250px 0px" }
      );
      sectionObserver.observe(section);
    }

    // Scroll listener (zero layout reads)
    const handleScroll = () => {
      scrollRef.current.currentScrollY = window.scrollY || window.pageYOffset;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    scrollRef.current.lerpedScrollY = scrollRef.current.currentScrollY;

    // Ticker callback driven by the shared GSAP ticker
    const tickerCallback = () => {
      const state = scrollRef.current;
      if (!state.isSectionInView || state.isMobileOrReduced) return;

      // Smooth scroll lerping ~0.1
      state.lerpedScrollY += (state.currentScrollY - state.lerpedScrollY) * 0.1;
      const scrollY = state.lerpedScrollY;
      const viewportHeight = state.windowHeight;
      const viewportCenter = scrollY + viewportHeight * 0.5;
      const maxDistance = viewportHeight * 1.6;

      const metrics = cachedMetricsRef.current;
      for (let i = 0; i < metrics.length; i++) {
        const item = metrics[i];
        if (!item.element) continue;

        const itemCenter = item.pageTop + item.height * 0.5;
        const distFromCenter = itemCenter - viewportCenter;

        // Skip work for photos more than about 1.6 viewport heights away
        if (Math.abs(distFromCenter) > maxDistance) continue;

        // Parallax vertical drift factor (-0.07 to +0.07)
        const parallaxY = -distFromCenter * item.parallaxFactor + item.initialOffset;
        item.element.style.transform = `translate3d(0, ${parallaxY.toFixed(2)}px, 0)`;
      }
    };

    gsap.ticker.add(tickerCallback);

    return () => {
      gsap.ticker.remove(tickerCallback);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      if (resizeTimer) clearTimeout(resizeTimer);
      if (sectionObserver) sectionObserver.disconnect();
    };
  }, [sectionRef, personRefs, parallaxFactors, initialOffsets]);
}
