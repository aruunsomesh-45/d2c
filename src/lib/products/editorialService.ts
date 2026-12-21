import { getProducts, getProductByHandle } from "@/lib/shopify/products";
import { storeDetails } from "./storeDetails";
import { ShopifyProduct } from "@/types/shopify";
import { EditorialProduct, EditorialVariant } from "@/types/editorialProduct";
import { getProductPageSpec } from "./productPageSpecs";

// Fallback photography using local studio assets when a Shopify product has fewer than 5 images
const EDITORIAL_LIFESTYLE_ASSETS: Record<string, string[]> = {
  "black-dome-mirror": [
    "/images/hero/hero-convex-mirror.jpg",
    "/images/editorial-black.jpg",
    "/images/collections/convex-selfie.jpg",
    "/images/hero-bg.jpg",
    "/images/editorial-red.jpg",
  ],
  "convex-mirror": [
    "/images/hero/hero-convex-mirror.jpg",
    "/images/collections/convex-selfie.jpg",
    "/images/hero/hero-convex-bookstore.jpg",
    "/images/editorial-black.jpg",
    "/images/hero-bg.jpg",
  ],
  default: [
    "/images/hero/hero-convex-mirror.jpg",
    "/images/editorial-red.jpg",
    "/images/editorial-black.jpg",
    "/images/cool-people-live-here.jpg",
    "/images/collections/convex-selfie.jpg",
  ],
};

// Crops used when a slot repeats one of the product's own photos. Each repeat is zoomed and
// framed differently, so it reads as a new detail shot instead of a duplicate.
const SLOT_ZOOMS = [1, 1.25, 1.4, 1.15, 1.3];
const SLOT_FOCUS = ["50% 50%", "25% 35%", "75% 65%", "50% 20%", "20% 75%"];

type GallerySource = { url: string; altText: string };

/**
 * Returns exactly 5 gallery slots. Uses the product's own photos first; if there are fewer than 5,
 * repeats them with a zoom and crop. Only a product with no photos at all uses the generic fallback.
 */
