"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface UseRevealOnceOptions {
  threshold?: number;
  rotation?: number;
}

export function useRevealOnce({
  threshold = 0.25,
  rotation = 0,
}: UseRevealOnceOptions = {}) {
  const elementRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = elementRef.current;
    if (!el || typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(el, {
        scale: 1,
        rotation,
        opacity: 1,
      });
      return;
    }

    // Initial state before entering viewport: scale 0.4, opacity 0
    gsap.set(el, {
      scale: 0.4,
      rotation,
      opacity: 0,
    });

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          gsap.to(el, {
            scale: 1,
            rotation,
            opacity: 1,
            duration: 0.85,
            ease: "back.out(1.7)", // Slight overshoot pop
          });
          observer.unobserve(el);
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -5% 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rotation]);

  return elementRef;
}
