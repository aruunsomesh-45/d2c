"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { HeroTileItem } from "@/data/hero";
import { registerHeroVideo } from "@/lib/heroVideoManager";

interface HeroTileProps {
  tile: HeroTileItem;
  colIndex: number;
  rowIndex: number;
  showCaption?: boolean;
}

const ASPECT_RATIO_CLASSES: Record<string, string> = {
  "3/4": "aspect-[3/4]",
  "4/5": "aspect-[4/5]",
  "1/1": "aspect-[1/1]",
  "4/3": "aspect-[4/3]",
};

export function HeroTile({
  tile,
  colIndex,
  rowIndex,
  showCaption = true,
}: HeroTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const aspectClass = ASPECT_RATIO_CLASSES[tile.aspectRatio] || "aspect-[3/4]";

  // Video concurrency & visibility observer
  useEffect(() => {
    if (!tile.videoSrc || !videoRef.current) return;
    const cleanup = registerHeroVideo(videoRef.current);
    return cleanup;
  }, [tile.videoSrc]);

  const content = (
    <div
      data-hero-tile="true"
      className="group relative w-full flex flex-col select-none"
    >
      {/* Media Container with clean bounding */}
      <div
        className={`relative w-full ${aspectClass} overflow-hidden bg-neutral-900 rounded-lg`}
      >
        {tile.videoSrc ? (
          <video
            ref={videoRef}
            src={tile.videoSrc}
            poster={tile.poster}
            muted
            loop
            playsInline
            preload="metadata"
            data-hero-video="true"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : tile.src ? (
          <Image
            src={tile.src}
            alt={tile.title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
            quality={85}
            priority={colIndex < 2 && rowIndex === 0}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${tile.gradient} flex items-center justify-center p-3`}
          >
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 text-center">
              {tile.title}
            </span>
          </div>
        )}

        {/* Subtle hover overlay for contrast */}
        <div className="absolute inset-0 bg-black/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none" />
      </div>

      {/* Caption */}
      <div
        className={`pt-2 pb-1 flex items-baseline justify-between text-[11px] font-sans tracking-tight text-[#EDEBDD]/90 transition-opacity duration-300 ${
          showCaption ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="font-medium truncate max-w-[65%]">{tile.caption}</span>
        <span className="text-[10px] text-neutral-400 font-mono tracking-wider truncate max-w-[32%] text-right uppercase">
          {tile.title}
        </span>
      </div>
    </div>
  );

  if (tile.href) {
    return (
      <Link href={tile.href} className="block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC928]">
        {content}
      </Link>
    );
  }

  return content;
}