function fillGallerySlots(own: GallerySource[], title: string): EditorialProduct["images"] {
  if (own.length >= 5) return own.map((img) => ({ ...img }));

  if (own.length === 0) {
    const bank = EDITORIAL_LIFESTYLE_ASSETS.default;
    return Array.from({ length: 5 }, (_, i) => ({
      url: bank[i % bank.length],
      altText: `${title} editorial detail ${i + 1}`,
    }));
  }

  const slots: EditorialProduct["images"] = own.map((img) => ({ ...img, zoom: 1, focus: "50% 50%" }));
  while (slots.length < 5) {
    const k = slots.length;
    const src = own[k % own.length];
    slots.push({
      url: src.url,
      altText: `${title} detail view ${k + 1}`,
      zoom: SLOT_ZOOMS[k % SLOT_ZOOMS.length],
      focus: SLOT_FOCUS[k % SLOT_FOCUS.length],
    });
  }
  return slots;
}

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

  // The editorial layout needs 5 slots (1 main + 4 supporting). Missing slots are filled with
  // zoomed, re-cropped copies of the product's OWN photos, never with unrelated stock images.
  const mergedImages = fillGallerySlots(rawImages, rawProduct.title);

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
      price: parseFloat(v.price.amount),
      compareAtPrice:
        v.compareAtPrice && parseFloat(v.compareAtPrice.amount) > 0
          ? parseFloat(v.compareAtPrice.amount)
          : null,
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

  const sellingPrice = variants.length > 0 ? variants[0].price : parseFloat(rawProduct.priceRange.minVariantPrice.amount);
  const originalPrice =
    variants.length > 0 && variants[0].compareAtPrice
      ? variants[0].compareAtPrice
      : rawProduct.compareAtPriceRange &&
        parseFloat(rawProduct.compareAtPriceRange.minVariantPrice.amount) > 0
      ? parseFloat(rawProduct.compareAtPriceRange.minVariantPrice.amount)
      : null;

  // Curate related products (3 products excluding current)
  const relatedList = allProducts
    .filter((p) => p.handle !== rawProduct!.handle && p.id !== rawProduct!.id)
    .slice(0, 3)
    .map((p) => {
      const v0 = p.variants.edges[0]?.node;
      const pSelling = v0 ? parseFloat(v0.price.amount) : parseFloat(p.priceRange.minVariantPrice.amount);
      const pOrig = v0?.compareAtPrice ? parseFloat(v0.compareAtPrice.amount) : (p.compareAtPriceRange ? parseFloat(p.compareAtPriceRange.minVariantPrice.amount) : null);
      return {
        id: p.id,
        slug: p.handle,
        title: p.title,
        category: p.productType || "Contemporary Mirror",
        image: p.images.edges[0]?.node?.url || "/images/hero/hero-convex-mirror.jpg",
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
        "Cut and finished in our Chennai studio.",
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

  const spec = getProductPageSpec(rawProduct.handle);
  const isPriceTba =
    sellingPrice <= 0 ||
    Boolean(spec?.isPriceTba) ||
    Boolean(rawProduct.tags?.includes("Price TBA"));

  // The landscape banner shows the product's own photo, not a filler slot.
  const editorialImage = rawImages[1] || rawImages[0] || mergedImages[0];

  // Shopify's plain description flattens rich text into one line. The seven
  // studio templates already render the specifications below the buy button.
  const storeCopy = rawProduct.description?.trim() || "";
  const template = spec && /\bProduct details\s+Collection:\s+.+?\s+SKU:\s*\S+\s+In the box:/i.exec(storeCopy.replace(/\s+/g, " "));
  const details = storeDetails(rawProduct.descriptionHtml);
  const storeIntro = details.intro?.join(" ") || (template ? template.input.slice(0, template.index).trim() : storeCopy);
  const intro = rawProduct.handle === "instagram-custom-mirror"
    ? storeIntro.replace(/\bquote\b/gi, "caption") : storeIntro;
  const editorialCopy = spec ? spec.shortDescription + " " + spec.designStory : "";
  const useEditorial = !intro || intro.replace(/\s+/g, " ") === editorialCopy ||
    (spec?.handle === "classic-convex-mirror" && intro === editorialCopy.slice(1));
  const description = useEditorial ? editorialCopy : intro;
  const split = details.intro?.[0]?.length && details.intro.length > 1
    ? details.intro[0].length : template ? intro.search(/(?<=[.!?])\s+/) : -1;

  return {
    id: rawProduct.id,
    slug: rawProduct.handle,
    title: rawProduct.title,
    subtitle: details.collection || spec?.collection || rawProduct.subtitle || rawProduct.productType || "Acrylic wall decor | Made in India",
    description,
    shortDescription: useEditorial ? spec?.shortDescription : split > 0 ? intro.slice(0, split) : intro,
    designStory: useEditorial ? spec?.designStory : split > 0 ? intro.slice(split).trim() : undefined,
    sku: details.sku || spec?.sku,
    isPriceTba,
    isPreorder: (rawProduct.tags ?? []).some((t) => t.trim().toLowerCase() === "preorder"),
    metaTitle: rawProduct.seo?.title?.trim() || rawProduct.title,
    metaDescription: rawProduct.seo?.description?.trim() || description || spec?.metaDescription,
    sellingPrice,
    originalPrice,
    currency: rawProduct.priceRange.minVariantPrice.currencyCode || "INR",
    images: mergedImages.map((img, i) =>
      i === 0 && spec?.imageAltText ? { ...img, altText: spec.imageAltText } : img
    ),
    mainImage: spec?.imageAltText
      ? { ...mergedImages[0], altText: spec.imageAltText }
      : mergedImages[0],
    editorialImage,
    category: details.collection || spec?.collection || rawProduct.productType || "Contemporary Mirror",
    variants,
    sizes,
    stock: rawProduct.availableForSale ? 12 : 0,
    garmentDetails,
    washCare,
    inTheBox: details.box ? [details.box] : spec?.inTheBox,
    dimensionsText: details.dimensions || spec?.dimensions,
    materialText: details.material || spec?.material,
    finishText: details.finish || spec?.finish,
    customInputLabel: spec?.customInputLabel,
    customInputPlaceholder: spec?.customInputPlaceholder,
    customMirrorSpec: spec?.customMirrorSpec,
    shippingNote: details.shipping || spec?.shippingNote,
    returnsNote: details.shipping ? undefined : spec?.returnsNote,
    mountingCare: details.care || spec?.mountingCare,
    relatedProducts: relatedList,
    availability: rawProduct.availableForSale,
  };
}
