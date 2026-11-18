"use client";

import React, { forwardRef } from "react";
import Image from "next/image";
import { CrewPerson } from "@/data/crew";

interface PersonProps {
  person: CrewPerson;
  index: number;
}

const ASPECT_RATIO_CLASSES: Record<string, string> = {
  "4/5": "aspect-[4/5]",
  "3/4": "aspect-[3/4]",
  "1/1": "aspect-[1/1]",
};

const COLOR_MAP = {
  blue: "text-[#810100] drop-shadow-[0_4px_16px_rgba(129,1,0,0.3)]",
  orange: "text-[#810100] drop-shadow-[0_4px_16px_rgba(129,1,0,0.3)]",
  white: "text-[#810100] drop-shadow-[0_4px_16px_rgba(129,1,0,0.3)]",
};

export const Person = forwardRef<HTMLDivElement, PersonProps>(function Person(
  { person, index },
  ref
) {
  const aspectClass = ASPECT_RATIO_CLASSES[person.aspectRatio] || "aspect-[4/5]";
  const isEven = index % 2 === 0;

  return (
    <figure
      ref={ref}
      aria-labelledby={`person-caption-${person.id}`}
      className={`relative w-full flex flex-col items-center ${
        person.colStart === 1
          ? "lg:col-start-1"
          : person.colStart === 2
          ? "lg:col-start-2"
          : person.colStart === 8
          ? "lg:col-start-8"
          : person.colStart === 9
          ? "lg:col-start-9"
          : person.colStart === 10
          ? "lg:col-start-10"
          : ""
      } lg:col-span-3 ${
        isEven ? "max-lg:w-[72%] max-lg:mr-auto" : "max-lg:w-[72%] max-lg:ml-auto"
      }`}
    >
      {/* Photo Container with overlapping bubble name */}
      <div className="relative w-full select-none">
        {/* The Photo / Gradient Block */}
        <div
          className={`relative w-full ${aspectClass} overflow-hidden rounded-2xl shadow-xl bg-neutral-900 group border border-[#810100]/20`}
        >
          {person.image ? (
            <Image
              src={person.image}
              alt={person.alt}
              fill
              sizes="(max-width: 900px) 72vw, 25vw"
              quality={85}
              loading="lazy"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${person.gradient} transition-transform duration-500 ease-out group-hover:scale-[1.04] flex items-center justify-center p-4`}
            >
              <span className="font-barlow-condensed font-bold uppercase tracking-widest text-xs text-[#810100]">
                {person.role}
              </span>
            </div>
          )}

          {/* Contrast scrim for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Chunky Bubble Name (Modak / Chango) */}
        <div
          aria-hidden="true"
          style={{
            left: `${person.namePosition.x}%`,
            top: `${person.namePosition.y}%`,
            transform: `rotate(${person.nameRotation}deg)`,
          }}
          className={`absolute z-20 pointer-events-none font-bubble uppercase text-5xl sm:text-6xl lg:text-7xl tracking-normal leading-none ${
            COLOR_MAP[person.nameColor]
          }`}
        >
          {person.name}
        </div>
      </div>

      {/* Captions centered under each photo */}
      <figcaption
        id={`person-caption-${person.id}`}
        className="mt-6 sm:mt-7 text-center max-w-[26ch] flex flex-col items-center gap-1.5"
      >
        <div className="font-barlow-condensed font-bold uppercase text-[15px] sm:text-[17px] tracking-wider text-[#810100] leading-tight">
          {person.name} — {person.role}
        </div>
        <p className="font-instrument-serif italic text-[14px] sm:text-[16px] text-[#810100] leading-snug">
          {person.descriptor}
        </p>
      </figcaption>
    </figure>
  );
});
