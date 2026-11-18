"use client";

import React, { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

interface GalleryImage {
  url: string;
  altText: string;
}

interface EditorialGalleryProps {
  images: GalleryImage[];
  title: string;
}

export function EditorialGallery({ images, title }: EditorialGalleryProps) {
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  // Close lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeLightboxIndex === null) return;
      if (e.key === "Escape") setActiveLightboxIndex(null);
      if (e.key === "ArrowLeft") {
        setActiveLightboxIndex((prev) =>
          prev !== null ? (prev === 0 ? images.length - 1 : prev - 1) : null
        );
      }
      if (e.key === "ArrowRight") {
        setActiveLightboxIndex((prev) =>
          prev !== null ? (prev === images.length - 1 ? 0 : prev + 1) : null
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeLightboxIndex, images.length]);

  const primaryImage = images[0];
  const secondaryImages = images.slice(1, 3);
  const additionalImages = images.slice(3);

  return (
    <>
      <div className="w-full flex flex-col gap-4 sm:gap-6">
        {/* 1. Large Primary Product Image */}
        {primaryImage && (
          <div
            onClick={() => setActiveLightboxIndex(0)}
            className="group relative w-full aspect-[4/5] sm:aspect-[1/1] lg:aspect-[4/5] bg-white/[0.03] backdrop-blur-xl overflow-hidden cursor-zoom-in rounded-2xl border border-white/[0.1] shadow-[0_8px_32px_0_rgba(0,0,0,0.6)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={primaryImage.url}
              alt={primaryImage.altText || `${title} primary view`}
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              loading="eager"
            />
            <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-white/[0.1] backdrop-blur-md border border-white/20 text-white p-2.5 rounded-full">
              <Maximize2 className="w-4 h-4" />
            </div>
          </div>
        )}

        {/* 2. Two-Column Secondary Image Grid */}
        {secondaryImages.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            {secondaryImages.map((img, idx) => {
              const actualIndex = idx + 1;
              return (
                <div
                  key={actualIndex}
                  onClick={() => setActiveLightboxIndex(actualIndex)}
                  className="group relative w-full aspect-[3/4] bg-white/[0.03] backdrop-blur-xl overflow-hidden cursor-zoom-in rounded-2xl border border-white/[0.1] shadow-[0_8px_32px_0_rgba(0,0,0,0.6)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.altText || `${title} secondary view ${actualIndex}`}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                  <div className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity bg-white/[0.1] backdrop-blur-md border border-white/20 text-white p-2 rounded-full">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 3. Additional Product Detail Photography */}
        {additionalImages.length > 0 && (
          <div className="flex flex-col gap-4 sm:gap-6">
            {additionalImages.map((img, idx) => {
              const actualIndex = idx + 3;
              return (
                <div
                  key={actualIndex}
                  onClick={() => setActiveLightboxIndex(actualIndex)}
                  className="group relative w-full aspect-[4/5] bg-white/[0.03] backdrop-blur-xl overflow-hidden cursor-zoom-in rounded-2xl border border-white/[0.1] shadow-[0_8px_32px_0_rgba(0,0,0,0.6)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.altText || `${title} detail view ${actualIndex}`}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-white/[0.1] backdrop-blur-md border border-white/20 text-white p-2.5 rounded-full">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeLightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
          onClick={() => setActiveLightboxIndex(null)}
        >
          {/* Close button */}
          <button
            onClick={() => setActiveLightboxIndex(null)}
            className="absolute top-5 right-5 sm:top-8 sm:right-8 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all cursor-pointer z-10"
            aria-label="Close image viewer"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Prev Image Button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveLightboxIndex((prev) =>
                  prev !== null ? (prev === 0 ? images.length - 1 : prev - 1) : null
                );
              }}
              className="absolute left-4 sm:left-8 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all cursor-pointer z-10"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {/* Active Modal Image */}
          <div
            className="relative max-w-5xl max-h-[85vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[activeLightboxIndex].url}
              alt={images[activeLightboxIndex].altText || `${title} lightbox view`}
              className="max-w-full max-h-[85vh] object-contain rounded-xs shadow-2xl select-none"
            />
            {/* Image counter indicator */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 px-3 py-1 rounded-full text-xs font-mono text-white/90">
              {activeLightboxIndex + 1} / {images.length}
            </div>
          </div>

          {/* Next Image Button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveLightboxIndex((prev) =>
                  prev !== null ? (prev === images.length - 1 ? 0 : prev + 1) : null
                );
              }}
              className="absolute right-4 sm:right-8 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all cursor-pointer z-10"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
