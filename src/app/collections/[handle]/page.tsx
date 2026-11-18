import { notFound } from "next/navigation";
import { getProducts } from "@/lib/shopify/products";
import { ProductCard } from "@/components/cards/ProductCard";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

interface CollectionPageProps {
  params: Promise<{ handle: string }>;
}

export const revalidate = 60;

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { handle } = await params;
  const allProducts = await getProducts(30);

  let filtered = allProducts;
  let title = "All Mirrors";
  let subtitle = "The full catalog of handcrafted shatterproof acrylic mirrors and contemporary wall art.";

  if (handle === "convex-selfie") {
    filtered = allProducts.filter(
      (p) => p.handle.includes("convex") || p.productType?.toLowerCase().includes("convex")
    );
    title = "Convex & Selfie Mirrors";
    subtitle = "Panoramic curved reflective mirrors engineered for creative selfie aesthetics and modern spaces.";
  } else if (handle === "beverage-silhouettes") {
    filtered = allProducts.filter(
      (p) => p.handle.includes("coke") || p.productType?.toLowerCase().includes("beverage")
    );
    title = "Beverage Silhouette Pop Art";
    subtitle = "Iconic beverage can contours laser-cut from high-gloss 3mm reflective cast acrylic.";
  } else if (handle === "organic-wavy") {
    filtered = allProducts.filter(
      (p) => p.handle.includes("wavy") || p.handle.includes("amoeba") || p.handle.includes("squiggly")
    );
    title = "Organic Wavy & Sculptural";
    subtitle = "Fluid asymmetrical undulating mirrors designed to soften modern interior walls.";
  } else if (handle === "pop-culture") {
    filtered = allProducts.filter(
      (p) => p.handle.includes("damn") || p.handle.includes("mclovin") || p.productType?.toLowerCase().includes("pop")
    );
    title = "Pop-Culture & Music Icons";
    subtitle = "Tribute mirrors honoring celebrated album art, cult cinema, and modern design icons.";
  } else if (handle !== "all") {
    // Custom handle
    title = handle.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }

  return (
    <div className="py-10 sm:py-20 lg:py-24 bg-[#07080A] text-[#EDEBDD] min-h-screen">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 sm:mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/10 text-xs font-sans text-neutral-300 hover:text-[#FFC928] hover:border-[#FFC928]/40 transition-colors font-medium tracking-wider uppercase shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO HOME</span>
          </Link>
        </div>

        {/* Collection Header */}
        <div className="border-b border-white/10 pb-8 sm:pb-10 mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-[#FFC928]/40 text-[11px] sm:text-xs font-sans text-[#FFC928] mb-3 shadow-xs font-medium tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
            <span>CURATED SERIES</span>
          </div>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-normal tracking-tight text-[#EDEBDD]">
            {title}
          </h1>
          <p className="text-[#EDEBDD]/80 text-xs sm:text-sm md:text-base mt-2 sm:mt-3 max-w-2xl font-sans font-normal">
            {subtitle}
          </p>
          <div className="mt-3 sm:mt-4 text-[11px] sm:text-xs font-sans text-[#FFC928] font-medium tracking-wider uppercase">
            SHOWING {filtered.length} {filtered.length === 1 ? "STYLE" : "STYLES"}
          </div>
        </div>

        {/* Product Grid: 1-column layout on mobile, responsive on tablet/desktop */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center text-neutral-400 font-sans text-sm font-normal">
            No mirrors currently found in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-6 lg:gap-8">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
