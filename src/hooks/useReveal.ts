"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface UseRevealOptions {
  restRotation: number;
  delay?: number;
}

export function useReveal({ restRotation, delay = 0 }: UseRevealOptions) {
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
        y: 0,
        rotation: restRotation,
        opacity: 1,
      });
      return;
    }

    // Set initial off-stage state: 60px lower, 3x rest angle, opacity 0
    gsap.set(el, {
      y: 60,
      rotation: restRotation * 3,
      opacity: 0,
    });

    const ctx = gsap.context(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            gsap.to(el, {
              y: 0,
              rotation: restRotation,
              opacity: 1,
              duration: 1.05,
              delay,
              ease: "power3.out",
            });
            observer.unobserve(el);
          }
        },
        {
          rootMargin: "0px 0px -10% 0px",
          threshold: 0.15,
        }
      );

      observer.observe(el);

      return () => {
        observer.disconnect();
      };
    }, el);

    return () => {
      ctx.revert();
    };
  }, [restRotation, delay]);

  return elementRef;
}
