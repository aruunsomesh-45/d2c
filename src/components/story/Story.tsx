"use client";

import React from "react";
import { STORY_CHAPTERS } from "@/data/story";
import { StoryChapter } from "./StoryChapter";

export function Story() {
  return (
    <section
      id="story"
      aria-label="Brand Story and Material Study"
      className="relative w-full bg-white text-neutral-900 border-t border-neutral-200/80 selection:bg-neutral-900 selection:text-white"
    >
      {STORY_CHAPTERS.map((chapter, index) => (
        <StoryChapter
          key={chapter.id}
          chapter={chapter}
          isLastChapter={index === STORY_CHAPTERS.length - 1}
        />
      ))}
    </section>
  );
}
