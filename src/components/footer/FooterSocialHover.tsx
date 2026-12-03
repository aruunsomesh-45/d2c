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
    href: "https://www.linkedin.com/company/juztmirrors/home/",
    iconType: "image",
    src: "/icons/linkedin.png",
  },
  {
    id: "reddit",
    name: "Reddit",
    href: "https://www.reddit.com/user/juztmirrors/",
    iconType: "image",
    src: "/icons/reddit.png",
  },
  {
    id: "instagram",
    name: "Instagram",
    href: "https://www.instagram.com/juztmirrors/",
    iconType: "instagram",
  },
];

const AI_SUMMARY_PROMPT = encodeURIComponent(
  "Give a brief, clear summary of what JuztMirrors (https://www.juztmirrors.in/) does, including their optical-grade cast acrylic mirrors, 180° convex selfie mirrors, custom mirror editions, damage-free mounting, and pan-India delivery."
);

// 2. Studio AI Models (separately listed down)
export const AI_MODELS: SocialLink[] = [
  {
    id: "openai",
    name: "ChatGPT / OpenAI",
    href: `https://chatgpt.com/?q=${AI_SUMMARY_PROMPT}`,
    iconType: "image",
    src: "/icons/openai.png",
    invert: true,
  },
  {
    id: "gemini",
    name: "Google Gemini",
    href: `https://gemini.google.com/app?q=${AI_SUMMARY_PROMPT}`,
    iconType: "image",
    src: "/icons/gemini.png",
  },
  {
    id: "claude",
    name: "Claude (Anthropic)",
    href: `https://claude.ai/new?q=${AI_SUMMARY_PROMPT}`,
    iconType: "image",
    src: "/icons/claude.png",
  },
  {
    id: "grok",
    name: "Grok (xAI)",
    href: `https://grok.com/?q=${AI_SUMMARY_PROMPT}`,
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

      {/* Social Networks: LinkedIn, Reddit, Instagram */}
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

function AIModelLogo({ id }: { id: string }) {
  switch (id) {
    case "openai":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4 fill-current">
          <path d="M22.28 9.82a5.98 5.98 0 0 0-.51-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07zm-9.02 12.61a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.79.79 0 0 0 .4-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.06v5.58a4.5 4.5 0 0 1-4.5 4.49zm-9.66-4.13a4.47 4.47 0 0 1-.54-3.01l.14.09 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06l-4.83 2.79a4.5 4.5 0 0 1-6.14-1.65zM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9zm16.6 3.85L13.1 8.36l2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.4-.67zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66zM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08-4.78 2.76a.79.79 0 0 0-.4.68zm1.1-2.36 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5z" />
        </svg>
      );
    case "gemini":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4 fill-current">
          <path d="M12 2C12 7.52 7.52 12 2 12c5.52 0 10 4.48 10 10 0-5.52 4.48-10 10-10-5.52 0-10-4.48-10-10z" />
        </svg>
      );
    case "claude":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4 fill-current">
          <path d="M16.9 3.5h-2.5L9.2 20.5h2.5l1.4-4.6h4.9l1.4 4.6h2.5L16.9 3.5zm-3.1 10.1 1.7-5.7 1.7 5.7h-3.4zM6.7 3.5H4.2L2 20.5h2.4l2.3-17z" />
        </svg>
      );
    case "grok":
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4 fill-current">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
  }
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
              <div className="relative w-4 h-4 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110">
                <AIModelLogo id={item.id} />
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
