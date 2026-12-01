"use client";

import React from "react";
import { TestimonialMarquee, type Testimonial } from "@/components/ui/testimonial-marquee";

/*
 * PLACEHOLDER CONTENT ONLY. These are not customer reviews. They exist to check the marquee's
 * layout, variants and animation. Do not publish them as genuine feedback.
 */
const PLACEHOLDER_ITEMS: Testimonial[] = [
  { name: "[Placeholder] Custom mirror", role: "Custom mirrors", text: "Placeholder review about a custom mirror with a personal message.", avatar: "/icon.png" },
  { name: "[Placeholder] Artistic mirror", role: "Artistic mirrors", text: "Placeholder review about an artistic mirror in a living room.", avatar: "/icon.png" },
  { name: "[Placeholder] Designer mirror", role: "Designer mirrors", text: "Placeholder review about a designer mirror in a bedroom.", avatar: "/icon.png" },
  { name: "[Placeholder] Full-length mirror", role: "Full-length mirrors", text: "Placeholder review about a full-length mirror in a dressing area.", avatar: "/icon.png" },
  { name: "[Placeholder] Interior project", role: "Interior design", text: "Placeholder review about mirrors chosen for a full apartment refit.", avatar: "/icon.png" },
  { name: "[Placeholder] Packaging", role: "Delivery", text: "Placeholder review about packaging and safe delivery.", avatar: "/icon.png" },
  { name: "[Placeholder] Mounting", role: "Installation", text: "Placeholder review about mounting without drilling.", avatar: "/icon.png" },
  { name: "[Placeholder] Customer service", role: "Support", text: "Placeholder review about a quick reply from the team.", avatar: "/icon.png" },
  { name: "[Placeholder] Quality", role: "Finish", text: "Placeholder review about the finish and edge quality.", avatar: "/icon.png" },
  { name: "[Placeholder] Gift", role: "Gifting", text: "Placeholder review about a mirror given as a gift.", avatar: "/icon.png" },
];

const VARIANTS = ["default", "stacked", "dual", "flush", "flush-dual"] as const;

export default function TestimonialMarqueeDemo() {
  return (
    <div className="w-full space-y-12 py-10">
      {VARIANTS.map((variant) => (
        <section key={variant} className="space-y-3">
          <p className="px-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#5D5552]">
            Variant: {variant} (placeholder content)
          </p>
          <TestimonialMarquee items={PLACEHOLDER_ITEMS} variant={variant} speed={30} />
        </section>
      ))}
    </div>
  );
}
