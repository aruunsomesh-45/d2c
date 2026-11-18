"use client";

import React, { useState } from "react";
import Image from "next/image";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

export interface SocialLink {
  id: string;
  name: string;
  href: string;
  iconType: "instagram" | "image";
  src?: string;
  invert?: boolean;
}

// 1. Social & Community Networks ONLY (no AI models)
export const SOCIAL_COMMUNITY: SocialLink[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/juztmirrors",
    iconType: "image",
    src: "/icons/linkedin.png",
  },
  {
    id: "reddit",
    name: "Reddit",
    href: "https://reddit.com",
    iconType: "image",
    src: "/icons/reddit.png",
  },
  {
    id: "instagram",
    name: "Instagram",
    href: "https://instagram.com",
    iconType: "instagram",
  },
  {
    id: "threads",
    name: "Threads",
    href: "https://threads.net",
    iconType: "image",
    src: "/icons/threads.png",
  },
];

// 2. Studio AI Models (separately listed down)
export const AI_MODELS: SocialLink[] = [
  {
    id: "openai",
    name: "ChatGPT / OpenAI",
    href: "https://chatgpt.com",
    iconType: "image",
    src: "/icons/openai.png",
    invert: true,
  },
  {
    id: "gemini",
    name: "Google Gemini",
    href: "https://gemini.google.com",
    iconType: "image",
    src: "/icons/gemini.png",
  },
  {
    id: "claude",
    name: "Claude (Anthropic)",
    href: "https://claude.ai",
    iconType: "image",
    src: "/icons/claude.png",
  },
  {
    id: "grok",
    name: "Grok (xAI)",
    href: "https://x.ai",
    iconType: "image",
    src: "/icons/grok.png",
    invert: true,
  },
];

/**
 * Clean Social Networks (Glassmorphism box removed, pure icons with amber hover)
 */
export function FooterSocialHover() {
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <p className="text-neutral-400 text-xs leading-relaxed font-sans">
        Follow our design journey and architectural releases across our social channels.
      </p>

      {/* 4 Social Networks: LinkedIn, Reddit, Instagram, Threads */}
      <div className="flex items-center gap-5 pt-1">
        {SOCIAL_COMMUNITY.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => setHoveredName(item.name)}
            onMouseLeave={() => setHoveredName(null)}
            onFocus={() => setHoveredName(item.name)}
            onBlur={() => setHoveredName(null)}
            className="text-neutral-400 hover:text-[#FFC928] transition-all p-1 group flex items-center justify-center cursor-pointer"
            aria-label={item.name}
            title={item.name}
          >
            {item.iconType === "instagram" ? (
              <InstagramIcon className="w-5 h-5 transition-transform group-hover:scale-120 group-hover:text-[#FFC928]" />
            ) : (
              <Image
                src={item.src!}
                alt={item.name}
                width={22}
                height={22}
                className="w-5 h-5 object-contain transition-transform group-hover:scale-120 opacity-80 group-hover:opacity-100"
              />
            )}
          </a>
        ))}
      </div>

      <div className="min-h-[18px]">
        {hoveredName ? (
          <span className="text-[11px] font-mono text-[#FFC928] flex items-center gap-1.5 transition-opacity">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFC928] animate-pulse" />
            <span>{hoveredName}</span>
          </span>
        ) : (
          <span className="text-neutral-500 text-[10px]">Hover to view network</span>
        )}
      </div>
    </div>
  );
}

/**
 * Separately Listed Down AI Models
 */
export function FooterAIModels() {
  return (
    <div className="space-y-2">
      <p className="text-neutral-400 text-[11px] leading-relaxed font-sans mb-2">
        Find or query our design studio across generative search engines:
      </p>
      <ul className="space-y-2 text-xs text-neutral-300 font-sans">
        {AI_MODELS.map((item) => (
          <li key={item.id}>
            <a
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 text-neutral-400 hover:text-[#FFC928] transition-colors group py-0.5"
            >
              <div className="relative w-4 h-4 flex items-center justify-center shrink-0">
                <Image
                  src={item.src!}
                  alt={item.name}
                  width={18}
                  height={18}
                  className={`w-4 h-4 object-contain transition-transform group-hover:scale-110 ${
                    item.invert ? "brightness-0 invert group-hover:brightness-0 group-hover:invert-0" : ""
                  }`}
                />
              </div>
              <span className="group-hover:translate-x-0.5 transition-transform text-xs">
                {item.name}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
