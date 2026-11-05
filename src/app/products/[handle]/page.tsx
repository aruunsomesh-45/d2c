import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductByHandle, getProducts } from "@/lib/shopify/products";
import { ProductGallery } from "@/components/product/ProductGallery";
import { VariantSelector } from "@/components/product/VariantSelector";
import { ProductCard } from "@/components/cards/ProductCard";
import { ArrowLeft, Sparkles, Shield, Wrench, Package } from "lucide-react";

interface ProductPageProps {
  params: Promise<{ handle: string }>;
}

export const revalidate = 60;

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) {
    notFound();
  }

  const allProducts = await getProducts(10);
  const relatedProducts = allProducts.filter((p) => p.handle !== handle).slice(0, 3);
  const images = product.images.edges.map((e) => e.node);

  return (
    <div className="py-12 sm:py-20 bg-[#f8f3dd] text-[#141414] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/collections/all"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#736e4e] hover:text-[#141414] transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO ALL MIRRORS</span>
          </Link>

          <span className="text-xs font-mono text-[#736e4e] hidden sm:inline">
            SKU: JZM-{handle.toUpperCase().slice(0, 8)}
          </span>
        </div>

        {/* Product Main Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Gallery Canvas (7 cols on desktop) */}
          <div className="lg:col-span-7">
            <ProductGallery images={images} title={product.title} />
          </div>

          {/* Details & Buy Box (5 cols on desktop) */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              {/* Product Type / Collection Tag */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fefff5] border border-[#e5e0cb] text-[11px] font-mono text-[#736e4e] mb-3 shadow-xs font-medium">
                <Sparkles className="w-3 h-3 text-[#660707]" />
                <span>{product.productType || "Contemporary Mirror"}</span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-[#141414] leading-tight">
                {product.title}
              </h1>

              {/* Short Description */}
              <p className="mt-4 text-sm text-[#3a392d] font-sans leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Interactive Selector & Cart / Checkout */}
            <VariantSelector product={product} />

            {/* Craftsmanship & Shipping Accordions */}
            <div className="border-t border-[#e5e0cb] pt-6 space-y-4">
              <div className="bg-[#fefff5] p-4 rounded-xl border border-[#e5e0cb] shadow-xs">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#141414] font-bold mb-2">
                  <Shield className="w-4 h-4 text-[#660707]" />
                  <span>Materials & Build Quality</span>
                </div>
                <p className="text-xs text-[#736e4e] leading-relaxed font-sans">
                  Fabricated with 3.0mm – 4.0mm optical cast shatterproof acrylic sheet. Laser-cut diamond rounded edges prevent snags. UV-cured backing prevents silvering oxidation over time.
                </p>
              </div>

              <div className="bg-[#fefff5] p-4 rounded-xl border border-[#e5e0cb] shadow-xs">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#141414] font-bold mb-2">
                  <Wrench className="w-4 h-4 text-[#736e4e]" />
                  <span>Mounting Kit Included</span>
                </div>
                <p className="text-xs text-[#736e4e] leading-relaxed font-sans">
                  Includes heavy-duty 3M Command interlocking strips for non-destructive wall installation without drilling. Swivel cleat brackets included for convex formats.
                </p>
              </div>

              <div className="bg-[#fefff5] p-4 rounded-xl border border-[#e5e0cb] shadow-xs">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#141414] font-bold mb-2">
                  <Package className="w-4 h-4 text-[#141414]" />
                  <span>Packaging & Transit Guarantee</span>
                </div>
                <p className="text-xs text-[#736e4e] leading-relaxed font-sans">
                  Protected with peel-off protective films, custom edge bumpers, and wood reinforcement. 100% free immediate replacement if damaged in transit.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Mirrors */}
        {relatedProducts.length > 0 && (
          <div className="mt-28 border-t border-[#e5e0cb] pt-16">
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#141414] mb-8">
              Complete Your Space<span className="text-[#660707]">.</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
