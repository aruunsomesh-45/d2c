"use client";

import React, { useState } from "react";
import { ChevronDown, ListOrdered } from "lucide-react";
import { TocItem } from "@/components/legal/LegalPageLayout";

interface PolicyMobileTocProps {
  toc: TocItem[];
  activeSection: string;
  onSelectSection?: (id: string) => void;
}

export function PolicyMobileToc({ toc, activeSection, onSelectSection }: PolicyMobileTocProps) {
  const [isOpen, setIsOpen] = useState(false);

  const activeItem = toc.find((item) => item.id === activeSection) || toc[0];

  const handleClick = (id: string) => {
    setIsOpen(false);
    if (onSelectSection) {
      onSelectSection(id);
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <div className="lg:hidden mb-8 sticky top-20 z-30">
      <div className="bg-[#0B0C0E]/90 backdrop-blur-2xl border border-white/15 rounded-xl shadow-lg overflow-hidden">
        {/* Header Toggle Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-4 py-3 flex items-center justify-between text-left transition-colors hover:bg-white/[0.05] cursor-pointer"
          aria-expanded={isOpen}
          aria-label="Toggle Table of Contents"
        >
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <ListOrdered className="w-4 h-4 text-[#FFC928] shrink-0" />
            <div className="truncate">
              <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 block leading-tight">
                Table of Contents ({toc.length} sections)
              </span>
              <span className="text-xs font-semibold text-white truncate block">
                {activeItem ? activeItem.title : "Navigate Document"}
              </span>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#FFC928]" : ""
            }`}
          />
        </button>

        {/* Collapsible Accordion Menu */}
        {isOpen && (
          <div className="border-t border-white/10 max-h-[60vh] overflow-y-auto p-2 bg-white/[0.03] divide-y divide-white/5">
            {toc.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleClick(item.id)}
                  className={`w-full text-left py-2.5 px-3 rounded-lg text-xs font-sans transition-colors flex items-baseline gap-2.5 cursor-pointer ${
                    isActive
                      ? "bg-[#FFC928] text-[#07080A] font-semibold"
                      : "text-neutral-300 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] shrink-0 ${
                      isActive ? "text-[#07080A]/80" : "text-neutral-500"
                    }`}
                  >
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  <span className="truncate">{item.title.replace(/^\d+\.\s*/, "")}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
