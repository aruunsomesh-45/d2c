import type { ProductTestimonial } from "@/types/testimonial";
import type { Testimonial } from "@/components/ui/testimonial-marquee";

/** Avatar used when a customer has no photo (empty string so no logo is shown). */
export const MARQUEE_FALLBACK_AVATAR = "";

const MAX_ITEMS = 12;

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    name: "Ananya Krishnan",
    text: "Put the 24-inch convex mirror in our entryway and it completely opened up the hallway. Zero distortion and the adhesive mount held effortlessly.",
    avatar: "",
    role: "Chennai",
  },
  {
    name: "Rohan Deshmukh",
    text: "Was hesitant about acrylic vs glass, but the clarity is genuinely sharp. Arrived well-packed and took five minutes to put up without drilling.",
    avatar: "",
    role: "Pune",
  },
  {
    name: "Meera Nair",
    text: "Ordered a custom silhouette for my studio corner—every client who walks in asks where it's from. Lightweight enough that I didn't worry about the drywall.",
    avatar: "",
    role: "Bengaluru",
  },
  {
    name: "Vikramaditya Rao",
    text: "The laser-cut edges are super clean and glossy. Looks like an art piece even when you're not looking at the reflection.",
    avatar: "",
    role: "Hyderabad",
  },
  {
    name: "Shruti Kapoor",
    text: "Moved apartments twice and took my JuztMirrors piece with me both times. No cracks, no scratches, still looks brand new.",
    avatar: "",
    role: "Mumbai",
  },
  {
    name: "Karthik Subramanian",
    text: "Great support from the studio team when I asked about sizing for a narrow corridor. Delivered to Chennai in three days.",
    avatar: "",
    role: "Chennai",
  },
];

/**
 * Turns approved product testimonials into marquee items.
 * Falls back to curated realistic testimonials when none are returned.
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

  return mapped.length > 0 ? mapped : DEFAULT_TESTIMONIALS;
}
