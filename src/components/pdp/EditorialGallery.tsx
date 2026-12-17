"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";

interface GalleryImage {
  url: string;
  altText: string;
  zoom?: number;
  focus?: string;
}

/** Crop for a slot. Slots that repeat the product's own photo are zoomed and reframed. */
function cropStyle(img: GalleryImage): React.CSSProperties {
  return {
    transform: img.zoom && img.zoom !== 1 ? `scale(${img.zoom})` : undefined,
    objectPosition: img.focus ?? "50% 50%",
  };
}

interface EditorialGalleryProps {
  handle?: string;
  images: GalleryImage[];
  title: string;
}

export function EditorialGallery({ images, title, handle }: EditorialGalleryProps) {
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  // Prevent background scroll when lightbox is open
  useEffect(() => {
    if (activeLightboxIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      setIsZoomed(false);
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeLightboxIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeLightboxIndex === null) return;
      if (e.key === "Escape") {
        setActiveLightboxIndex(null);
      } else if (e.key === "ArrowLeft") {
        setActiveLightboxIndex((prev) =>
          prev !== null ? (prev === 0 ? images.length - 1 : prev - 1) : null
        );
        setIsZoomed(false);
      } else if (e.key === "ArrowRight") {
        setActiveLightboxIndex((prev) =>
          prev !== null ? (prev === images.length - 1 ? 0 : prev + 1) : null
        );
        setIsZoomed(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeLightboxIndex, images.length]);

  // Swipe gesture handling for mobile lightbox
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchEndXRef.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartXRef.current || !touchEndXRef.current) return;
    const diff = touchStartXRef.current - touchEndXRef.current;
    const threshold = 50;

    if (diff > threshold) {
      // Swiped left -> next
      setActiveLightboxIndex((prev) =>
        prev !== null ? (prev === images.length - 1 ? 0 : prev + 1) : null
      );
      setIsZoomed(false);
    } else if (diff < -threshold) {
      // Swiped right -> prev
      setActiveLightboxIndex((prev) =>
        prev !== null ? (prev === 0 ? images.length - 1 : prev - 1) : null
      );
      setIsZoomed(false);
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  const primaryImage = images[0];
  const supportingImages = images.slice(1);

  return (
    <>
      <div className="w-full flex flex-col gap-3 sm:gap-4">
        {/* 1. Large Primary Product Image */}
        {primaryImage && (
          <div
            onClick={() => setActiveLightboxIndex(0)}
            className="group relative w-full aspect-[4/5] sm:aspect-[1/1] lg:aspect-[4/5] bg-[#F5F3E9] overflow-hidden cursor-zoom-in rounded-sm sm:rounded-md transition-shadow hover:shadow-md"
          >
            {handle === "sabrina-carpenter-artist-edition-convex-mirror" ? (
              <div
                role="img"
                aria-label={primaryImage.altText || title}
                className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                style={{ backgroundImage: `url(${JSON.stringify(primaryImage.url)})` }}
              />
            ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              suppressHydrationWarning
              src={primaryImage.url}
              style={cropStyle(primaryImage)}
              alt={primaryImage.altText || `${title} primary view`}
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              loading="eager"
            />
            )}
          </div>
        )}

        {/* 2. Four Supporting Images Arranged in a Two-Column Grid Below It */}
        {supportingImages.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {supportingImages.slice(0, 4).map((img, idx) => {
              const actualIndex = idx + 1;
              return (
                <div
                  key={actualIndex}
                  onClick={() => setActiveLightboxIndex(actualIndex)}
                  className="group relative w-full aspect-[4/5] bg-[#F5F3E9] overflow-hidden cursor-zoom-in rounded-sm sm:rounded-md transition-shadow hover:shadow-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    suppressHydrationWarning
                    src={img.url}
                    style={cropStyle(img)}
                    alt={img.altText || `${title} view ${actualIndex}`}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Any extra images beyond 5 arranged in 2-column rows as well */}
        {supportingImages.length > 4 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {supportingImages.slice(4).map((img, idx) => {
              const actualIndex = idx + 5;
              return (
                <div
                  key={actualIndex}
                  onClick={() => setActiveLightboxIndex(actualIndex)}
                  className="group relative w-full aspect-[4/5] bg-[#F5F3E9] overflow-hidden cursor-zoom-in rounded-sm sm:rounded-md transition-shadow hover:shadow-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    suppressHydrationWarning
                    src={img.url}
                    style={cropStyle(img)}
                    alt={img.altText || `${title} view ${actualIndex}`}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox / High-Res Image Viewer */}
      {activeLightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1B1717]/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setActiveLightboxIndex(null)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Top Bar: Counter & Controls */}
          <div
            className="w-full flex items-center justify-between z-20 text-[#EDEBDD] px-2 sm:px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs sm:text-sm font-sans tracking-widest text-[#EDEBDD]/80">
              {activeLightboxIndex + 1} / {images.length}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsZoomed((prev) => !prev)}
                className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[#EDEBDD] transition-colors cursor-pointer"
                aria-label={isZoomed ? "Zoom out" : "Zoom in"}
                title={isZoomed ? "Zoom out" : "Zoom in"}
              >
                {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setActiveLightboxIndex(null)}
                className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[#EDEBDD] transition-colors cursor-pointer"
                aria-label="Close image viewer"
                title="Close viewer (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Image Stage with Navigation Arrows */}
          <div
            className="relative flex-1 w-full flex items-center justify-center overflow-hidden my-2"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Prev Button */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveLightboxIndex((prev) =>
                    prev !== null ? (prev === 0 ? images.length - 1 : prev - 1) : null
                  );
                  setIsZoomed(false);
                }}
                className="absolute left-2 sm:left-4 z-20 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-[#EDEBDD] transition-all cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}

            {/* Displayed Image */}
            <div
              className={`relative max-w-5xl max-h-[72vh] flex items-center justify-center transition-transform duration-300 ${
                isZoomed ? "scale-150 cursor-grab" : "cursor-zoom-in"
              }`}
              onClick={() => setIsZoomed((prev) => !prev)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images[activeLightboxIndex].url}
                alt={images[activeLightboxIndex].altText || `${title} view`}
                className="max-w-full max-h-[72vh] object-contain select-none"
              />
            </div>

            {/* Next Button */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveLightboxIndex((prev) =>
                    prev !== null ? (prev === images.length - 1 ? 0 : prev + 1) : null
                  );
                  setIsZoomed(false);
                }}
                className="absolute right-2 sm:right-4 z-20 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-[#EDEBDD] transition-all cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnail Bar */}
          <div
            className="w-full flex items-center justify-center gap-2 sm:gap-3 py-2 z-20 overflow-x-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveLightboxIndex(idx);
                  setIsZoomed(false);
                }}
                className={`relative w-12 h-14 sm:w-14 sm:h-16 shrink-0 rounded-xs overflow-hidden border transition-all cursor-pointer ${
                  activeLightboxIndex === idx
                    ? "border-[#EDEBDD] ring-2 ring-[#EDEBDD]/50 scale-105"
                    : "border-white/20 opacity-60 hover:opacity-100"
                }`}
                aria-label={`Select image ${idx + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
