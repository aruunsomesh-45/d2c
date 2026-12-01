"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Sparkles } from "lucide-react";

interface CollectionHeaderImageProps {
  src?: string | null;
  alt: string;
  handle?: string;
  fallbackSrc?: string;
}

export function CollectionHeaderImage({
  src,
  alt,
  handle,
  fallbackSrc,
}: CollectionHeaderImageProps) {
  // Determine primary candidate: Shopify CDN URL -> local mirror asset -> generic fallback
  const localFallback = handle ? `/images/collections/${handle}.jpg` : "/images/editorial-black.jpg";
  const initialSrc = src || fallbackSrc || localFallback;

  const [currentSrc, setCurrentSrc] = useState<string>(initialSrc);
  const [errorCount, setErrorCount] = useState<number>(0);
  const [hasFailedCompletely, setHasFailedCompletely] = useState<boolean>(false);

  const handleError = () => {
    if (errorCount === 0 && currentSrc !== localFallback) {
      // Step 1: Fallback to local static asset
      setCurrentSrc(localFallback);
      setErrorCount(1);
    } else if (errorCount <= 1 && currentSrc !== "/images/editorial-black.jpg") {
      // Step 2: Fallback to editorial black clean image
      setCurrentSrc("/images/editorial-black.jpg");
      setErrorCount(2);
    } else {
      // Step 3: Graceful branded empty state (no broken img icon)
      setHasFailedCompletely(true);
    }
  };

  if (hasFailedCompletely) {
    return (
      <div className="relative w-28 h-32 sm:w-32 sm:h-36 rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] shrink-0 shadow-xs flex flex-col items-center justify-center p-3 text-center">
        <Sparkles className="w-5 h-5 text-[#810100] mb-1.5 opacity-80" />
        <span className="text-[10px] font-mono uppercase text-[#5D5552] tracking-wider leading-tight">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-28 h-32 sm:w-32 sm:h-36 rounded-2xl overflow-hidden border border-[#C9C4B5] bg-[#F5F3E9] shrink-0 shadow-xs">
      <Image
        src={currentSrc}
        alt={alt}
        fill
        sizes="128px"
        className="object-cover object-center transition-opacity duration-300"
        onError={handleError}
        unoptimized={errorCount > 0}
        suppressHydrationWarning
      />
    </div>
  );
}
