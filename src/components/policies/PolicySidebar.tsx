"use client";

import React, { useEffect, useRef } from "react";
import { TocItem } from "@/components/legal/LegalPageLayout";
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
      <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/[0.1] p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.6)]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-[#FFC928]" />
            <h3 className="font-barlow-condensed font-bold uppercase text-xs tracking-widest text-white">
              Document Index
            </h3>
          </div>
          <span className="text-[10px] font-mono text-neutral-400 font-medium">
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
                    ? "bg-[#FFC928]/15 text-[#FFC928] font-semibold border-l-2 border-[#FFC928]"
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.06] hover:pl-3"
                }`}
              >
                <span
                  className={`font-mono text-[10px] shrink-0 font-medium ${
                    isActive ? "text-[#FFC928]" : "text-neutral-500 group-hover:text-neutral-300"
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
