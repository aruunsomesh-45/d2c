import { getAllActiveTestimonials } from "@/lib/testimonials/testimonialService";
import { ReviewCarousel } from "./ReviewCarousel";
import { ReviewForm } from "./ReviewForm";

export async function ProductReviews({ handle, title }: { handle: string; title: string }) {
  const reviews = (await getAllActiveTestimonials()).filter(r => r.reviewContent.trim());
  const exact = reviews.filter(r => r.productReference.toLowerCase() === handle);
  const related = !exact.length && handle.endsWith("-artist-edition-convex-mirror")
    ? reviews.filter(r => r.productReference.endsWith("-artist-edition-convex-mirror") && r.productTitle)
    : [];
  const items = exact.length ? exact : related;
  return (
    <section id="reviews" aria-labelledby="review-heading" className="mx-auto mt-10 max-w-7xl scroll-mt-28 border-t border-[#C9C4B5] px-4 py-10 sm:px-6 lg:px-8">
      <h2 id="review-heading" className="font-serif text-3xl sm:text-4xl">Customer reviews</h2>
      {!exact.length && <p className="mt-3 text-sm">No reviews yet for {title}.</p>}
      {related.length > 0 && <h3 className="mt-6 text-lg font-semibold">Reviews of other Artist Edition mirrors</h3>}
      {items.length > 0 && (
        <ReviewCarousel key={handle} label={exact.length ? "Reviews for " + title : "Other Artist Edition reviews"}>
          {items.map(r => (
            <figure key={r.id} className="flex w-full min-w-0 flex-col [overflow-wrap:anywhere]">
              {related.length > 0 && <p className="mb-3 text-xs font-semibold text-[#810100]">{r.productTitle}</p>}
              <blockquote className="max-w-3xl flex-1">
                <p className="font-serif text-xl sm:text-2xl">{r.reviewTitle}</p>
                <p className="mt-3 text-sm leading-6 sm:text-base sm:leading-7">{r.reviewContent}</p>
              </blockquote>
              <figcaption className="mt-5 border-t border-[#C9C4B5]/60 pt-3 text-sm">
                <strong>{r.customerName || "Anonymous"}</strong>{r.customerLocation && <span> · {r.customerLocation}</span>}
              </figcaption>
            </figure>
          ))}
        </ReviewCarousel>
      )}
      <ReviewForm handle={handle} title={title} />
    </section>
  );
}
