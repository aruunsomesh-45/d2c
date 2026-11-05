"use client";

import React from "react";

export function AnnouncementBar() {
  const announcements = [
    { text: "NO EXCHANGE OR RETURN ON SALE ITEMS", tag: null },
    { text: "ENJOY A FLAT 15% OFF SITEWIDE", tag: "CODE: REFLECT15", isDiscount: true },
    { text: "FREE EXPRESS DELIVERY ACROSS INDIA", tag: "ALL PIN CODES", isDiscount: false },
    { text: "100% TRANSIT DAMAGE REPLACEMENT GUARANTEE", tag: "ZERO RISK", isDiscount: false },
  ];

  return (
    <aside
      aria-label="Store announcement and discounts"
      className="bg-[#efe8d1] text-[#141414] border-b border-[#dfd6be] py-2 text-[10.5px] sm:text-[11px] font-mono tracking-[0.12em] uppercase overflow-hidden select-none w-full"
    >
      <div className="flex overflow-hidden whitespace-nowrap">
        <div className="animate-marquee flex gap-10 items-center shrink-0">
          {[...announcements, ...announcements, ...announcements].map((item, i) => (
            <span key={i} className="flex items-center gap-4 shrink-0">
              <span className="font-semibold text-[#141414] flex items-center gap-2">
                {item.isDiscount && (
                  <span className="bg-[#660707] text-[#fefff5] text-[9.5px] font-bold px-2 py-0.5 rounded-full tracking-wider shadow-xs">
                    LIMITED TIME
                  </span>
                )}
                <span>{item.text}</span>
                {item.tag && (
                  <span className={`font-bold ${item.isDiscount ? "text-[#660707] underline underline-offset-2" : "text-[#736e4e]"}`}>
                    [{item.tag}]
                  </span>
                )}
              </span>
              <span className="text-[#736e4e] select-none opacity-50">•</span>
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}
