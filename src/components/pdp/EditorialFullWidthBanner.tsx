"use client";

import React from "react";

interface EditorialFullWidthBannerProps {
  imageUrl: string;
  altText: string;
}

export function EditorialFullWidthBanner({
  imageUrl,
  altText,
}: EditorialFullWidthBannerProps) {
  return (
    <section className="w-full mt-16 sm:mt-24 border-t border-[#C9C4B5]/60 bg-[#EDEBDD]">
      <div className="w-full relative overflow-hidden aspect-[16/9] sm:aspect-[21/9] max-h-[820px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={altText}
          className="w-full h-full object-cover object-center select-none"
          loading="lazy"
        />
      </div>
    </section>
  );
}
