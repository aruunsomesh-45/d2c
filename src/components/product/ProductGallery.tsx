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
              className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                selectedIdx === idx
                  ? "border-[#660707] ring-2 ring-[#660707]/20 shadow-md"
                  : "border-[#e5e0cb] hover:border-[#141414] opacity-70 hover:opacity-100"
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
      <div className="relative aspect-[4/5] flex-1 rounded-2xl overflow-hidden bg-[#fefff5] border border-[#e5e0cb] shadow-lg">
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
          <span className="bg-[#fefff5]/90 backdrop-blur-md text-[#141414] font-mono text-[10px] tracking-wider uppercase px-3 py-1 rounded-full border border-[#e5e0cb] shadow-xs font-medium">
            Cast Optical Acrylic
          </span>
        </div>
      </div>
    </div>
  );
}
