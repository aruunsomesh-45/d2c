import { pageMetadata } from "@/lib/seo/pages";
import type { Metadata } from "next";
import { getProducts, getCollections } from "@/lib/shopify/products";
import { featuredOrder } from "@/lib/products/featuredOrder";
import { collectHeroImages } from "@/lib/heroImages";
import { getAllActiveTestimonials } from "@/lib/testimonials/testimonialService";
import { Hero } from "@/components/hero/Hero";
import { FrameSlider, DEFAULT_VIDEO_REELS } from "@/components/home/FrameSlider";
import { CollectionDiscovery } from "@/components/home/CollectionDiscovery";
import { BestsellersSection } from "@/components/home/BestsellersSection";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { ContactSection } from "@/components/home/ContactSection";
import { TestimonialMarquee } from "@/components/ui/testimonial-marquee";
import { toMarqueeItems } from "@/lib/testimonials/marquee";

export const revalidate = 60; // Next.js ISR: Revalidate every 60 seconds

export const metadata: Metadata = pageMetadata("/");

export default async function HomePage() {
  const [catalog, collections, testimonials] = await Promise.all([
    getProducts(30),
    getCollections(10),
    getAllActiveTestimonials(),
  ]);
  const products = featuredOrder(catalog);
  const heroImages = collectHeroImages(products);
  const marqueeItems = toMarqueeItems(testimonials);

  return (
    <div className="flex flex-col min-h-screen bg-[#EDEBDD] text-[#1B1717]">
      {/* SECTION 1: Hero (preloader intro + image expansion) */}
      <Hero images={heroImages} />

      {/* SECTION 2: Curated Reflections (Bestsellers Section) */}
      <BestsellersSection products={products} />

      {/* Testimonial marquee: approved customer reviews only. Hidden when there are none. */}
      {marqueeItems.length > 0 && (
        <section className="w-full border-t border-[#C9C4B5]/60 bg-[#EDEBDD] py-4 sm:py-14" aria-label="Customer reviews">
          <TestimonialMarquee items={marqueeItems} variant="default" speed={45} containerClassName="max-sm:py-0" />
        </section>
      )}

      {/* SECTION 3: Curated by Vibe & Silhouette (Collection Discovery) */}
      <CollectionDiscovery collections={collections} />

      {/* SECTION 4: Mounting Guide & Frequently Asked Questions */}
      <FaqAccordion />

      {/* SECTION 5: Studio Concierge & Custom Commission Inquiry */}
      <ContactSection />

      {/* SECTION 6: Studio reel frame slider */}
      <FrameSlider videos={DEFAULT_VIDEO_REELS} />
    </div>
  );
}
