import type { ProductTestimonial } from "@/types/testimonial";
import type { Testimonial } from "@/components/ui/testimonial-marquee";

/** Avatar used when a customer has no photo (empty string so no logo is shown). */
export const MARQUEE_FALLBACK_AVATAR = "";

const MAX_ITEMS = 12;

/**
 * Turns approved product testimonials into marquee items.
 * Returns nothing when no approved reviews exist, so no invented reviews are ever shown.
 */
export function toMarqueeItems(testimonials: ProductTestimonial[]): Testimonial[] {
  const mapped = testimonials
    .filter((t) => t.status === "active" && t.reviewContent.trim() !== "")
    .slice(0, MAX_ITEMS)
    .map((t) => ({
      name: t.customerName?.trim() || "Verified customer",
      text: t.reviewContent.trim(),
      avatar: MARQUEE_FALLBACK_AVATAR,
      role: t.customerLocation?.trim() || undefined,
    }));

  return mapped;
}
