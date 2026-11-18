"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { StoryPhotoItem } from "@/data/story";
import { useReveal } from "@/hooks/useReveal";

interface StoryPhotoProps {
  photo: StoryPhotoItem;
  index: number;
}

const ASPECT_CLASSES: Record<string, string> = {
  "3/4": "aspect-[3/4]",
  "4/5": "aspect-[4/5]",
  "1/1": "aspect-[1/1]",
  "4/3": "aspect-[4/3]",
};

export function StoryPhoto({ photo, index }: StoryPhotoProps) {
  // Reveal animation: settles from 60px lower and 3x rest angle
  const elementRef = useReveal({
    restRotation: photo.restRotation,
    delay: index * 0.12,
  });

  const aspectClass = ASPECT_CLASSES[photo.aspectRatio || "4/5"];

  return (
    <div
      ref={elementRef}
      style={{
        marginTop: `${photo.yOffset}px`,
        willChange: "transform, opacity",
      }}
      className={`relative w-full ${
        photo.colSpan === 4
          ? "col-span-6 sm:col-span-4"
          : "col-span-6 sm:col-span-3"
      } ${
        photo.colStart === 1
          ? "sm:col-start-1"
          : photo.colStart === 2
          ? "sm:col-start-2"
          : photo.colStart === 3
          ? "sm:col-start-3"
          : photo.colStart === 4
          ? "sm:col-start-4"
          : ""
      }`}
    >
      <Link
        href={photo.href || "/collections/all"}
        data-cursor="view"
        aria-label={photo.caption}
        className="group block relative bg-white p-[10px] pb-[40px] shadow-xl hover:shadow-2xl transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 cursor-none select-none rounded-none"
      >
        {/* Print Image / Gradient Tile */}
        <div className={`relative w-full ${aspectClass} overflow-hidden bg-neutral-900`}>
          {photo.src ? (
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 768px) 95vw, (max-width: 1200px) 45vw, 30vw"
              quality={85}
              loading="lazy"
              className="object-cover transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.06]"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${photo.gradient} transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.06] flex items-center justify-center p-4`}
            >
              <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
                {photo.caption}
              </span>
            </div>
          )}

          {/* Editorial overlay on hover */}
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </div>

        {/* Small Caption inside 40px bottom border margin */}
        <div className="absolute bottom-0 left-0 right-0 h-[40px] px-[10px] flex items-center justify-between pointer-events-none overflow-hidden">
          <span className="text-[10px] sm:text-[11px] font-mono tracking-wider text-neutral-500 uppercase truncate">
            {photo.caption}
          </span>
          <span className="text-[9px] font-mono text-neutral-400 shrink-0 ml-2">
            FIG. {index + 1}
          </span>
        </div>
      </Link>
    </div>
  );
}
