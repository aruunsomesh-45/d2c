import { getProducts } from "@/lib/shopify/products";
import { Hero } from "@/components/hero/Hero";
import { CollectionDiscovery } from "@/components/home/CollectionDiscovery";
import { BestsellersSection } from "@/components/home/BestsellersSection";
import { RoomTransformation } from "@/components/home/RoomTransformation";
import { PersonalisationFeature } from "@/components/home/PersonalisationFeature";
import { TrustConfidence } from "@/components/home/TrustConfidence";
import { SeenInTheWild } from "@/components/home/SeenInTheWild";
import { BlogPreview } from "@/components/home/BlogPreview";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { ContactSection } from "@/components/home/ContactSection";
import { ClosingBand } from "@/components/cta/ClosingBand";

export const revalidate = 60; // Next.js ISR: Revalidate every 60 seconds

export default async function HomePage() {
  const products = await getProducts(30);

  return (
    <div className="flex flex-col min-h-screen bg-[#EDEBDD] text-[#1B1717]">
      {/* SECTION 3: Hero */}
      <Hero />

      {/* SECTION 4: Collection Discovery / Category Navigation */}
      <CollectionDiscovery />

      {/* SECTION 5: Existing Product Section (LOCKED - Untouched) */}
      <BestsellersSection products={products} />

      {/* SECTION 6: Room Transformation / Lifestyle Editorial */}
      <RoomTransformation />

      {/* SECTION 7: Personalisation / Themed Collection Feature */}
      <PersonalisationFeature />

      {/* SECTION 8: Trust and Product Confidence */}
      <TrustConfidence />

      {/* Mounting Guide & Frequently Asked Questions */}
      <FaqAccordion />

      {/* SECTION 9: Customer Rooms / Social Proof */}
      <SeenInTheWild />

      {/* SECTION 10: Editorial / Blog Preview */}
      <BlogPreview />

      {/* Studio Concierge & Custom Commission Inquiry */}
      <ContactSection />

      {/* SECTION 11: Closing CTA Band */}
      <ClosingBand />
    </div>
  );
}
