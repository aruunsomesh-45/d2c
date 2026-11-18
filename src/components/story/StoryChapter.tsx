"use client";

import React from "react";
import Link from "next/link";
import { StoryChapterData } from "@/data/story";
import { StoryPhoto } from "./StoryPhoto";

interface StoryChapterProps {
  chapter: StoryChapterData;
  isLastChapter: boolean;
}

export function StoryChapter({ chapter, isLastChapter }: StoryChapterProps) {
  return (
    <article
      id={chapter.id}
      aria-label={`Story Chapter ${chapter.number}: ${chapter.headline}`}
      className="relative w-full py-16 sm:py-24 lg:py-32 border-t border-neutral-200/80 first:border-t-0"
    >
      <div className="max-w-[1720px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Text (Sticky on Desktop, Top on Mobile) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col justify-start z-10">
            {/* Progress marker */}
            <div className="flex items-center gap-3 mb-4 sm:mb-6">
              <span className="text-xs sm:text-sm font-mono tracking-widest text-neutral-400 font-medium">
                {chapter.number}
              </span>
              <div className="w-8 h-[1px] bg-neutral-300" />
            </div>

            {/* Headline: very heavy weight, tight tracking (~ -0.045em), line-height ~0.92 */}
            <h2
              className="font-sans font-black uppercase text-[clamp(2.5rem,5.2vw,6.75rem)] leading-[0.92] tracking-[-0.045em] text-neutral-900 mb-6 sm:mb-8 select-none"
              style={{
                letterSpacing: "-0.045em",
                lineHeight: "0.92",
              }}
            >
              {chapter.headline}
            </h2>

            {/* Short paragraph */}
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-md font-sans">
              {chapter.paragraph}
            </p>

            {/* Shop the collection link (chapter 4 only) */}
            {isLastChapter && (
              <div className="mt-8 sm:mt-12">
                <Link
                  href="/collections/all"
                  className="group inline-flex items-center gap-3 px-7 py-3.5 bg-neutral-900 text-white text-xs font-sans uppercase tracking-[0.2em] rounded-full shadow-lg hover:bg-neutral-800 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                >
                  <span>Shop the collection</span>
                  <span className="transform transition-transform duration-300 group-hover:translate-x-1 font-mono">
                    →
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* Right Column: 6-Column Grid Pile of 4 Tilted Photos */}
          <div className="lg:col-span-7 grid grid-cols-6 gap-4 sm:gap-6 items-start pt-2 sm:pt-4">
            {chapter.photos.map((photo, idx) => (
              <StoryPhoto key={photo.id} photo={photo} index={idx} />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
