import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getEditorialProduct } from "@/lib/products/editorialService";
import { EditorialGallery } from "@/components/pdp/EditorialGallery";
import { EditorialBuyBox } from "@/components/pdp/EditorialBuyBox";
import { EditorialFullWidthBanner } from "@/components/pdp/EditorialFullWidthBanner";
import { CompleteTheLook } from "@/components/pdp/CompleteTheLook";

interface ProductPageProps {
  params: Promise<{ handle: string }>;
}

export const revalidate = 60;

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { handle } = await params;
  const product = await getEditorialProduct(handle);

  if (!product) {
    return {
      title: "Product Not Found | juztmirrors.",
    };
  }

  return {
    title: `${product.title} — juztmirrors.`,
    description: product.description,
    openGraph: {
      title: `${product.title} | Luxury Acrylic Mirror`,
      description: product.description,
      images: [
        {
          url: product.mainImage.url,
          width: 1200,
          height: 1200,
          alt: product.title,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { handle } = await params;
  const product = await getEditorialProduct(handle);

  if (!product) {
    notFound();
  }

  return (
    <div className="w-full bg-[#07080A] text-[#EDEBDD] min-h-screen">
      {/* Upper Purchasing Area: Gallery (~58%) & Buy Box (~42%) */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-8 lg:pt-10">
        <div className="flex flex-col lg:flex-row items-start gap-6 sm:gap-10 lg:gap-14">
          {/* Left Column: Asymmetric Editorial Gallery (~58% on Desktop) */}
          <div className="w-full lg:w-[58%] shrink-0">
            <EditorialGallery images={product.images} title={product.title} />
          </div>

          {/* Right Column: Sticky Product Information (~42% on Desktop) */}
          <div className="w-full lg:w-[42%] flex-1">
            <EditorialBuyBox product={product} />
          </div>
        </div>
      </div>

      {/* Full-Width Lifestyle / Editorial Image */}
      <EditorialFullWidthBanner
        imageUrl={product.editorialImage.url}
        altText={product.editorialImage.altText || `${product.title} editorial banner`}
      />

      {/* Complete The Look: Dynamic 3-Product Grid */}
      <CompleteTheLook products={product.relatedProducts} />
    </div>
  );
}
