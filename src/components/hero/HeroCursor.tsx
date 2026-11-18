"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function HeroCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [isEnabled, setIsEnabled] = useState(false);
  const [cursorState, setCursorState] = useState<"dot" | "view" | "crew">("dot");

  useEffect(() => {
    // Only enable on desktop pointer devices
    if (typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;

    setIsEnabled(true);

    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    // QuickSetter for smooth, lag-free cursor coordinates
    const setX = gsap.quickSetter(cursorEl, "x", "px");
    const setY = gsap.quickSetter(cursorEl, "y", "px");

    // Coordinates with lerp for smooth momentum
    const pos = { currentX: 0, currentY: 0, targetX: 0, targetY: 0 };
    let hasMoved = false;

    const handleMouseMove = (e: MouseEvent) => {
      pos.targetX = e.clientX;
      pos.targetY = e.clientY;
      if (!hasMoved) {
        pos.currentX = e.clientX;
        pos.currentY = e.clientY;
        hasMoved = true;
        gsap.to(cursorEl, { opacity: 1, duration: 0.3 });
      }

      const target = e.target as HTMLElement | null;
      const isPhoto = Boolean(target?.closest("[data-hero-tile], [data-cursor='view']"));
      const isCrew = Boolean(target?.closest("#crew"));

      if (isPhoto) {
        setCursorState("view");
      } else if (isCrew) {
        setCursorState("crew");
      } else {
        setCursorState("dot");
      }
    };

    const handleMouseLeave = () => {
      gsap.to(cursorEl, { opacity: 0, duration: 0.3 });
      setCursorState("dot");
    };

    const handleMouseEnter = () => {
      gsap.to(cursorEl, { opacity: 1, duration: 0.3 });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    // Ticker loop for lerped trailing cursor position
    const ticker = () => {
      pos.currentX += (pos.targetX - pos.currentX) * 0.18;
      pos.currentY += (pos.targetY - pos.currentY) * 0.18;
      setX(pos.currentX);
      setY(pos.currentY);
    };

    gsap.ticker.add(ticker);

    return () => {
      gsap.ticker.remove(ticker);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, []);

  if (!isEnabled) return null;

  return (
    <div
      ref={cursorRef}
      className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none z-50 flex items-center justify-center opacity-0 transition-all duration-300 ease-out ${
        cursorState === "view"
          ? "w-[76px] h-[76px] bg-[#1C1D20] text-white shadow-xl"
          : cursorState === "crew"
          ? "w-[24px] h-[24px] bg-transparent border-2 border-neutral-900 text-neutral-900"
          : "w-[10px] h-[10px] bg-[#1C1D20]"
      }`}
      style={{
        willChange: "transform, width, height",
      }}
    >
      {cursorState === "view" && (
        <span
          ref={textRef}
          className="text-[12px] font-medium tracking-wider uppercase select-none"
        >
          View
        </span>
      )}
      {cursorState === "crew" && (
        <svg
          className="w-2.5 h-2.5 text-neutral-900 stroke-current"
          viewBox="0 0 24 24"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="7" y1="17" x2="17" y2="7"></line>
          <polyline points="7 7 17 7 17 17"></polyline>
        </svg>
      )}
    </div>
  );
}
