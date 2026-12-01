import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { toMarqueeItems, MARQUEE_FALLBACK_AVATAR } from "@/lib/testimonials/marquee";
import { TestimonialMarquee, type Testimonial } from "@/components/ui/testimonial-marquee";
import type { ProductTestimonial } from "@/types/testimonial";

const base: ProductTestimonial = {
  id: "t1",
  productReference: "classic-convex-mirror",
  productGroup: "convex",
  reviewTitle: "Great",
  reviewContent: "Lovely mirror.",
  verifiedPurchase: true,
  reviewDate: "2026-01-01",
  status: "active",
};

describe("toMarqueeItems", () => {
  it("returns nothing when there are no approved reviews", () => {
    expect(toMarqueeItems([])).toEqual([]);
    expect(toMarqueeItems([{ ...base, status: "pending" }])).toEqual([]);
  });

  it("skips reviews with empty text", () => {
    expect(toMarqueeItems([{ ...base, reviewContent: "   " }])).toEqual([]);
  });

  it("uses the customer's name and location, and the brand icon when there is no photo", () => {
    const [item] = toMarqueeItems([{ ...base, customerName: "Asha", customerLocation: "Pune" }]);
    expect(item).toEqual({ name: "Asha", text: "Lovely mirror.", avatar: MARQUEE_FALLBACK_AVATAR, role: "Pune" });
  });

  it("falls back to 'Verified customer' when no name is given", () => {
    expect(toMarqueeItems([base])[0].name).toBe("Verified customer");
  });

  it("caps the list at 12 items", () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ ...base, id: `t${i}` }));
    expect(toMarqueeItems(many)).toHaveLength(12);
  });
});

const items: Testimonial[] = [
  { name: "A", text: "uniquealpha", avatar: "/icon.png" },
  { name: "B", text: "uniquebeta", avatar: "/icon.png" },
];

describe("TestimonialMarquee", () => {
  for (const variant of ["default", "stacked", "dual", "flush", "flush-dual"] as const) {
    it(`renders the ${variant} variant with looping content and pause-on-hover`, () => {
      const html = renderToStaticMarkup(createElement(TestimonialMarquee, { items, variant, speed: 30 }));
      expect(html).toContain("group-hover:[animation-play-state:paused]");
      expect(html).toContain("animate-marquee-left");
      // Content is duplicated so the loop has no visible gap.
      expect(html.split("uniquealpha").length - 1).toBeGreaterThanOrEqual(2);
    });
  }

  it("uses the requested speed for the animation duration", () => {
    const html = renderToStaticMarkup(createElement(TestimonialMarquee, { items, speed: 30 }));
    expect(html).toContain("--duration:30s");
  });

  it("renders right-to-left rows when asked (dual variant uses both directions)", () => {
    const html = renderToStaticMarkup(createElement(TestimonialMarquee, { items, variant: "dual" }));
    expect(html).toContain("animate-marquee-right");
    expect(html).toContain("animate-marquee-left");
  });
});
