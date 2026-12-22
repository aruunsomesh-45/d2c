"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import { Volume2, VolumeX, ChevronDown } from "lucide-react";

export interface FrameSliderVideoItem {
  id?: string;
  videoUrl: string;
  posterUrl?: string;
  preserveFrame?: boolean;
  title?: string;
  subtitle?: string;
  tag?: string;
  href?: string;
}

export const DEFAULT_VIDEO_REELS: FrameSliderVideoItem[] = [
  {
    id: "reel-6",
    videoUrl: "/videos/reel-6.mp4",
    posterUrl: "/videos/reel-6-poster.jpg",
    preserveFrame: true,
    title: "Custom Instagram Mirror",
    subtitle: "From unboxing to the first mirror selfie.",
    tag: "CUSTOM MIRRORS",
    href: "/products/instagram-custom-mirror",
  },
  {
    id: "reel-1",
    videoUrl: "/videos/reel-1.mp4",
    posterUrl: "/videos/reel-1-poster.jpg",
    title: "180° Wide-Angle Convex View",
    subtitle: "Brings the whole room into one wide, crisp selfie frame.",
    tag: "CONVEX MIRRORS",
    href: "/collections/convex-selfie",
  },
  {
    id: "reel-2",
    videoUrl: "/videos/reel-2.mp4",
    posterUrl: "/videos/reel-2-poster.jpg",
    title: "Smooth Laser-Cut Edges",
    subtitle: "Custom shapes and rims cut clean from shatterproof cast acrylic.",
    tag: "CUSTOM CUTS",
    href: "/collections/the-custom-edit",
  },
  {
    id: "reel-3",
    videoUrl: "/videos/reel-3.mp4",
    posterUrl: "/videos/reel-3-poster.jpg",
    title: "Damage-Free Wall Mounting",
    subtitle: "Hangs cleanly in minutes with heavy-duty strips—no drilling needed.",
    tag: "EASY MOUNT",
    href: "/collections/on-repeat-artist-edition",
  },
  {
    id: "reel-4",
    videoUrl: "/videos/reel-4.mp4",
    posterUrl: "/images/editorial-black.jpg",
    title: "Room Styling Highlights",
    subtitle: "Featherlight acrylic mirrors styled across real interiors.",
    tag: "STUDIO REEL",
    href: "/collections/all",
  },
  {
    id: "reel-5",
    videoUrl: "/videos/reel-5.mp4",
    posterUrl: "/images/editorial-red.jpg",
    title: "From Our Chennai Studio",
    subtitle: "Freshly finished editions ready to unbox and peel.",
    tag: "STUDIO REEL",
    href: "/collections/all",
  },
];

export interface FrameSliderProps {
  images?: string[];
  videos?: FrameSliderVideoItem[];
}

const CONFIG = {
  slideMoveDistance: 1,
  slideHoldDistance: 0.25,
  slideEase: "power2.inOut",
  imageAspectRatio: 0.75,
  thumbnailScale: 0.35,
  thumbnailGap: 12,
  frameGutter: 15,
  entryScale: 1.25,
  entryRotation: 5,
};

interface LayoutState {
  vh: number;
  vw: number;
  frameWidth: number;
  frameHeight: number;
  slideWidth: number;
  thumbWidth: number;
  thumbHeight: number;
  thumbAreaWidth: number;
  movePx: number;
  holdPx: number;
  stepPx: number;
}

