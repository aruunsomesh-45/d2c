import type { ProductTestimonial } from "@/types/testimonial";
import type { Testimonial } from "@/components/ui/testimonial-marquee";

/** Avatar used when a customer has no photo. The brand icon is shown, never a made-up face. */
export const MARQUEE_FALLBACK_AVATAR = "/icon.png";

const MAX_ITEMS = 12;

/**
 * Turns approved product testimonials into marquee items. Only active reviews are used.
 * Returns an empty list when there are none, so the marquee is not rendered.
 */
export function toMarqueeItems(testimonials: ProductTestimonial[]): Testimonial[] {
  return testimonials
    .filter((t) => t.status === "active" && t.reviewContent.trim() !== "")
    .slice(0, MAX_ITEMS)
    .map((t) => ({
      name: t.customerName?.trim() || "Verified customer",
      text: t.reviewContent.trim(),
      avatar: t.customerPhoto || MARQUEE_FALLBACK_AVATAR,
      role: t.customerLocation?.trim() || undefined,
    }));
}
