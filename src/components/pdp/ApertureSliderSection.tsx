"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown, ShieldCheck, Sparkles, Layers, Play } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export interface ApertureSliderImage {
  url: string;
  videoUrl?: string;
  posterUrl?: string;
  altText?: string;
  title?: string;
  caption?: string;
}

interface ApertureSliderSectionProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  images?: ApertureSliderImage[];
  productTitle?: string;
}

const DEFAULT_LIFESTYLE_SLIDES: ApertureSliderImage[] = [
  {
    url: "/videos/reel-1-poster.jpg",
    videoUrl: "/videos/reel-1.mp4",
    posterUrl: "/videos/reel-1-poster.jpg",
    altText: "180° Panoramic Convex Horizon",
    title: "180° Panoramic Horizon",
    caption: "Bends the entire room into an expansive focal point with zero distortion.",
  },
  {
    url: "/videos/reel-2-poster.jpg",
    videoUrl: "/videos/reel-2.mp4",
    posterUrl: "/videos/reel-2-poster.jpg",
    altText: "Artistic Optical Precision Edge",
    title: "Optical Precision Edge",
    caption: "Diamond-cut contours polished to high-gloss luxury acrylic perfection.",
  },
  {
    url: "/videos/reel-3-poster.jpg",
    videoUrl: "/videos/reel-3.mp4",
    posterUrl: "/videos/reel-3-poster.jpg",
    altText: "Damage-Free Renter Friendly",
    title: "Zero-Drilling Installation",
    caption: "Heavy-duty adhesive mounting engineered for renters.",
  },
];

