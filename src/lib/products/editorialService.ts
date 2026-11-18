import { getProducts, getProductByHandle } from "@/lib/shopify/products";
import { ShopifyProduct } from "@/types/shopify";
import { EditorialProduct, EditorialVariant } from "@/types/editorialProduct";

// Editorial fallback photography for mirrors with fewer than 4 images
const EDITORIAL_LIFESTYLE_ASSETS: Record<string, string[]> = {
  "black-dome-mirror": [
    "/images/hero/hero-convex-mirror.jpg",
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1600&q=85",
  ],
  "convex-mirror": [
    "/images/hero/hero-convex-mirror.jpg",
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1600&q=85",
  ],
  default: [
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1540518614846-7ede433c4ef7?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1600&q=85",
  ],
};

export async function getEditorialProduct(handleOrId: string): Promise<EditorialProduct | null> {
  const allProducts = await getProducts(30);

  // Match by handle or by ID
  let rawProduct: ShopifyProduct | null = null;

  rawProduct = allProducts.find(
    (p) =>
      p.handle.toLowerCase() === handleOrId.toLowerCase() ||
      p.id === handleOrId ||
      p.id.endsWith(`/${handleOrId}`)
  ) || null;

  if (!rawProduct) {
    rawProduct = await getProductByHandle(handleOrId);
  }

  if (!rawProduct && (handleOrId === "black-dome-mirror" || handleOrId === "convex-mirror" || handleOrId === "black-dome-mirror-matte-black")) {
    rawProduct = allProducts.find((p) => p.handle === "black-dome-mirror" || p.handle === "convex-mirror") || null;
  }

  if (!rawProduct) {
    return null;
  }

  // Parse images
  const rawImages = rawProduct.images.edges.map((e) => ({
    url: e.node.url,
    altText: e.node.altText || rawProduct!.title,
  }));

  // Ensure at least 4 images for the editorial layout
  const lifestyleBank = EDITORIAL_LIFESTYLE_ASSETS[rawProduct.handle] || EDITORIAL_LIFESTYLE_ASSETS.default;
  const mergedImages = [...rawImages];
  let fillerIdx = 0;
  while (mergedImages.length < 4) {
    mergedImages.push({
      url: lifestyleBank[fillerIdx % lifestyleBank.length],
      altText: `${rawProduct.title} editorial detail ${mergedImages.length + 1}`,
    });
    fillerIdx++;
  }

  // Parse variants
  const variants: EditorialVariant[] = rawProduct.variants.edges.map((e, idx) => {
    const v = e.node;
    const sizeOption = v.selectedOptions?.find((o) => o.name.toLowerCase() === "size")?.value;
    const titleParts = v.title.split("/");
    const parsedSize = sizeOption || titleParts[0]?.trim() || `Size ${idx + 1}`;

    return {
      id: v.id,
      title: v.title,
      size: parsedSize,
      price: Math.round(parseFloat(v.price.amount)),
      compareAtPrice: v.compareAtPrice ? Math.round(parseFloat(v.compareAtPrice.amount)) : null,
      currency: v.price.currencyCode || "INR",
      available: v.availableForSale,
    };
  });

  // Extract distinct sizes
  const sizes = variants.map((v) => ({
    label: v.size,
    variantId: v.id,
    available: v.available,
    price: v.price,
  }));

  const sellingPrice = variants.length > 0 ? variants[0].price : Math.round(parseFloat(rawProduct.priceRange.minVariantPrice.amount));
  const originalPrice = variants.length > 0 && variants[0].compareAtPrice
    ? variants[0].compareAtPrice
    : rawProduct.compareAtPriceRange
    ? Math.round(parseFloat(rawProduct.compareAtPriceRange.minVariantPrice.amount))
    : null;

  // Curate related products (3 products excluding current)
  const relatedList = allProducts
    .filter((p) => p.handle !== rawProduct!.handle && p.id !== rawProduct!.id)
    .slice(0, 3)
    .map((p) => {
      const v0 = p.variants.edges[0]?.node;
      const pSelling = v0 ? Math.round(parseFloat(v0.price.amount)) : Math.round(parseFloat(p.priceRange.minVariantPrice.amount));
      const pOrig = v0?.compareAtPrice ? Math.round(parseFloat(v0.compareAtPrice.amount)) : (p.compareAtPriceRange ? Math.round(parseFloat(p.compareAtPriceRange.minVariantPrice.amount)) : null);
      return {
        id: p.id,
        slug: p.handle,
        title: p.title,
        category: p.productType || "Contemporary Mirror",
        image: p.images.edges[0]?.node?.url || "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
        sellingPrice: pSelling,
        originalPrice: pOrig,
        currency: p.priceRange.minVariantPrice.currencyCode || "INR",
        available: p.availableForSale,
      };
    });

  // Tailored craftsmanship and maintenance details
  const garmentDetails = rawProduct.mirrorDetails && rawProduct.mirrorDetails.length > 0
    ? rawProduct.mirrorDetails
    : [
        "Cast optical-grade shatterproof virgin acrylic (3.0mm – 4.0mm sheet thickness).",
        "Computer-guided laser diamond edge beveling with 0.1mm dimensional precision.",
        "Dual-layer silver nitrate reflection coating with protective oxidation backing.",
        "Integrated 3M Command interlocking mounting kit included for zero wall damage.",
        "360-degree precision swivel standoff mounting plate for panoramic viewing angles.",
        "Engineered and hand-finished in our Bangalore design studio.",
      ];

  const washCare = rawProduct.careInstructions && rawProduct.careInstructions.length > 0
    ? rawProduct.careInstructions
    : [
        "Clean exclusively with a dry or slightly damp ultra-fine microfiber cloth.",
        "For smudges, use an ammonia-free acrylic cleaner or lukewarm water with mild soap.",
        "Never use acetone, alcohol-based glass cleaners, or abrasive scrubbing pads.",
        "Gently wipe in straight, light strokes — avoid excessive circular rubbing.",
        "Peel protective transport film only after mounting on the wall.",
      ];

  const editorialImage = mergedImages[mergedImages.length - 1] || mergedImages[0];

  return {
    id: rawProduct.id,
    slug: rawProduct.handle,
    title: rawProduct.title,
    subtitle: rawProduct.subtitle || rawProduct.productType || "Acrylic wall decor | Made in India",
    description: rawProduct.description,
    sellingPrice,
    originalPrice,
    currency: rawProduct.priceRange.minVariantPrice.currencyCode || "INR",
    images: mergedImages,
    mainImage: mergedImages[0],
    editorialImage,
    category: rawProduct.productType || "Contemporary Mirror",
    variants,
    sizes,
    stock: rawProduct.availableForSale ? 12 : 0,
    garmentDetails,
    washCare,
    relatedProducts: relatedList,
    availability: rawProduct.availableForSale,
  };
}
