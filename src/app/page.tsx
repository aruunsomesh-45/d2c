import { getProducts } from "@/lib/shopify/products";
import { HeroSection } from "@/components/home/HeroSection";
import { BestsellersSection } from "@/components/home/BestsellersSection";
import { BrandStory } from "@/components/home/BrandStory";
import { SeenInTheWild } from "@/components/home/SeenInTheWild";
import { FaqAccordion } from "@/components/home/FaqAccordion";

export const revalidate = 60; // Next.js ISR: Revalidate every 60 seconds

export default async function HomePage() {
  const products = await getProducts(20);

  return (
    <div className="flex flex-col min-h-screen">
      <HeroSection />
      <BestsellersSection products={products} />
      <BrandStory />
      <SeenInTheWild />
      <FaqAccordion />
    </div>
  );
}
