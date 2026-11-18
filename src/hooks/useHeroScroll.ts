"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface UseHeroScrollOptions {
  runwayRef: React.RefObject<HTMLDivElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  columnRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  columnMultipliers: number[];
  initialOffsets: number[];
  onProgressChange?: (progress: number) => void;
  onEndStateChange?: (isEnd: boolean) => void;
}

export function useHeroScroll({
  runwayRef,
  stageRef,
  columnRefs,
  columnMultipliers,
  initialOffsets,
  onProgressChange,
  onEndStateChange,
}: UseHeroScrollOptions) {
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isHeroActive, setIsHeroActive] = useState(true);

  // Cached measurements (Never read DOM layout inside the ticker loop)
  const measurementsRef = useRef({
    runwayTop: 0,
    scrollableDistance: 1,
    stageHeight: 0,
    columnTravelDistances: [] as number[],
  });

  // State refs for ticker (avoids React re-renders on scroll)
  const scrollRef = useRef({
    targetProgress: 0,
    lerpedProgress: 0,
    prevLerpedProgress: 0,
    isEndState: false,
    isInView: true,
  });

  // QuickSetters for columns (Y translation and alternating SkewY)
  const quickSettersRef = useRef<
    {
      setY: (val: number | string) => void;
      setSkewY: (val: number | string) => void;
    }[]
  >([]);

  // Check prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setIsReducedMotion(e.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Cache measurements on mount and resize
  useEffect(() => {
    if (isReducedMotion) return;

    const measureLayout = () => {
      const runway = runwayRef.current;
      const stage = stageRef.current;
      if (!runway || !stage) return;

      const windowHeight = window.innerHeight;
      const runwayRect = runway.getBoundingClientRect();
      const currentScrollY = window.scrollY || window.pageYOffset;
      const runwayTop = runwayRect.top + currentScrollY;
      const runwayHeight = runway.offsetHeight;
      const scrollableDistance = Math.max(1, runwayHeight - windowHeight);
      const stageHeight = stage.offsetHeight || windowHeight;

      // Calculate travel distance per column so they end at staggered vertical terminal positions
      // without ever pulling the column bottom above the stage floor (eliminating blank voids)
      const columnTravelDistances = columnRefs.current.map((col, idx) => {
        if (!col) return stageHeight * 0.7;
        const colHeight = col.offsetHeight;
        const multiplier = columnMultipliers[idx] ?? 0.8;
        const offset = initialOffsets[idx] ?? 0;
        // Total maximum distance the column can move before its bottom clears the stage floor
        const maxSafeTravel = Math.max(0, colHeight - stageHeight + offset);
        // Distribute parallax speeds while keeping every column filled to the stage bottom
        const speedRatio = Math.min(1.0, 0.65 + multiplier * 0.32);
        return maxSafeTravel * speedRatio;
      });

      measurementsRef.current = {
        runwayTop,
        scrollableDistance,
        stageHeight,
        columnTravelDistances,
      };
    };

    measureLayout();

    // Debounced ResizeObserver
    let resizeTimer: NodeJS.Timeout | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measureLayout, 150);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleResize);

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, [runwayRef, stageRef, columnRefs, columnMultipliers, initialOffsets, isReducedMotion]);

  // Setup GSAP QuickSetters and Main Ticker Loop
  useEffect(() => {
    if (isReducedMotion) return;

    // Initialize quickSetters for each column element
    quickSettersRef.current = columnRefs.current.map((col) => {
      if (!col) {
        return {
          setY: () => {},
          setSkewY: () => {},
        };
      }
      return {
        setY: gsap.quickSetter(col, "y", "px") as (val: number | string) => void,
        setSkewY: gsap.quickSetter(col, "skewY", "deg") as (val: number | string) => void,
      };
    });

    // Apply initial vertical offsets
    columnRefs.current.forEach((col, idx) => {
      if (col && quickSettersRef.current[idx]) {
        quickSettersRef.current[idx].setY(initialOffsets[idx] || 0);
      }
    });

    // IntersectionObserver to pause loop calculations when the hero runway is fully off-screen
    const runway = runwayRef.current;
    let observer: IntersectionObserver | null = null;

    if (runway && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          scrollRef.current.isInView = entry.isIntersecting;
          setIsHeroActive(entry.isIntersecting);
        },
        { rootMargin: "200px 0px 200px 0px" }
      );
      observer.observe(runway);
    }

    // Scroll listener to update target progress without DOM reads
    const handleScroll = () => {
      if (!scrollRef.current.isInView) return;
      const scrollY = window.scrollY || window.pageYOffset;
      const { runwayTop, scrollableDistance } = measurementsRef.current;
      const rawProgress = (scrollY - runwayTop) / scrollableDistance;
      scrollRef.current.targetProgress = Math.max(0, Math.min(1, rawProgress));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    // Main animation loop driven by GSAP ticker
    const tickerCallback = () => {
      if (!scrollRef.current.isInView) return;

      const state = scrollRef.current;
      const { targetProgress } = state;

      // Smooth lerp: grid trails the scroll slightly (~0.085 per frame)
      const prev = state.lerpedProgress;
      const next = prev + (targetProgress - prev) * 0.085;
      state.lerpedProgress = next;

      // Scroll velocity for dynamic skew: max 1.4deg (disabled on mobile < 768px)
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const velocity = isMobile ? 0 : (next - prev) * 110;
      const clampedVelocity = Math.max(-1.4, Math.min(1.4, velocity));

      // Update columns
      const { columnTravelDistances } = measurementsRef.current;
      const setters = quickSettersRef.current;

      for (let i = 0; i < setters.length; i++) {
        const setter = setters[i];
        if (!setter) continue;

        const travel = columnTravelDistances[i] ?? 400;
        const initialY = initialOffsets[i] ?? 0;
        const currentY = initialY - next * travel;

        // Alternating skew direction per column
        const skewDirection = i % 2 === 0 ? 1 : -1;
        const skew = clampedVelocity * skewDirection;

        setter.setY(currentY);
        setter.setSkewY(skew);
      }

      // Check end-state trigger (progress > 0.86)
      const isEnd = next >= 0.86;
      if (isEnd !== state.isEndState) {
        state.isEndState = isEnd;
        if (onEndStateChange) {
          onEndStateChange(isEnd);
        }
      }

      if (onProgressChange) {
        onProgressChange(next);
      }

      state.prevLerpedProgress = next;
    };

    gsap.ticker.add(tickerCallback);

    return () => {
      gsap.ticker.remove(tickerCallback);
      window.removeEventListener("scroll", handleScroll);
      if (observer) observer.disconnect();
    };
  }, [
    columnRefs,
    columnMultipliers,
    initialOffsets,
    isReducedMotion,
    onEndStateChange,
    onProgressChange,
    runwayRef,
  ]);

  return {
    isReducedMotion,
    isHeroActive,
  };
}
