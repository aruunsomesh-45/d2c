"use client";

import React, { useEffect, useRef } from "react";
import { TocItem } from "./PolicyLayout";
import { ListOrdered } from "lucide-react";

interface PolicySidebarProps {
  toc: TocItem[];
  activeSection: string;
  onSelectSection?: (id: string) => void;
}

export function PolicySidebar({ toc, activeSection, onSelectSection }: PolicySidebarProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const activeItemRef = useRef<HTMLAnchorElement | null>(null);

  // Smoothly keep the active item within the sidebar view without visible scrollbars
  useEffect(() => {
    if (activeItemRef.current && navRef.current) {
      const nav = navRef.current;
      const item = activeItemRef.current;
      const navRect = nav.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();

      if (itemRect.top < navRect.top || itemRect.bottom > navRect.bottom) {
        item.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }
  }, [activeSection]);

  const handleItemClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (onSelectSection) {
      onSelectSection(id);
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <aside
      className="hidden lg:block w-72 shrink-0 sticky top-28 select-none"
      aria-label="Table of Contents Navigation"
    >
      <div className="bg-[#F5F3E9] rounded-2xl border border-[#C9C4B5]/70 p-5 shadow-xs">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#C9C4B5]/60">
          <div className="flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-[#810100]" />
            <h3 className="font-sans font-bold uppercase text-xs tracking-widest text-[#1B1717]">
              Document Index
            </h3>
          </div>
          <span className="text-[10px] font-sans text-[#5D5552] font-medium">
            {toc.length} Sections
          </span>
        </div>

        {/* Navigation list with hidden scrollbars */}
        <nav
          ref={navRef}
          aria-label="Document Sections"
          className="max-h-[calc(100vh-190px)] overflow-y-auto space-y-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pr-1"
        >
          {toc.map((item, idx) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                ref={isActive ? activeItemRef : null}
                href={`#${item.id}`}
                onClick={(e) => handleItemClick(e, item.id)}
                className={`group flex items-baseline gap-2 py-1.5 px-2.5 rounded-lg text-xs font-sans transition-all duration-150 leading-snug cursor-pointer ${
                  isActive
                    ? "bg-[#810100]/10 text-[#810100] font-semibold border-l-2 border-[#810100]"
                    : "text-[#5D5552] hover:text-[#1B1717] hover:bg-black/5 hover:pl-3"
                }`}
              >
                <span
                  className={`font-mono text-[10px] shrink-0 font-medium ${
                    isActive ? "text-[#810100]" : "text-[#5D5552] group-hover:text-[#1B1717]"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                <span className="truncate">
                  {item.title.replace(/^\d+\.\s*/, "")}
                </span>
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
