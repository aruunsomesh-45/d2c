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
    <div className="py-16 sm:py-24 bg-neutral-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO HOME</span>
          </Link>
        </div>

        {/* Collection Header */}
        <div className="border-b border-neutral-800 pb-10 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-mono text-amber-400 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CURATED SERIES</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-white">
            {title}
          </h1>
          <p className="text-neutral-400 text-sm sm:text-base mt-3 max-w-2xl font-sans font-light">
            {subtitle}
          </p>
          <div className="mt-4 text-xs font-mono text-neutral-500">
            SHOWING {filtered.length} {filtered.length === 1 ? "STYLE" : "STYLES"}
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center text-neutral-500 font-mono text-sm">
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
