"use client";

import React from "react";
import { CREW_DATA } from "@/data/crew";
import { CrewHeading } from "./CrewHeading";
import { Person } from "./Person";
import { Sticker } from "./Sticker";

export function Crew() {
  return (
    <section
      id="crew"
      aria-labelledby="crew-title"
      style={{
        backgroundColor: "var(--crew-bg, #EDEBDD)",
      }}
      className="relative w-full py-20 sm:py-28 lg:py-36 px-4 sm:px-8 lg:px-14 overflow-hidden border-t border-[#810100]/15 selection:bg-[#810100] selection:text-[#EDEBDD]"
    >
      {/* Decorative Stickers (CSS only, pointer-events: none) */}
      <Sticker
        type="pink-circle"
        className="hidden lg:flex absolute top-44 left-10 xl:left-16"
      />

      <Sticker
        type="green-label"
        className="absolute top-28 right-6 sm:right-12 xl:right-20"
      />

      <div className="max-w-[1720px] mx-auto relative z-10">
        {/* Left-Aligned Heading Block */}
        <CrewHeading />

        {/* 12-Column Grid on Desktop, Single Column on Mobile with Row Gap ~12vh */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-[8vh] sm:gap-y-[10vh] lg:gap-x-8 items-start">
          {CREW_DATA.map((person, idx) => (
            <Person
              key={person.id}
              person={person}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
