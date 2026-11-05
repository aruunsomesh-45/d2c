import { getProducts } from "@/lib/shopify/products";
import { VanteHero } from "@/components/home/VanteHero";
import { ConvexAcrylicShowcase } from "@/components/home/ConvexAcrylicShowcase";
import { BestsellersSection } from "@/components/home/BestsellersSection";
import { BrandStory } from "@/components/home/BrandStory";
import { SeenInTheWild } from "@/components/home/SeenInTheWild";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { ContactSection } from "@/components/home/ContactSection";

export const revalidate = 60; // Next.js ISR: Revalidate every 60 seconds

export default async function HomePage() {
  const products = await getProducts(30);

  return (
    <div className="flex flex-col min-h-screen bg-[#f8f3dd] text-[#141414]">
      {/* 3D Vante Video Ribbon Scroll Hero */}
      <VanteHero />

      {/* Editorial Dual Category Showcase: Convex (Left) vs Acrylic (Right) */}
      <ConvexAcrylicShowcase />

      {/* Complete Product Collection & Bestsellers */}
      <BestsellersSection products={products} />

      {/* Brand Craftsmanship & Material Comparison */}
      <BrandStory />

      {/* Community Gallery & Customer Reviews */}
      <SeenInTheWild />

      {/* Mounting Guide & Frequently Asked Questions */}
      <FaqAccordion />

      {/* Studio Concierge & Custom Commission Inquiry */}
      <ContactSection />
    </div>
  );
}
