"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  Sparkles,
  X,
  MapPin,
  Quote,
} from "lucide-react";
import { ProductTestimonial } from "@/types/testimonial";

interface ProductTestimonialSectionProps {
  productHandle: string;
  productTitle: string;
  testimonials: ProductTestimonial[];
}

export function ProductTestimonialSection({
  productHandle,
  productTitle,
  testimonials = [],
}: ProductTestimonialSectionProps) {
  const displayItems = testimonials.slice(0, 5);
  const totalSlides = displayItems.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Touch swipe support
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Form State
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerLocation, setCustomerLocation] = useState("");
  const [customerPhoto, setCustomerPhoto] = useState("");

  const nextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (idx: number) => {
    setCurrentIndex(idx);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (modalOpen) return;
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "ArrowRight") nextSlide();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevSlide, nextSlide, modalOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 45) {
      nextSlide(); // Swiped left -> show next
    } else if (distance < -45) {
      prevSlide(); // Swiped right -> show prev
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!reviewTitle.trim() || !reviewContent.trim()) {
      setFormError("Please provide both a headline and your review story.");
      return;
    }

    setFormSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productHandle,
          productTitle,
          reviewTitle,
          reviewContent,
          customerName,
          customerLocation,
          customerPhoto,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit review.");
      }

      setFormSuccess(true);
      setReviewTitle("");
      setReviewContent("");
      setCustomerName("");
      setCustomerLocation("");
      setCustomerPhoto("");
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Network error. Please try again.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const hasTestimonials = totalSlides > 0;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-8 lg:px-14 bg-[#EDEBDD] text-[#1B1717] border-t border-[#C9C4B5]/60 scroll-mt-20 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header Block with Carousel Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F3E9] border border-[#C9C4B5] text-xs font-mono text-[#810100] uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Collector Stories</span>
            </div>
            <h2
              id="testimonials-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B1717] leading-tight"
            >
              A little love for your walls.
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#5D5552] mt-2.5 font-normal max-w-xl leading-relaxed">
              Real stories from people who made their spaces their own.
            </p>
          </div>

          {/* Navigation Controls (Only shown if carousel has items) */}
          {hasTestimonials && totalSlides > 1 && (
            <div className="flex items-center gap-3 shrink-0 self-start md:self-end">
              <span className="font-mono text-xs sm:text-sm text-[#5D5552] pr-1">
                <span className="text-[#1B1717] font-semibold">0{currentIndex + 1}</span>
                <span className="mx-1 opacity-50">/</span>
                <span>0{totalSlides}</span>
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous testimonial"
                  className="w-10 h-10 rounded-full border border-[#C9C4B5] bg-[#F5F3E9] hover:bg-[#810100] text-[#1B1717] hover:text-[#EDEBDD] flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next testimonial"
                  className="w-10 h-10 rounded-full border border-[#C9C4B5] bg-[#F5F3E9] hover:bg-[#810100] text-[#1B1717] hover:text-[#EDEBDD] flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* CAROUSEL STAGE */}
        {hasTestimonials ? (
          <div>
            {/* Touch / Swipe Track */}
            <div
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="relative w-full rounded-3xl bg-[#F5F3E9] border border-[#C9C4B5] shadow-sm overflow-hidden"
            >
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {displayItems.map((item) => (
                  <div
                    key={item.id}
                    className="w-full shrink-0 p-6 sm:p-10 lg:p-12 flex flex-col justify-between"
                  >
                    <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
                      {/* Optional Customer Photograph Frame */}
                      {item.customerPhoto ? (
                        <div className="relative w-full md:w-5/12 aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden border border-[#C9C4B5] shrink-0 bg-[#EDEBDD] shadow-inner group">
                          <Image
                            src={item.customerPhoto}
                            alt={item.customerName ? `${item.customerName}'s wall installation` : "Customer wall review photo"}
                            fill
                            loading="lazy"
                            sizes="(max-width: 768px) 100vw, 380px"
                            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1717]/30 via-transparent to-transparent pointer-events-none" />
                        </div>
                      ) : (
                        <div className="hidden md:flex w-24 h-24 rounded-2xl bg-[#EDEBDD] border border-[#C9C4B5] items-center justify-center shrink-0 text-[#810100]">
                          <Quote className="w-10 h-10 opacity-70" />
                        </div>
                      )}

                      {/* Review Copy & Meta */}
                      <div className="flex-1 flex flex-col justify-between w-full">
                        <div>
                          {/* Verified Order Badge */}
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3">
                            {item.verifiedPurchase && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDEBDD] border border-[#C9C4B5] text-[10px] font-mono text-[#810100] uppercase tracking-wider font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#810100]" />
                                <span>Verified Order</span>
                              </span>
                            )}
                            {item.productTitle && (
                              <span className="text-[11px] font-mono text-[#5D5552]">
                                {item.productTitle}
                              </span>
                            )}
                          </div>

                          {/* Headline Quote */}
                          <h3 className="font-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-[#1B1717] leading-tight mb-4">
                            &ldquo;{item.reviewTitle}&rdquo;
                          </h3>

                          {/* Review Content Paragraph */}
                          <p className="font-sans text-sm sm:text-base lg:text-lg text-[#1B1717]/90 leading-relaxed font-normal whitespace-pre-line mb-6">
                            {item.reviewContent}
                          </p>
                        </div>

                        {/* Customer Signature & Date */}
                        <div className="pt-4 border-t border-[#C9C4B5]/60 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                          {(item.customerName || item.customerLocation) ? (
                            <div className="flex items-center gap-2">
                              {item.customerName && (
                                <span className="font-sans font-semibold text-[#1B1717]">
                                  {item.customerName}
                                </span>
                              )}
                              {item.customerName && item.customerLocation && (
                                <span className="text-[#C9C4B5]">•</span>
                              )}
                              {item.customerLocation && (
                                <span className="flex items-center gap-1 text-[#5D5552] font-sans">
                                  <MapPin className="w-3.5 h-3.5 text-[#810100] shrink-0" />
                                  <span>{item.customerLocation}</span>
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="font-sans text-[#5D5552] italic">Verified Collector</span>
                          )}

                          <span className="font-mono text-[11px] text-[#5D5552]">
                            {new Date(item.reviewDate).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination Dots & Navigation Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
              {/* Dots */}
              <div className="flex items-center gap-2">
                {displayItems.map((_, dotIdx) => (
                  <button
                    key={`dot-${dotIdx}`}
                    type="button"
                    onClick={() => goToSlide(dotIdx)}
                    aria-label={`Go to slide ${dotIdx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      currentIndex === dotIdx
                        ? "w-8 bg-[#810100]"
                        : "w-2 bg-[#C9C4B5] hover:bg-[#810100]/50"
                    }`}
                  />
                ))}
              </div>

              {/* Submission Modal Trigger */}
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 text-xs font-sans font-semibold text-[#810100] hover:text-[#630000] tracking-wider uppercase underline underline-offset-4 cursor-pointer transition-colors"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Share your own wall story</span>
              </button>
            </div>
          </div>
        ) : (
          /* Empty State: Invitation to submit genuine review */
          <div className="p-8 sm:p-14 rounded-3xl bg-[#F5F3E9] border border-[#C9C4B5] text-center max-w-xl mx-auto shadow-sm">
            <div className="w-14 h-14 rounded-full bg-[#EDEBDD] border border-[#C9C4B5] text-[#810100] flex items-center justify-center mx-auto mb-4">
              <MessageSquarePlus className="w-7 h-7" />
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1B1717] mb-2.5">
              Be the first to share your wall story
            </h3>
            <p className="font-sans text-sm text-[#5D5552] leading-relaxed mb-6">
              Every home brings a different light to optical acrylic. Have you installed {productTitle} in your space? Tell us how it reframes your room.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-sans font-semibold text-xs tracking-wider uppercase transition-all shadow-sm cursor-pointer"
            >
              <span>Submit a review</span>
            </button>
          </div>
        )}
      </div>

      {/* Review Submission Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B1717]/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#EDEBDD] border border-[#C9C4B5] p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            {/* Close button */}
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setFormSuccess(false);
                setFormError(null);
              }}
              className="absolute top-5 right-5 p-2 rounded-full bg-[#F5F3E9] border border-[#C9C4B5] text-[#1B1717] hover:text-[#810100] transition-colors cursor-pointer"
              aria-label="Close review dialog"
            >
              <X className="w-4 h-4" />
            </button>

            {formSuccess ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#F5F3E9] border border-[#810100]/30 text-[#810100] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#1B1717]">
                  Thank you for your story
                </h3>
                <p className="font-sans text-sm text-[#5D5552] max-w-sm mx-auto leading-relaxed">
                  Your review has been received and entered our verification queue. It will appear here once approved by our atelier team.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setFormSuccess(false);
                  }}
                  className="mt-4 px-6 py-2.5 rounded-xl bg-[#810100] text-[#EDEBDD] font-sans text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <span className="text-[10px] font-mono text-[#810100] uppercase tracking-wider font-semibold block mb-1">
                    Verified Customer Feedback
                  </span>
                  <h3 className="font-serif text-2xl font-semibold text-[#1B1717]">
                    Share your experience
                  </h3>
                  <p className="font-sans text-xs text-[#5D5552] mt-1">
                    Reflecting on {productTitle}. Reviews are manually moderated for authenticity.
                  </p>
                </div>

                {formError && (
                  <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-xs font-sans text-red-700">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-sans font-semibold text-[#1B1717] uppercase tracking-wider mb-1">
                      Headline / Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bends the afternoon light beautifully"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5] text-[#1B1717] text-sm focus:outline-none focus:ring-1 focus:ring-[#810100]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-sans font-semibold text-[#1B1717] uppercase tracking-wider mb-1">
                      Your Story / Review *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Tell us about the mounting experience, how the reflection looks, or where you placed it..."
                      value={reviewContent}
                      onChange={(e) => setReviewContent(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5] text-[#1B1717] text-sm focus:outline-none focus:ring-1 focus:ring-[#810100]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-sans font-semibold text-[#1B1717] uppercase tracking-wider mb-1">
                        Your Name (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Priya M."
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5] text-[#1B1717] text-sm focus:outline-none focus:ring-1 focus:ring-[#810100]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-sans font-semibold text-[#1B1717] uppercase tracking-wider mb-1">
                        City / Location (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Bengaluru, Karnataka"
                        value={customerLocation}
                        onChange={(e) => setCustomerLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5] text-[#1B1717] text-sm focus:outline-none focus:ring-1 focus:ring-[#810100]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-sans font-semibold text-[#1B1717] uppercase tracking-wider mb-1">
                      Photo Link (Optional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={customerPhoto}
                      onChange={(e) => setCustomerPhoto(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5] text-[#1B1717] text-sm focus:outline-none focus:ring-1 focus:ring-[#810100]"
                    />
                    <p className="text-[10px] font-sans text-[#5D5552] mt-1">
                      Link to an Instagram post, Imgur, or cloud photo of the mirror on your wall.
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={formSubmitting}
                      className="w-full py-3.5 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-sans font-semibold text-xs uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-sm"
                    >
                      {formSubmitting ? "Submitting story..." : "Submit Review for Verification"}
                    </button>
                    <p className="text-[10px] font-mono text-[#5D5552] text-center mt-2.5">
                      We never publish unverified identities or fabricate review content.
                    </p>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
