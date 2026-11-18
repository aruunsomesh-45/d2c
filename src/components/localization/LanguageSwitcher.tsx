"use client";

import React, { useState, useRef, useEffect } from "react";
import { useLocale } from "./LocaleProvider";
import { locales, localeNames, Locale } from "@/i18n/config";
import { Globe, ChevronDown, Check } from "lucide-react";

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Switcher Button: Glassmorphic */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Change language / भाषा चुनें"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-sans font-medium text-white bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 backdrop-blur-xl transition-all duration-200 cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC928]"
      >
        <Globe className="w-3.5 h-3.5 text-[#FFC928]" />
        <span className="font-semibold">{localeNames[locale].nativeName}</span>
        <ChevronDown
          className={`w-3 h-3 text-neutral-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#FFC928]" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu: Glassmorphic Noir */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Languages"
          className="absolute right-0 mt-2 w-36 rounded-xl bg-[#0B0C0E]/95 backdrop-blur-2xl border border-white/15 shadow-[0_16px_36px_rgba(0,0,0,0.85)] z-50 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        >
          {locales.map((loc) => {
            const isSelected = loc === locale;
            return (
              <button
                key={loc}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setLocale(loc);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-sans text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-white/[0.12] text-[#FFC928] font-semibold"
                    : "text-neutral-200 hover:bg-white/[0.08]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm leading-none">{localeNames[loc].flag}</span>
                  <span className={loc === "hi" ? "font-devanagari text-xs" : ""}>
                    {localeNames[loc].label}
                  </span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#FFC928]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
