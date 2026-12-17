"use client";

import React from "react";
import Image from "next/image";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

export interface SocialLink {
  id: string;
  name: string;
  href: string;
  iconType: "instagram" | "image";
  src?: string;
}

export const SOCIAL_COMMUNITY: SocialLink[] = [
  {
    id: "instagram",
    name: "Instagram",
    href: "https://www.instagram.com/juztmirrors/",
    iconType: "instagram",
  },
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
];

export function FooterSocialHover() {
  return (
    <div className="space-y-3">
      <p className="text-[#EDEBDD]/75 text-xs leading-relaxed font-sans">
        Follow studio drops, mirror installations, and customer rooms.
      </p>

      <ul className="space-y-2 pt-1">
        {SOCIAL_COMMUNITY.map((item) => (
          <li key={item.id}>
            <a
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 text-xs text-[#EDEBDD]/85 hover:text-[#EDEBDD] transition-colors group"
              aria-label={`JuztMirrors on ${item.name}`}
            >
              {item.iconType === "instagram" ? (
                <InstagramIcon className="w-4 h-4 shrink-0 text-[#C9C4B5] group-hover:text-[#EDEBDD] transition-colors" />
              ) : (
                <Image
                  suppressHydrationWarning
                  src={item.src!}
                  alt=""
                  width={18}
                  height={18}
                  className="w-4 h-4 object-contain opacity-85 group-hover:opacity-100 transition-opacity"
                />
              )}
              <span className="group-hover:underline underline-offset-4">{item.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
