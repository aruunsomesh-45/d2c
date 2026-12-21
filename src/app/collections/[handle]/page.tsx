import { pageCopy, pageMetadata } from "@/lib/seo/pages";
import { MirrorGuide } from "@/components/seo/MirrorGuide";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProducts, getCollections, getCollectionProducts } from "@/lib/shopify/products";
import { CollectionCatalog } from "@/components/collections/CollectionCatalog";
import { collectionOrder, featuredOrder } from "@/lib/products/featuredOrder";
import { CollectionHeaderImage } from "@/components/collections/CollectionHeaderImage";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface CollectionPageProps {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}

export const revalidate = 60;

const FALLBACK_TABS = [
  { handle: "all", label: "All Mirrors" },
  { handle: "convex-selfie", label: "Convex" },
  { handle: "on-repeat-artist-edition", label: "Artist Edition" },
  { handle: "the-custom-edit", label: "Custom Mirrors" },
  { handle: "beverage-silhouettes", label: "Diet Coke" },
];

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { handle: rawHandle } = await params;
  const handle = decodeURIComponent(rawHandle || "").trim().toLowerCase().replace(/\s+/g, "-");
  const path = "/collections/" + handle;
  if (handle === "all") return pageMetadata(path);
  const collection = await getCollectionProducts(handle);
  if (pageCopy(path)) return pageMetadata(path, collection.seo);
  return pageMetadata(path,{title:(collection.title || "Mirrors")+" | JuztMirrors",description:collection.description});
}

export default async function CollectionPage({ params, searchParams }: CollectionPageProps) {
  const { handle: rawHandle } = await params;
  const decoded = decodeURIComponent(rawHandle || "").trim().toLowerCase();
  const handle = decoded.replace(/\s+/g, "-");

  const liveCollections = await getCollections(10);
  const collectionTabs =
    liveCollections.length > 0
      ? [
          { handle: "all", label: "All Mirrors" },
          ...liveCollections.map((c) => ({ handle: c.handle, label: c.title })),
        ]
      : FALLBACK_TABS;

  let filtered: Awaited<ReturnType<typeof getProducts>> = [];
  let title = "All Mirrors";
  let subtitle = "The full catalog of handcrafted shatterproof acrylic mirrors and contemporary wall art.";
  let collectionImage: { url: string; altText: string | null } | null = null;

  if (handle === "all") {
    const { q } = await searchParams;
    const term = typeof q === "string" ? q.trim().slice(0, 80) : "";
    const words = term.match(/[\p{L}\p{N}]+/gu)?.slice(0, 10) ?? [];
    filtered = await getProducts(30, words.map(word => "title:" + word + "*").join(" AND "));
    if (words.length) {
      title = "Results for “" + term + "”";
      subtitle = filtered.length ? "Select a mirror to see details." : "No matches. Try another search or browse all mirrors.";
    }
  } else {
    // Products, title, description, and image come straight from Shopify.
    let collection = await getCollectionProducts(handle);
    // If not found with hyphenated handle, attempt raw decoded query as fallback
    if (collection.products.length === 0 && handle !== decoded) {
      const altCollection = await getCollectionProducts(decoded);
      if (altCollection.products.length > 0) {
        collection = altCollection;
      }
    }

    if (
      collection.products.length === 0 &&
      !collectionTabs.some((t) => t.handle === handle || t.handle === decoded)
    ) {
      notFound();
    }
    filtered = collection.products;
    title = collection.title;
    subtitle = collection.description?.trim() ? collection.description : subtitle;
    collectionImage = collection.image;
  }

  const path = "/collections/" + handle;
  const copy = pageCopy(path);
  const browsing = handle !== "all" || title === "All Mirrors";
  if (browsing && copy && "intro" in copy && typeof copy.intro === "string") {
    title = copy.heading;
    if (handle === "all" || subtitle.startsWith("The full catalog")) subtitle = copy.intro;
  }

  return (
    <div className="py-10 sm:py-16 lg:py-20 bg-[#EDEBDD] text-[#1B1717] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 sm:mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5] text-xs font-sans text-[#1B1717] hover:text-[#810100] hover:border-[#810100] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#810100] transition-[color,border-color] duration-200 font-medium tracking-wider uppercase shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO HOME</span>
          </Link>
        </div>

        {/* Collection Header */}
        <div className="border-b border-[#C9C4B5] pb-8 sm:pb-10 mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-normal tracking-tight text-[#1B1717]">
              {title}
            </h1>
            <p className="text-[#5D5552] text-xs sm:text-sm md:text-base mt-2 sm:mt-3 max-w-2xl font-sans font-normal leading-relaxed">
              {subtitle}
            </p>
            <div className="mt-3 sm:mt-4 text-[11px] sm:text-xs font-sans text-[#810100] font-semibold tracking-wider uppercase">
              SHOWING {filtered.length} {filtered.length === 1 ? "PIECE" : "PIECES"}
            </div>
          </div>

          {handle !== "all" && (
            <CollectionHeaderImage
              src={collectionImage?.url}
              alt={collectionImage?.altText || title}
              handle={handle}
            />
          )}
        </div>

        {/* Collection Category Switcher (Brand Palette Switch) */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-4 scrollbar-none mb-8 sm:mb-10">
          {collectionOrder(collectionTabs).map((tab) => {
            const isActive = handle === tab.handle;
            return (
              <Link
                key={tab.handle}
                href={`/collections/${tab.handle}`}
                className={`px-4 py-2 rounded-full text-xs font-sans font-semibold tracking-wider uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#810100] transition-[background-color,color,border-color,box-shadow] duration-200 shrink-0 border ${
                  isActive
                    ? "bg-[#810100] text-[#EDEBDD] border-[#810100] shadow-sm"
                    : "bg-[#F5F3E9] text-[#1B1717] border-[#C9C4B5] hover:bg-[#630000] hover:text-[#EDEBDD] hover:border-[#630000]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        {/* Filter Sidebar + Product Grid */}
        <CollectionCatalog products={featuredOrder(filtered)} />
        {browsing && <MirrorGuide path={path} />}
      </div>
    </div>
  );
}