export function FrameSlider({ images = [], videos }: FrameSliderProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const items: FrameSliderVideoItem[] =
    videos && videos.length > 0
      ? videos
      : images.map((src, i) => ({ videoUrl: "", posterUrl: src, title: `Slide ${i + 1}` }));

  const wrapperRef = useRef<HTMLDivElement>(null);
  const pastContainerRef = useRef<HTMLDivElement>(null);
  const upcomingContainerRef = useRef<HTMLDivElement>(null);
  const slideFrameRef = useRef<HTMLDivElement>(null);
  const slideWindowRef = useRef<HTMLDivElement>(null);

  const pastThumbsRef = useRef<(HTMLDivElement | null)[]>([]);
  const upcomingThumbsRef = useRef<(HTMLDivElement | null)[]>([]);
  const slidesRef = useRef<(HTMLDivElement | null)[]>([]);
  const slideMediaRef = useRef<(HTMLElement | null)[]>([]);

  // Only the slide in view and its neighbours play. The others are paused and are not downloaded.
  useEffect(() => {
    slideMediaRef.current.forEach((media, i) => {
      if (!(media instanceof HTMLVideoElement)) return;
      if (Math.abs(i - activeIndex) <= 1) {
        media.play().catch(() => {});
      } else {
        media.pause();
      }
    });
  }, [activeIndex]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setIsMuted(true);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const slideCount = items.length;
    if (slideCount === 0) return;

    const easeFn = gsap.parseEase(CONFIG.slideEase);

    const layout: LayoutState = {
      vh: 0,
      vw: 0,
      frameWidth: 0,
      frameHeight: 0,
      slideWidth: 0,
      thumbWidth: 0,
      thumbHeight: 0,
      thumbAreaWidth: 0,
      movePx: 0,
      holdPx: 0,
      stepPx: 0,
    };

    const updateLayout = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let frameHeight = Math.round(vh * 0.94);
      let frameWidth = Math.round(frameHeight * CONFIG.imageAspectRatio);

      const maxFrameWidth = Math.round(vw * 0.8);
      if (frameWidth > maxFrameWidth) {
        frameWidth = maxFrameWidth;
        frameHeight = Math.round(frameWidth / CONFIG.imageAspectRatio);
      }

      const thumbWidth = Math.round(frameWidth * CONFIG.thumbnailScale);
      const thumbHeight = Math.round(frameHeight * CONFIG.thumbnailScale);
      const thumbAreaWidth = Math.max(
        0,
        Math.round((vw - frameWidth) / 2 - CONFIG.frameGutter + CONFIG.thumbnailGap)
      );

      const movePx = vh * CONFIG.slideMoveDistance;
      const holdPx = vh * CONFIG.slideHoldDistance;
      const stepPx = movePx + holdPx;

      const totalMoves = Math.max(0, slideCount - 1);
      const totalHolds = Math.max(0, slideCount - 2);
      const scrollDistance = totalMoves * movePx + totalHolds * holdPx;

      layout.vw = vw;
      layout.vh = vh;
      layout.frameWidth = frameWidth;
      layout.frameHeight = frameHeight;
      layout.slideWidth = frameWidth + 1; // 1px overlap to prevent hairline gaps
      layout.thumbWidth = thumbWidth;
      layout.thumbHeight = thumbHeight;
      layout.thumbAreaWidth = thumbAreaWidth;
      layout.movePx = movePx;
      layout.holdPx = holdPx;
      layout.stepPx = stepPx;

      if (slideFrameRef.current) {
        slideFrameRef.current.style.width = `${frameWidth}px`;
        slideFrameRef.current.style.height = `${frameHeight}px`;
      }

      if (pastContainerRef.current) {
        pastContainerRef.current.style.width = `${thumbAreaWidth}px`;
      }
      if (upcomingContainerRef.current) {
        upcomingContainerRef.current.style.width = `${thumbAreaWidth}px`;
      }

      if (wrapperRef.current) {
        wrapperRef.current.style.height = `${Math.round(scrollDistance + vh)}px`;
      }

      for (let i = 0; i < slideCount; i++) {
        const pastThumb = pastThumbsRef.current[i];
        if (pastThumb) {
          pastThumb.style.width = `${thumbWidth}px`;
          pastThumb.style.height = `${thumbHeight}px`;
        }
        const upcomingThumb = upcomingThumbsRef.current[i];
        if (upcomingThumb) {
          upcomingThumb.style.width = `${thumbWidth}px`;
          upcomingThumb.style.height = `${thumbHeight}px`;
        }
        const slide = slidesRef.current[i];
        if (slide) {
          slide.style.width = `${layout.slideWidth}px`;
          slide.style.height = `${frameHeight}px`;
        }
      }
    };

    const getSlideProgress = (scroll: number) => {
      if (slideCount <= 1 || layout.stepPx <= 0) return 0;
      const maxProgress = slideCount - 1;
      const stepIndex = Math.floor(scroll / layout.stepPx);
      if (stepIndex >= maxProgress) return maxProgress;
      if (scroll <= 0) return 0;

      const stepScroll = scroll - stepIndex * layout.stepPx;
      const rawMoveProgress = Math.min(1, Math.max(0, stepScroll / layout.movePx));
      const easedProgress = easeFn(rawMoveProgress);
      return Math.min(maxProgress, stepIndex + easedProgress);
    };

    const updateSlider = (scroll: number) => {
      const progress = getSlideProgress(scroll);
      const currentActive = Math.min(slideCount - 1, Math.max(0, Math.round(progress)));
      setActiveIndex((prev) => (prev !== currentActive ? currentActive : prev));
      const thumbStep = layout.thumbWidth + CONFIG.thumbnailGap;

      for (let i = 0; i < slideCount; i++) {
        const offset = i - progress;

        // Past thumbnails: sit to the left, slide out as slide leaves
        const pastThumb = pastThumbsRef.current[i];
        if (pastThumb) {
          const pastX = layout.thumbAreaWidth + offset * thumbStep - layout.thumbWidth;
          pastThumb.style.transform = `translate3d(${pastX}px, -50%, 0)`;
        }

        // Upcoming thumbnails: sit to the right, slide under mask as slide fills frame
        const upcomingThumb = upcomingThumbsRef.current[i];
        if (upcomingThumb) {
          const upcomingX = (offset - 1) * thumbStep;
          upcomingThumb.style.transform = `translate3d(${upcomingX}px, -50%, 0)`;
        }

        // Main slide
        const slide = slidesRef.current[i];
        if (slide) {
          const isVisible = Math.abs(offset) <= 1.05;
          slide.style.visibility = isVisible ? "visible" : "hidden";
          if (isVisible) {
            const slideX = offset * layout.frameWidth;
            slide.style.transform = `translate3d(${slideX}px, 0, 0)`;

            const media = slideMediaRef.current[i];
            if (media) {
              const t = Math.max(0, offset);
              const scale = 1 + (CONFIG.entryScale - 1) * t;
              const rotation = CONFIG.entryRotation * t;
              media.style.transform = `scale(${scale}) rotate(${rotation}deg)`;
            }
          }
        }
      }
    };

    const getLocalScroll = () => {
      if (!wrapperRef.current) return 0;
      return Math.max(0, -wrapperRef.current.getBoundingClientRect().top);
    };

    updateLayout();
    updateSlider(getLocalScroll());

    const lenis = new Lenis({
      smoothWheel: true,
    });

    lenis.on("scroll", () => {
      updateSlider(getLocalScroll());
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleResize = () => {
      updateLayout();
      updateSlider(getLocalScroll());
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [items.length]);

  return (
    <div ref={wrapperRef} className="relative w-full bg-[#1B1717] text-[#EDEBDD]">
      {/* Sticky full-screen slider */}
      <section
        className="sticky top-0 z-10 flex h-screen w-full items-center justify-center overflow-hidden bg-[#1B1717]"
        aria-label="Frame slider"
      >
        {/* Past thumbnails mask */}
        <div
          ref={pastContainerRef}
          className="pointer-events-none absolute left-0 top-0 h-full overflow-hidden"
        >
          {items.map((item, i) => (
            <div
              key={`past-${i}`}
              ref={(el) => {
                pastThumbsRef.current[i] = el;
              }}
              className="absolute left-0 top-1/2 overflow-hidden will-change-transform"
            >
              <div
                role="img"
                aria-label={item.title ?? `Slide ${i + 1} thumbnail`}
                className="h-full w-full bg-cover bg-center"
                style={
                  item.posterUrl
                    ? { backgroundImage: `url("${item.posterUrl.replace(/"/g, '\\"')}")` }
                    : undefined
                }
              />
              <div className="absolute inset-0 bg-black/60" />
            </div>
          ))}
        </div>

        {/* Center slide frame */}
        <div
          ref={slideFrameRef}
          className="relative z-10 border border-dashed border-white/30 p-2"
        >
          <div
            ref={slideWindowRef}
            className="relative h-full w-full overflow-hidden"
          >
            {items.map((item, i) => (
              <div
                key={`slide-${i}`}
                ref={(el) => {
                  slidesRef.current[i] = el;
                }}
                className="absolute left-0 top-0 overflow-hidden will-change-transform"
              >
                {item.videoUrl ? (
                  <video
                    ref={(el) => {
                      slideMediaRef.current[i] = el;
                    }}
                    src={item.videoUrl}
                    poster={item.preserveFrame ? item.posterUrl : undefined}
                    aria-label={item.title}
                    loop
                    muted={isMuted || i !== activeIndex}
                    preload={Math.abs(i - activeIndex) <= 1 ? "auto" : "none"}
                    playsInline
                    suppressHydrationWarning
                    className={item.preserveFrame ? "h-full w-full bg-[#1B1717] object-contain will-change-transform" : "h-full w-full object-cover will-change-transform"}
                  />
                ) : (
                  <div
                    ref={(el) => {
                      slideMediaRef.current[i] = el;
                    }}
                    role="img"
                    aria-label={item.title ?? `Slide ${i + 1}`}
                    className="h-full w-full bg-cover bg-center will-change-transform"
                    style={
                      item.posterUrl
                        ? { backgroundImage: `url("${item.posterUrl.replace(/"/g, '\\"')}")` }
                        : undefined
                    }
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming thumbnails mask */}
        <div
          ref={upcomingContainerRef}
          className="pointer-events-none absolute right-0 top-0 h-full overflow-hidden"
        >
          {items.map((item, i) => (
            <div
              key={`upcoming-${i}`}
              ref={(el) => {
                upcomingThumbsRef.current[i] = el;
              }}
              className="absolute left-0 top-1/2 overflow-hidden will-change-transform"
            >
              <div
                role="img"
                aria-label={item.title ?? `Slide ${i + 1} upcoming thumbnail`}
                className="h-full w-full bg-cover bg-center"
                style={
                  item.posterUrl
                    ? { backgroundImage: `url("${item.posterUrl.replace(/"/g, '\\"')}")` }
                    : undefined
                }
              />
              <div className="absolute inset-0 bg-black/35" />
            </div>
          ))}
        </div>
        {/* Centered Scroll Down indicator */}
        <button
          type="button"
          onClick={() => window.scrollBy({ top: window.innerHeight, behavior: "smooth" })}
          aria-label="Scroll down"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full border border-white/40 bg-[#0B0C0E] px-5 py-2.5 text-[11px] font-sans font-medium uppercase tracking-[0.18em] text-white shadow-lg transition-all hover:bg-black cursor-pointer"
        >
          <span>Scroll Down</span>
          <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
        </button>

        {/* Sound toggle button */}
        <button
          type="button"
          onClick={() => setIsMuted((prev) => !prev)}
          aria-label={isMuted ? "Unmute reels" : "Mute reels"}
          className="absolute bottom-6 right-6 z-20 flex items-center gap-2 rounded-full border border-white/25 bg-black/60 px-4 py-2 text-xs font-sans text-white backdrop-blur-sm transition-colors hover:bg-black/80 cursor-pointer"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span>{isMuted ? "Unmute" : "Mute"}</span>
        </button>
      </section>
    </div>
  );
}
