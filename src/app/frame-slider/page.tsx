import { getProducts } from "@/lib/shopify/products";
import { collectHeroImages } from "@/lib/heroImages";
import { FrameSlider } from "@/components/home/FrameSlider";

const FALLBACK_IMAGES = [
  "/images/hero-bg.jpg",
  "/images/editorial-black.jpg",
  "/images/editorial-red.jpg",
  "/images/cool-people-live-here.jpg",
  "/images/editorial-black.jpg",
  "/images/editorial-red.jpg",
];

export default async function FrameSliderPage() {
  let images: string[] = [];
  try {
    const products = await getProducts(12);
    images = collectHeroImages(products).slice(0, 6);
  } catch {
    images = [];
  }

  while (images.length < 6) {
    images.push(FALLBACK_IMAGES[images.length % FALLBACK_IMAGES.length]);
  }

  return <FrameSlider images={images} />;
}
