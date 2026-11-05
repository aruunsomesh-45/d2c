"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ShopifyImage } from "@/types/shopify";

interface ProductGalleryProps {
  images: ShopifyImage[];
  title: string;
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const fallbackImage = "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80";
  const displayImages = images.length > 0 ? images : [{ url: fallbackImage, altText: title }];
  const currentImage = displayImages[selectedIdx] || displayImages[0];

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-4">
      {/* Thumbnails */}
      {displayImages.length > 1 && (
        <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-y-auto max-h-[550px] shrink-0 scrollbar-none py-1">
          {displayImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIdx(idx)}
              className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                selectedIdx === idx
                  ? "border-amber-400 ring-2 ring-amber-400/20"
                  : "border-neutral-800 hover:border-neutral-600 opacity-60 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={img.altText || `${title} thumbnail ${idx + 1}`}
                fill
                suppressHydrationWarning
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Large Display Canvas */}
      <div className="relative aspect-[4/5] flex-1 rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800 shadow-2xl">
        <Image
          src={currentImage.url}
          alt={currentImage.altText || title}
          fill
          priority
          suppressHydrationWarning
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-all duration-300"
        />

        {/* Brand Stamp */}
        <div className="absolute top-4 left-4">
          <span className="bg-neutral-950/70 backdrop-blur-md text-neutral-300 font-mono text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-full border border-neutral-800">
            Cast Optical Acrylic
          </span>
        </div>
      </div>
    </div>
  );
}