export function ApertureSliderSection({
  title = "FEATHERLIGHT,",
  subtitle = "shatterproof.",
  badge = "IN PERSPECTIVE",
  images = [],
  productTitle = "Acrylic Mirror",
}: ApertureSliderSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const apertureRef = useRef<HTMLDivElement>(null);
  const outerTrackRef = useRef<HTMLDivElement>(null);
  const innerTrackRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);

  // Use video reels by default when images are removed
  const slides = useMemo(() => {
    if (images.length === 0) {
      return DEFAULT_LIFESTYLE_SLIDES;
    }
    return images.filter((img) => img.url).map((img, i) => ({
      url: img.url,
      videoUrl: img.videoUrl,
      posterUrl: img.posterUrl,
      altText: img.altText || `${productTitle} perspective ${i + 1}`,
      title: img.title || `${productTitle} Angle 0${i + 1}`,
      caption: img.caption || "Laser-cut optical grade acrylic with zero distortion.",
    }));
  }, [images, productTitle]);

  const totalSlides = slides.length;

  useEffect(() => {
    const container = containerRef.current;
    const aperture = apertureRef.current;
    const outerTrack = outerTrackRef.current;
    const innerTrack = innerTrackRef.current;

    if (!container || !aperture || !outerTrack || !innerTrack) return;

    // Calculate dimensions
    const updateDimensions = () => {
      const apertureRect = aperture.getBoundingClientRect();
      const slideWidth = apertureRect.width;
      const gap = 24; // Gap between slides in pixels
      const pitch = slideWidth + gap;
      const totalScrollDistance = (totalSlides - 1) * pitch;

      return { slideWidth, gap, pitch, totalScrollDistance };
    };

    let { slideWidth, gap, pitch, totalScrollDistance } = updateDimensions();

    const ctx = gsap.context(() => {
      // Set initial alignment: position slide 0 directly over the aperture box center
      gsap.set(outerTrack, {
        left: () => window.innerWidth / 2 - slideWidth / 2,
        x: 0,
      });
      gsap.set(innerTrack, { x: 0 });

      // Pin the section and scrub both tracks synchronously
      const pinDistance = (totalSlides - 1) * 750; // Scroll length

      const tl = gsap.timeline({
        scrollTrigger: {
          id: "aperture-trigger",
          trigger: container,
          start: "top top",
          end: `+=${pinDistance}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (self) => {
            const rawProgress = self.progress * (totalSlides - 1);
            const nearestIndex = Math.min(
              totalSlides - 1,
              Math.max(0, Math.round(rawProgress))
            );
            setActiveIndex(nearestIndex);
          },
        },
      });

      // Animate both tracks from 0 to -totalScrollDistance in exact sync
      tl.to(
        [innerTrack, outerTrack],
        {
          x: () => -totalScrollDistance,
          ease: "none",
        },
        0
      );
    }, container);

    const onResize = () => {
      const dims = updateDimensions();
      slideWidth = dims.slideWidth;
      gap = dims.gap;
      pitch = dims.pitch;
      totalScrollDistance = dims.totalScrollDistance;
      ScrollTrigger.refresh();
    };

    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, [totalSlides]);

  return (
    <section
      ref={containerRef}
      className="relative w-full h-screen min-h-[640px] max-h-[1080px] overflow-hidden select-none"
      style={{
        background:
          "radial-gradient(circle at 62% 50%, #2b1f1f 0%, #1b1717 55%, #100d0d 100%)",
        color: "#EDEBDD",
      }}
    >
      {/* Background Ambient Vignette & Noise */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

      {/* TOP BAR / LOGO & STATUS */}
      <div className="absolute top-6 sm:top-8 left-6 sm:left-10 right-6 sm:right-10 z-30 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-3">
          <span className="font-serif font-bold text-lg sm:text-xl tracking-tight text-[#EDEBDD]">
            juztmirrors.
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#EDEBDD]/50 border-l border-[#EDEBDD]/20 pl-3">
            Perspective Filmstrip
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-[#EDEBDD]/70 bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Interactive Viewfinder</span>
        </div>
      </div>

      {/* LEFT PINNED EDITORIAL TITLE */}
      <div className="absolute left-6 sm:left-12 lg:left-16 top-1/2 -translate-y-1/2 z-20 max-w-[280px] sm:max-w-xs lg:max-w-sm pointer-events-none">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-[#EDEBDD]/80 uppercase tracking-wider mb-4 backdrop-blur-sm">
          <Sparkles className="w-3 h-3 text-[#810100]" />
          <span>{badge}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#EDEBDD] leading-[1.08]">
          {title}
          <br />
          <span className="font-serif italic font-normal text-[#C9C4B5]">
            {subtitle}
          </span>
        </h2>

        <p className="font-sans text-xs sm:text-sm text-[#EDEBDD]/70 mt-4 leading-relaxed font-normal">
          Designed for contemporary rooms where every angle captures a different perspective. Optical-grade acrylic bends light without heavy glass distortion.
        </p>

        {/* Current slide indicator indicator badge */}
        <div className="mt-6 flex items-center gap-3 text-xs font-mono text-[#EDEBDD]/60">
          <span className="text-[#EDEBDD] font-bold text-base">
            0{activeIndex + 1}
          </span>
          <span className="opacity-40">/</span>
          <span>0{totalSlides}</span>
          <span className="text-[11px] uppercase tracking-wider text-[#C9C4B5] truncate max-w-[140px]">
            {slides[activeIndex]?.title}
          </span>
        </div>
      </div>

      {/* =========================================================================
          OUTER FLANKING TRACK (Smaller thumbnails sliding across the screen)
          Aligned with the vertical center of the screen
      ========================================================================= */}
      <div className="absolute inset-0 z-10 flex items-center pointer-events-auto overflow-hidden">
        <div
          ref={outerTrackRef}
          className="flex items-center will-change-transform"
          style={{
            gap: "24px",
            // Position slide 0 directly aligned with the center aperture box
            left: "50%",
            transform: "translateX(0px)",
            position: "relative",
          }}
        >
          {slides.map((slide, idx) => (
            <div
              key={`outer-slide-${idx}`}
              className="shrink-0 flex items-center justify-center cursor-pointer"
              style={{
                // Width matches the aperture box width
                width: "clamp(300px, 34vw, 480px)",
              }}
              onClick={() => {
                // Clicking an outer slide smoothly scrolls into view
                const container = containerRef.current;
                if (!container) return;
                const st = ScrollTrigger.getById(`aperture-trigger`);
                if (st) {
                  const targetScroll = st.start + (idx / (totalSlides - 1)) * (st.end - st.start);
                  window.scrollTo({ top: targetScroll, behavior: "smooth" });
                }
              }}
            >
              {/* Outer Thumbnail Frame (smaller, dimmed) */}
              <div
                className={`relative w-[150px] sm:w-[190px] aspect-[3/4] rounded-2xl overflow-hidden border transition-all duration-300 shadow-xl ${
                  idx === activeIndex
                    ? "opacity-0 pointer-events-none" // Hidden when directly in aperture
                    : "opacity-45 hover:opacity-85 border-white/20 bg-black/40 scale-95 hover:scale-100"
                }`}
              >
                {slide.videoUrl ? (
                  <div className="relative w-full h-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.posterUrl || slide.url}
                      alt={slide.altText || `Angle ${idx + 1}`}
                      className="w-full h-full object-cover filter brightness-90"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-black/60 border border-white/30 flex items-center justify-center">
                        <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <Image
                    src={slide.url}
                    alt={slide.altText || `Angle ${idx + 1}`}
                    fill
                    sizes="190px"
                    className="object-cover object-center filter brightness-90"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 text-[10px] font-mono text-white/80 truncate">
                  0{idx + 1} • {slide.title}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* =========================================================================
          CENTER APERTURE BOX (The Viewfinder Frame from Oryzo)
          Centered horizontally & vertically. Clips the large inner track.
      ========================================================================= */}
      <div
        ref={apertureRef}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none rounded-2xl sm:rounded-3xl border border-dashed border-[#EDEBDD]/50 shadow-[0_0_60px_rgba(0,0,0,0.8)] overflow-hidden"
        style={{
          width: "clamp(300px, 34vw, 480px)",
          height: "clamp(460px, 72vh, 740px)",
          background: "#161313",
        }}
      >
        {/* INNER FULL-SCALE TRACK (Mirrors outer track translation 1:1) */}
        <div
          ref={innerTrackRef}
          className="h-full flex will-change-transform"
          style={{
            gap: "24px",
            transform: "translateX(0px)",
          }}
        >
          {slides.map((slide, idx) => (
            <div
              key={`inner-slide-${idx}`}
              className="h-full shrink-0 relative bg-black"
              style={{
                width: "100%", // Exactly matches aperture width
              }}
            >
              {slide.videoUrl ? (
                <video
                  src={slide.videoUrl}
                  poster={slide.posterUrl || slide.url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={slide.url}
                  alt={slide.altText || `Featured perspective ${idx + 1}`}
                  fill
                  priority={idx === 0}
                  sizes="(max-width: 768px) 85vw, 480px"
                  className="object-cover object-center"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />

              {/* Slide Detail Overlay inside Aperture */}
              <div className="absolute top-5 left-5 right-5 flex items-center justify-between pointer-events-none">
                <span className="px-2.5 py-1 rounded-md bg-black/50 backdrop-blur-md text-[10px] font-mono text-white/90 border border-white/10 uppercase tracking-widest">
                  View 0{idx + 1}
                </span>
                <span className="w-2 h-2 rounded-full bg-[#810100] shadow-[0_0_8px_#810100]" />
              </div>

              {/* Bottom Caption Overlay */}
              <div className="absolute bottom-14 left-5 right-5 pointer-events-none text-left">
                <h4 className="font-serif text-lg sm:text-xl font-semibold text-white drop-shadow-md">
                  {slide.title}
                </h4>
                <p className="font-sans text-xs text-white/80 mt-1 max-w-sm line-clamp-2 drop-shadow">
                  {slide.caption}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Viewfinder Spec Pill (Matching Oryzo's bottom warning banner) */}
        <div className="absolute bottom-3 left-3 right-3 z-30 flex items-center justify-between px-3.5 py-2 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-mono text-white/90 pointer-events-none">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#810100] shrink-0" />
            <span className="font-semibold uppercase tracking-wider text-white">
              ATELIER OPTICS
            </span>
          </div>
          <span className="text-white/60 truncate pl-2">
            3.0MM VIRGIN ACRYLIC • ZERO DISTORTION
          </span>
        </div>
      </div>

      {/* BOTTOM "SCROLL TO CONTINUE" / INDICATOR (Directly matching Oryzo) */}
      <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-4 py-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-xs font-mono tracking-widest uppercase text-[#EDEBDD]/80 pointer-events-none animate-pulse">
        <div className="w-4 h-4 rounded-full border border-white/30 flex items-center justify-center">
          <ChevronDown className="w-2.5 h-2.5" />
        </div>
        <span className="text-[11px]">SCROLL TO EXPLORE</span>
      </div>
    </section>
  );
}
