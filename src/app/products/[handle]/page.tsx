import { pageCopy } from "@/lib/seo/pages";
import { MirrorGuide } from "@/components/seo/MirrorGuide";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getEditorialProduct } from "@/lib/products/editorialService";
import { EditorialGallery } from "@/components/pdp/EditorialGallery";
import { EditorialBuyBox } from "@/components/pdp/EditorialBuyBox";
import { CompleteTheLook } from "@/components/pdp/CompleteTheLook";
import { ProductReviews } from "@/components/pdp/ProductReviews";
import { breadcrumbJsonLd, jsonLdText, productJsonLd } from "@/lib/seo/schema";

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
    title: product.metaTitle || `${product.title} — juztmirrors.`,
    description: product.metaDescription || product.description,
    alternates: { canonical: `/products/${product.slug}` },
    twitter: {card:"summary_large_image",title:product.metaTitle,description:product.metaDescription,images:[product.mainImage.url]},
    openGraph: {
      url: "/products/" + product.slug,
      title: product.metaTitle || `${product.title} | Luxury Acrylic Mirror`,
      description: product.metaDescription || product.description,
      images: [
        {
          url: product.mainImage.url,
          width: 1200,
          height: 1200,
          alt: product.mainImage.altText || product.title,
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


  const productPath = `/products/${product.slug}`;
  const productSchema = productJsonLd({
    title: product.title,
    description: product.metaDescription || product.description,
    path: productPath,
    imageUrl: product.mainImage.url,
    sku: product.sku,
    price: product.sellingPrice,
    currency: product.currency,
    inStock: product.availability,
    preorder: product.isPreorder === true,
  });
  const breadcrumbSchema = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Shop", path: "/collections/all" },
    { name: product.title, path: productPath },
  ]);

  return (
    <div className="w-full bg-[#EDEBDD] text-[#1B1717] min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText([productSchema, breadcrumbSchema]) }} />
      {/* Upper Purchasing Area: Gallery (~58%) & Buy Box (~42%) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 lg:pt-10">
        <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-14">
          {/* Left Column: Asymmetric Editorial Gallery (~58% on Desktop) */}
          <div className="w-full lg:w-[58%] shrink-0">
            <EditorialGallery images={product.images} title={product.title} handle={product.slug} />
          </div>

          {/* Right Column: Sticky Product Information (~42% on Desktop) */}
          <div className="w-full lg:w-[42%] flex-1 lg:sticky lg:top-8 lg:self-start">
            <EditorialBuyBox key={product.slug} product={product} heading={pageCopy("/products/" + product.slug)?.heading} />
          </div>
        </div>
      </div>

      <MirrorGuide path={"/products/" + product.slug} />

      <ProductReviews handle={product.slug} title={product.title} />

      {/* Complete The Look: Dynamic 3-Product Grid */}
      <CompleteTheLook products={product.relatedProducts} />
    </div>
  );
}
