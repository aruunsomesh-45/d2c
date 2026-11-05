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
    <div className="py-16 sm:py-24 bg-[#f8f3dd] text-[#141414] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#736e4e] hover:text-[#141414] transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO HOME</span>
          </Link>
        </div>

        {/* Collection Header */}
        <div className="border-b border-[#e5e0cb] pb-10 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fefff5] border border-[#e5e0cb] text-xs font-mono text-[#736e4e] mb-3 shadow-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[#660707]" />
            <span>CURATED SERIES</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-[#141414]">
            {title}
          </h1>
          <p className="text-[#3a392d] text-sm sm:text-base mt-3 max-w-2xl font-sans font-light">
            {subtitle}
          </p>
          <div className="mt-4 text-xs font-mono text-[#736e4e]">
            SHOWING {filtered.length} {filtered.length === 1 ? "STYLE" : "STYLES"}
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center text-[#736e4e] font-mono text-sm">
            No mirrors currently found in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
