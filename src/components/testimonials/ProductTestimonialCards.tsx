import { Quote, CheckCircle2, MapPin } from "lucide-react";
import type { ProductTestimonial } from "@/types/testimonial";

/** Small, quiet testimonial cards for a product page. Shows up to 5 reviews, no slider. */
export function ProductTestimonialCards({ testimonials }: { testimonials: ProductTestimonial[] }) {
  const items = testimonials.slice(0, 5);
  if (items.length === 0) return null;

  return (
    <section className="w-full border-t border-[#C9C4B5]/60 bg-[#EDEBDD] py-12 sm:py-16" aria-label="Customer reviews">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-2xl sm:text-3xl text-[#1B1717]">What customers say</h2>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((t) => (
            <li key={t.id} className="flex flex-col rounded-md border border-[#C9C4B5] bg-[#F8F8FB] p-5">
              <Quote className="h-4 w-4 text-[#810100]" aria-hidden="true" />
              <p className="mt-3 font-medium text-[#1B1717]">{t.reviewTitle}</p>
              <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-[#5D5552]">{t.reviewContent}</p>

              <div className="mt-auto pt-4 text-xs text-[#5D5552]">
                <p className="font-semibold text-[#1B1717]">{t.customerName || "Verified customer"}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  {t.customerLocation && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {t.customerLocation}
                    </span>
                  )}
                  {t.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-[#1F4D12]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Verified purchase
                    </span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
