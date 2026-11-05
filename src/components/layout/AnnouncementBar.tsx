"use client";

import React from "react";
import { Sparkles, ShieldCheck, Truck } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="bg-[#050505] text-neutral-400 text-[11px] font-mono py-2 border-b border-neutral-800/80 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between sm:justify-center gap-6">
        <div className="flex items-center gap-2">
          <Truck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            <strong className="text-white font-medium">Free Express Delivery</strong> across India on all mirror orders
          </span>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Zero-Risk Transit Guarantee • 100% Free Replacement</span>
        </div>
        <div className="hidden lg:flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>Custom Diamond Edge Laser Cut Acrylic</span>
        </div>
      </div>
    </div>
  );
}
