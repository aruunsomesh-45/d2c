"use client";

import React from "react";

interface AnnouncementBarProps {
  isVisible?: boolean;
}

export function AnnouncementBar({ isVisible = true }: AnnouncementBarProps) {
  const announcements = [
    { text: "DESIGNED TO MAKE YOUR SPACE FEEL MORE LIKE YOU", tag: null },
    { text: "FREE EXPRESS DELIVERY ACROSS INDIA", tag: null },
    { text: "100% TRANSIT DAMAGE REPLACEMENT GUARANTEE", tag: "ZERO RISK" },
    // Public code: enter WELCOME10 at checkout for 10% off (one use per customer).
    { text: "USE CODE WELCOME10 FOR 10% OFF AT CHECKOUT", tag: "WELCOME10" },
  ];

  return (
    <aside
      aria-label="Store announcement"
      className={`bg-[#630000] text-[#EDEBDD] border-b border-[#EDEBDD]/15 text-[10.5px] sm:text-[11px] font-sans font-medium tracking-[0.14em] uppercase overflow-hidden select-none w-full transition-all duration-300 ease-in-out ${
        isVisible
          ? "max-h-11 opacity-100 py-2 translate-y-0"
          : "max-h-0 opacity-0 py-0 -translate-y-full border-b-0 pointer-events-none"
      }`}
    >
      <div className="flex overflow-hidden whitespace-nowrap">
        <div className="animate-marquee flex gap-10 items-center shrink-0">
          {[...announcements, ...announcements, ...announcements].map((item, i) => (
            <span key={i} className="flex items-center gap-4 shrink-0">
              <span className="font-semibold flex items-center gap-2">
                <span>{item.text}</span>
                {item.tag && (
                  <span className="bg-[#EDEBDD] text-[#630000] text-[9.5px] font-bold px-2 py-0.5 rounded-full tracking-wider">
                    {item.tag}
                  </span>
                )}
              </span>
              <span className="text-[#EDEBDD]/40 select-none">•</span>
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}
