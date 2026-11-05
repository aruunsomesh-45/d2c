"use client";

import React from "react";

export function AnnouncementBar() {
  const announcements = [
    "NO EXCHANGE OR RETURN ON SALE ITEMS",
    "ENJOY A FLAT 15% OFF SITEWIDE. LIMITED TIME.",
    "FREE DELIVERY ACROSS INDIA",
    "100% TRANSIT DAMAGE REPLACEMENT GUARANTEE",
  ];

  return (
    <aside
      aria-label="Store announcement"
      className="bg-[#f8f3dd] text-[#141414] border-b border-[#e5e0cb] py-2 text-[10.5px] sm:text-[11px] font-mono tracking-[0.14em] uppercase overflow-hidden select-none relative z-50"
    >
      {/* Desktop evenly spaced row */}
      <div className="hidden lg:flex max-w-7xl mx-auto px-6 items-center justify-between text-center">
        {announcements.map((text, i) => (
          <span key={i} className="flex items-center gap-4">
            <span className="font-medium text-[#141414]">{text}</span>
            {i < announcements.length - 1 && (
              <span className="text-[#736e4e] select-none opacity-60">•</span>
            )}
          </span>
        ))}
      </div>

      {/* Mobile & Tablet smooth infinite continuous ticker */}
      <div className="lg:hidden flex overflow-hidden whitespace-nowrap">
        <div className="animate-marquee flex gap-8 items-center shrink-0">
          {[...announcements, ...announcements].map((text, i) => (
            <span key={i} className="flex items-center gap-4 shrink-0 font-medium text-[#141414]">
              <span>{text}</span>
              <span className="text-[#736e4e] select-none opacity-60">•</span>
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}
