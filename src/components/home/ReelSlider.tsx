"use client";

import React, { useLayoutEffect, useRef, useState, useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Volume2, VolumeX, Play, ArrowRight, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export interface ReelVideoItem {
  id: string;
  videoUrl: string;
  posterUrl: string;
  title: string;
  subtitle: string;
  tag: string;
  href: string;
}

export const DEFAULT_VIDEO_REELS: ReelVideoItem[] = [
  {
    id: "reel-1",
    videoUrl: "/videos/reel-1.mp4",
    posterUrl: "/videos/reel-1-poster.jpg",
    title: "180° Panoramic Convex Horizon",
    subtitle: "Bends the entire room into an expansive focal point with zero distortion.",
    tag: "CONVEX REFLECTION",
    href: "/collections/convex-selfie",
  },
  {
    id: "reel-2",
    videoUrl: "/videos/reel-2.mp4",
    posterUrl: "/videos/reel-2-poster.jpg",
    title: "Optical Precision Laser Edge",
    subtitle: "Diamond-cut contours polished to high-gloss luxury acrylic perfection.",
    tag: "BESPOKE ARTISAN",
    href: "/collections/the-custom-edit",
  },
  {
    id: "reel-3",
    videoUrl: "/videos/reel-3.mp4",
    posterUrl: "/videos/reel-3-poster.jpg",
    title: "Damage-Free Renter Friendly",
    subtitle: "Heavy-duty adhesive mounting with zero drilling required.",
    tag: "STUDIO INSTALLATION",
    href: "/collections/on-repeat-artist-edition",
  },
  {
    id: "reel-4",
    videoUrl: "/videos/reel-4.mp4",
    posterUrl: "/images/editorial-black.jpg",
    title: "Studio Reflection Reel",
    subtitle: "Architectural acrylic mirrors in motion.",
    tag: "STUDIO REEL",
    href: "/collections/all",
  },
  {
    id: "reel-5",
    videoUrl: "/videos/reel-5.mp4",
    posterUrl: "/images/editorial-red.jpg",
    title: "Studio Showcase Reel",
    subtitle: "Handcrafted acrylic mirrors in your space.",
    tag: "STUDIO REEL",
    href: "/collections/all",
  },
];

const THUMB_W = 64; // thumbnail width in px
const THUMB_GAP = 16;
const STEP = THUMB_W + THUMB_GAP; // distance between thumbnails
const SCROLL_PER_ITEM = 1.0; // viewport heights of scroll per video
const REST = 0.45; // share of each step spent resting

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function reelPosition(progress: number, count: number) {
  const s = progress * (count - 1);
  const base = Math.min(Math.floor(s), count - 2);
  const local = s - base;
  if (local <= REST) return base;
  return base + easeInOut((local - REST) / (1 - REST));
}

export function ReelSlider({ items = DEFAULT_VIDEO_REELS }: { items?: ReelVideoItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const [active, setActive] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  // Synchronize playback: only the active video plays to conserve resources
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === active) {
        vid.muted = isMuted;
        const playPromise = vid.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // Autoplay policies safely handled
          });
        }
      } else {
        vid.pause();
      }
    });
  }, [active, isMuted]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || items.length === 0) return;

    const count = items.length;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const render = (pos: number) => {
      const idx = Math.min(Math.round(pos), count - 1);
      setActive(idx);

      // Smooth horizontal reel track positioning
      gsap.set(track, {
        x: -(THUMB_W / 2) - pos * STEP,
      });
    };

    if (reduced) {
      render(0);
      return;
    }

    const ctx = gsap.context(() => {
      const scrollLength = Math.max(1, count - 1) * SCROLL_PER_ITEM * window.innerHeight;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${scrollLength}`,
        pin: true,
        pinSpacing: true,
        scrub: 0.6,
        onUpdate: (self) => {
          render(reelPosition(self.progress, count));
        },
      });

      render(0);
    }, section);

    return () => {
      ctx.revert();
    };
  }, [items]);

  if (items.length === 0) return null;

  const currentItem = items[active] || items[0];

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#EDEBDD] text-[#1B1717] overflow-hidden"
      aria-label="Mirror video reel"
    >
      <div className="relative flex min-h-screen w-full flex-col items-center justify-center py-10 px-4">
        {/* Top Header Label */}
        <div className="absolute top-6 sm:top-10 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B1717]/5 border border-[#C9C4B5] text-[11px] font-mono uppercase tracking-[0.2em] text-[#810100] font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[#810100]" />
          <span>STUDIO REELS • SCROLL TO EXPLORE</span>
        </div>

        {/* The Viewfinder: Centered 9:16 Portrait Frame */}
        <div
          ref={frameRef}
          className="relative w-[min(70vw,330px)] sm:w-[min(48vw,360px)] aspect-[9/16] rounded-3xl overflow-hidden border-2 border-[#1B1717] bg-[#161313] shadow-[0_20px_50px_rgba(27,23,23,0.3)] mt-8 sm:mt-4"
        >
          {items.map((item, idx) => {
            const isCurrent = idx === active;
            return (
              <div
                key={item.id || idx}
                className={`absolute inset-0 w-full h-full transition-opacity duration-500 ease-out will-change-transform ${
                  isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <video
                  ref={(el) => {
                    videoRefs.current[idx] = el;
                  }}
                  src={item.videoUrl}
                  poster={item.posterUrl}
                  autoPlay={isCurrent}
                  loop
                  muted={isMuted}
                  playsInline
                  preload={isCurrent ? "auto" : "none"}
                  className="w-full h-full object-cover"
                />

                {/* Subtle Cinematic Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35 pointer-events-none" />

                {/* Top Badge Overlay */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-20">
                  <span className="px-2.5 py-1 rounded-md bg-black/50 backdrop-blur-md text-[10px] font-mono text-white/90 border border-white/10 uppercase tracking-widest">
                    0{idx + 1} / 0{items.length} • {item.tag}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#810100] shadow-[0_0_8px_#810100] animate-pulse" />
                </div>
              </div>
            );
          })}

          {/* Audio Mute/Unmute Control */}
          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            aria-label={isMuted ? "Unmute video audio" : "Mute video audio"}
            className="absolute bottom-4 right-4 z-30 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-lg active:scale-95"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#810100]" />}
          </button>
        </div>

        {/* Thumbnail Reel: Track of Video Posters */}
        <div className="relative w-full max-w-sm mt-6 h-[72px] overflow-visible">
          <div
            ref={trackRef}
            className="absolute left-1/2 top-0 flex items-center will-change-transform"
            style={{ gap: THUMB_GAP }}
          >
            {items.map((item, i) => {
              const isSelected = i === active;
              return (
                <button
                  type="button"
                  key={`thumb-${item.id || i}`}
                  onClick={() => setActive(i)}
                  className={`group relative shrink-0 rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? "border-[#810100] scale-105 shadow-md opacity-100 ring-2 ring-[#810100]/30"
                      : "border-[#C9C4B5] opacity-50 hover:opacity-85 hover:border-[#1B1717]"
                  }`}
                  style={{ width: THUMB_W, height: THUMB_W }}
                  aria-label={`Jump to video 0${i + 1}: ${item.title}`}
                >
                  {/* Video Poster Thumbnail */}
                  <img
                    src={item.posterUrl}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Play className={`w-3.5 h-3.5 drop-shadow ${isSelected ? "text-[#810100] fill-[#810100]" : "text-white fill-white/80"}`} />
                  </div>
                  <div className="absolute bottom-0.5 right-1 text-[8px] font-mono text-white drop-shadow font-semibold">
                    0{i + 1}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Caption & Link for Active Video */}
        <div className="mt-4 text-center max-w-md px-4 min-h-[70px]">
          <h3 className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#1B1717]">
            {currentItem.title}
          </h3>
          <p className="font-sans text-xs text-[#5D5552] mt-1 leading-relaxed">
            {currentItem.subtitle}
          </p>
          <Link
            href={currentItem.href}
            className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#810100] hover:underline mt-2 tracking-wide uppercase"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
