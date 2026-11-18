"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";

interface MoodContext {
  id: string;
  label: string;
  title: string;
  description: string;
  mirrorName: string;
  size: string;
  image: string;
  tips: string[];
}

const ROOM_CONTEXTS: MoodContext[] = [
  {
    id: "bedroom",
    label: "BEDROOM CORNER",
    title: "Give that corner a whole new mood.",
    description: "An empty wall corner instantly becomes an editorial mood board. The fisheye dome captures ambient bedside lighting and bends the entire room into an expansive focal point.",
    mirrorName: "Black Dome Convex Mirror",
    size: "16in / 40cm Diameter",
    image: "/images/hero/hero-convex-bookstore.jpg",
    tips: [
      "Mount at 54\" eye-level above desk or nightstand",
      "Reflects window daylight into darker room corners",
      "Zero drilling required — includes 3M adhesive mount pads",
    ],
  },
  {
    id: "study",
    label: "STUDY & DESK SETUP",
    title: "A creative focus point for your workspace.",
    description: "Turn your desk backdrop into a Pinterest-worthy aesthetic. Optical-grade acrylic delivers sharp reflection without the heavy weight or wall-damage risk of traditional glass.",
    mirrorName: "Convex Selfie Lens Studio Edition",
    size: "12in / 30cm Diameter",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    tips: [
      "Lightweight 350g — safe for renter wall partitions",
      "Creates an ultra-wide background frame for video calls",
      "Matte rim prevents distracting desk glare",
    ],
  },
  {
    id: "dressing",
    label: "DRESSING & VANITY",
    title: "Your outfit checks deserve better framing.",
    description: "Curved fisheye optics give daily mirror selfies a distinct cinematic perspective that standard flat mirrors simply can't reproduce.",
    mirrorName: "Organic Wavy Fluid Canvas Mirror",
    size: "18in / 45cm Height",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
    tips: [
      "Shatterproof acrylic is completely safe around pets & kids",
      "Laser-polished smooth edges with premium tactile feel",
      "Instant room makeover without paint or contractor work",
    ],
  },
];

export function RoomTransformation() {
  const [activeTab, setActiveTab] = useState(0);
  const current = ROOM_CONTEXTS[activeTab];

  return (
    <section
      aria-label="Room Transformation Showcase"
      className="py-14 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-14 bg-[#F5F3E9] text-[#1B1717] border-b border-[#C9C4B5]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1717]/5 border border-[#1B1717]/15 text-[11px] sm:text-xs font-sans text-[#810100] mb-3 tracking-widest uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#810100]" />
            <span>ROOM TRANSFORMATION</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B1717]">
            One Corner, Whole New Mood<span className="text-[#810100]">.</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#5D5552] mt-3 font-normal max-w-2xl mx-auto">
            You don&apos;t need an expensive contractor or weekend makeover to elevate your room. See how a single statement acrylic mirror reshapes light, scale, and atmosphere.
          </p>

          {/* Context Tab Switcher */}
          <div className="mt-8 inline-flex p-1.5 rounded-2xl bg-[#EDEBDD] border border-[#C9C4B5] gap-1 sm:gap-2">
            {ROOM_CONTEXTS.map((ctx, idx) => (
              <button
                key={ctx.id}
                type="button"
                onClick={() => setActiveTab(idx)}
                className={`px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-sans font-semibold tracking-wide transition-all cursor-pointer ${
                  activeTab === idx
                    ? "bg-[#810100] text-[#EDEBDD] shadow-sm"
                    : "text-[#5D5552] hover:text-[#1B1717]"
                }`}
              >
                {ctx.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transformation Feature Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-[#EDEBDD] rounded-3xl p-5 sm:p-8 lg:p-12 border border-[#C9C4B5] shadow-sm">
          {/* Real Room Photo */}
          <div className="lg:col-span-7 relative aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden border border-[#C9C4B5]/60 bg-[#1B1717]/5 shadow-md">
            <Image
              src={current.image}
              alt={current.title}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover object-center transition-all duration-500"
            />

            {/* Spec Overlay Pill */}
            <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 px-3.5 py-1.5 rounded-xl bg-[#1B1717]/85 backdrop-blur-md text-[#EDEBDD] text-xs font-mono font-medium flex items-center gap-2 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#810100]" />
              <span>{current.mirrorName} — {current.size}</span>
            </div>
          </div>

          {/* Editorial Story & Tips */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#810100] block mb-2">
                {current.label} STYLING
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1B1717] leading-snug">
                {current.title}
              </h3>
              <p className="font-sans text-sm text-[#5D5552] mt-3 leading-relaxed font-normal">
                {current.description}
              </p>
            </div>

            {/* Practical Checklist */}
            <div className="space-y-2.5 pt-4 border-t border-[#C9C4B5]">
              {current.tips.map((tip, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm font-sans text-[#1B1717]">
                  <CheckCircle2 className="w-4 h-4 text-[#810100] shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>

            {/* Action */}
            <div className="pt-2">
              <Link
                href="/collections/all"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-sans text-xs sm:text-sm font-semibold tracking-wider transition-colors shadow-sm"
              >
                <span>Explore this look</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
