"use client";

import { Children, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export function ReviewCarousel({ children, label }: { children: ReactNode; label: string }) {
  const slides = Children.toArray(children);
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = slides.length;
  const multiple = count > 1;

  function show(target: number) {
    const el = rail.current;
    if (!el) return;
    const next = (target + count) % count;
    el.scrollTo({
      left: next * el.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  const arrow = "grid size-11 place-items-center rounded-full border border-[#C9C4B5] transition-colors hover:border-[#810100] hover:bg-[#810100] hover:text-white focus-visible:outline-2 focus-visible:outline-[#810100]";
  return (
    <div role="group" aria-label={label} aria-roledescription={multiple ? "carousel" : undefined}
      className="mt-5 min-w-0 overflow-hidden rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9]"
      onKeyDown={event => {
        if (!multiple || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        show(index + (event.key === "ArrowRight" ? 1 : -1));
      }}>
      {multiple && (
        <div className="flex items-center justify-between gap-3 px-5 pt-4 sm:px-8">
          <div className="flex items-center gap-4">
            <span aria-live="polite" aria-atomic="true" className="font-mono text-sm tabular-nums text-[#810100]">
              <span className="sr-only">Review </span>{index + 1} / {count}
            </span>
            <div aria-hidden="true" className="h-0.5 w-16 bg-[#C9C4B5] sm:w-32">
              <div className="h-full bg-[#810100] motion-safe:transition-[width]" style={{ width: ((index + 1) / count * 100) + "%" }} />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous review" className={arrow} onClick={() => show(index - 1)}><ArrowLeft size={18} /></button>
            <button type="button" aria-label="Next review" className={arrow} onClick={() => show(index + 1)}><ArrowRight size={18} /></button>
          </div>
        </div>
      )}
      <div ref={rail} tabIndex={multiple ? 0 : undefined}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#810100]"
        onScroll={event => {
          const el = event.currentTarget;
          if (el.clientWidth) setIndex(Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth))));
        }}>
        {slides.map((slide, i) => (
          <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`}
            className="flex w-full min-w-0 flex-none snap-start snap-always px-5 py-6 sm:px-8">
            {slide}
          </div>
        ))}
      </div>
    </div>
  );
}
