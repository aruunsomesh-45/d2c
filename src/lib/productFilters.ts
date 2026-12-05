import { ShopifyProduct } from "@/types/shopify";

export interface PriceBracket {
  id: string;
  label: string;
  min: number;
  max: number;
}

export const PRICE_BRACKETS: PriceBracket[] = [
  { id: "under-1500", label: "Under ₹1,500", min: 0, max: 1499 },
  { id: "1500-2500", label: "₹1,500 – ₹2,500", min: 1500, max: 2500 },
  { id: "2500-5000", label: "₹2,501 – ₹5,000", min: 2501, max: 5000 },
  { id: "above-5000", label: "₹5,000 & Above", min: 5001, max: Number.POSITIVE_INFINITY },
];

export interface ExtractedAttributes {
  minPrice: number;
  maxPrice: number;
  colors: string[];
  sizes: string[];
  productTypes: string[];
}

const KNOWN_COLORS = [
  "Matte Black",
  "Midnight Black",
  "Silver Chrome",
  "UV Cured Silver",
  "Buttercream White",
  "Frameless",
  "Cherry Red",
  "Frosted",
  "Tinted",
];

/**
 * Extracts normalized filterable attributes (price, color/finish, size, product type)
 * from a Shopify product's variants, title, tags, and description.
 */
export function extractProductAttributes(product: ShopifyProduct): ExtractedAttributes {
  const prices = product.variants.edges
    .map((e) => parseFloat(e.node.price.amount))
    .filter((n) => !Number.isNaN(n));

  const fallbackMin = parseFloat(product.priceRange.minVariantPrice.amount) || 0;
  const fallbackMax = product.priceRange.maxVariantPrice?.amount
    ? parseFloat(product.priceRange.maxVariantPrice.amount)
    : fallbackMin;

  const minPrice = prices.length > 0 ? Math.min(...prices) : fallbackMin;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : fallbackMax;

  const colorSet = new Set<string>();
  const sizeSet = new Set<string>();
  const typeSet = new Set<string>();

  const combinedText = [
    product.title,
    product.subtitle ?? "",
    product.description ?? "",
    product.productType ?? "",
    ...(product.tags ?? []),
    ...(product.mirrorDetails ?? []),
  ]
    .join(" ")
    .toLowerCase();

  // 1. Extract Colors / Finishes & Sizes from variants
  for (const { node: variant } of product.variants.edges) {
    if (variant.selectedOptions) {
      for (const opt of variant.selectedOptions) {
        const optName = opt.name.toLowerCase();
        const val = opt.value.trim();
        if (!val || val.toLowerCase() === "default title") continue;

        if (
          optName.includes("color") ||
          optName.includes("colour") ||
          optName.includes("finish") ||
          optName.includes("tone") ||
          optName.includes("rim")
        ) {
          colorSet.add(val);
        } else if (optName.includes("size") || optName.includes("dimension")) {
          sizeSet.add(val);
        }
      }
    }

    // Fallback: parse "12in / Matte Black" or "36 × 24 inches / UV Cured Silver"
    if (variant.title && variant.title.includes("/")) {
      const parts = variant.title.split("/").map((p) => p.trim());
      if (parts[0] && /\d/.test(parts[0])) sizeSet.add(parts[0]);
      if (parts[1]) colorSet.add(parts[1]);
    }
  }

  // Match color/finish mentions in title, tags, and description
  for (const color of KNOWN_COLORS) {
    if (combinedText.includes(color.toLowerCase())) {
      colorSet.add(color);
    }
  }

  // 2. Product type: the Shopify product type is authoritative when it is set to a real category.
  // Keyword guessing from the title and description is only a fallback for products without one.
  const shopifyType = (product.productType ?? "").trim();
  const hasShopifyType =
    shopifyType !== "" && shopifyType.toLowerCase() !== "mirror" && !shopifyType.toLowerCase().includes("made in india");
  const handleAndText = `${product.handle} ${combinedText}`;
  if (hasShopifyType) {
    typeSet.add(shopifyType);
  } else {
  if (
    handleAndText.includes("convex") ||
    handleAndText.includes("dome") ||
    handleAndText.includes("fisheye")
  ) {
    typeSet.add("Convex & Dome");
  }
  if (handleAndText.includes("beverage") || handleAndText.includes("coke")) {
    typeSet.add("Beverage Silhouette");
  }
  if (
    handleAndText.includes("wavy") ||
    handleAndText.includes("amoeba") ||
    handleAndText.includes("asymmetrical") ||
    handleAndText.includes("organic")
  ) {
    typeSet.add("Organic Wavy");
  }
  if (
    handleAndText.includes("pop-culture") ||
    handleAndText.includes("pop-art") ||
    handleAndText.includes("album") ||
    handleAndText.includes("mclovin") ||
    handleAndText.includes("damn")
  ) {
    typeSet.add("Pop-Culture");
  }
  if (
    handleAndText.includes("full-length") ||
    handleAndText.includes("full length") ||
    handleAndText.includes("floor mirror") ||
    handleAndText.includes("velvet")
  ) {
    typeSet.add("Full-Length & Floor");
  }

  if (
    product.productType &&
    !product.productType.toLowerCase().includes("made in india") &&
    typeSet.size === 0
  ) {
    typeSet.add(product.productType);
  }
  }

  if (typeSet.size === 0) {
    typeSet.add("Acrylic Wall Mirror");
  }

  // Extract sizes from product title/description if not already present
  const textForSize = `${product.title ?? ""} ${product.description ?? ""}`;
  const sizeMatches = textForSize.match(/\b\d{2}(?:\s*[x×]\s*\d{2})?\s*(?:inch(?:es)?|"|in)\b/gi);
  if (sizeMatches) {
    for (const m of sizeMatches) {
      const normalized = m.replace(/\s*(?:inch(?:es)?|in)\b/i, '"').replace(/\s+/g, "");
      sizeSet.add(normalized);
    }
  }

  return {
    minPrice,
    maxPrice,
    colors: Array.from(colorSet),
    sizes: Array.from(sizeSet),
    productTypes: Array.from(typeSet),
  };
}

/**
 * Returns a visual swatch CSS background for known mirror rim/finish colors.
 */
export function getColorSwatch(color: string): string {
  const c = color.toLowerCase();
  if (c.includes("matte black") || c.includes("midnight black")) return "#1B1717";
  if (c.includes("buttercream") || c.includes("white")) return "#F5F3E9";
  if (c.includes("cherry") || c.includes("red")) return "#810100";
  if (c.includes("silver") || c.includes("chrome")) {
    return "linear-gradient(135deg, #E5E7EB 0%, #9CA3AF 50%, #F3F4F6 100%)";
  }
  if (c.includes("frameless")) return "transparent";
  return "#C9C4B5";
}

export interface FilterState {
  selectedPriceBrackets: string[];
  minPriceInput: string;
  maxPriceInput: string;
  selectedColors: string[];
  selectedSizes: string[];
  selectedTypes: string[];
}

/**
 * True when a product passes every active filter. An empty selection never filters anything.
 * Price brackets, the custom min and max price, colours, sizes and product types are each applied independently.
 */
export function matchesFilters(attrs: ExtractedAttributes, state: FilterState): boolean {
  if (state.selectedPriceBrackets.length > 0) {
    const matchesBracket = state.selectedPriceBrackets.some((id) => {
      const b = PRICE_BRACKETS.find((item) => item.id === id);
      return b ? attrs.maxPrice >= b.min && attrs.minPrice <= b.max : false;
    });
    if (!matchesBracket) return false;
  }

  const customMin = state.minPriceInput.trim() !== "" ? parseFloat(state.minPriceInput) : null;
  const customMax = state.maxPriceInput.trim() !== "" ? parseFloat(state.maxPriceInput) : null;
  if (customMin !== null && !Number.isNaN(customMin) && attrs.maxPrice < customMin) return false;
  if (customMax !== null && !Number.isNaN(customMax) && attrs.minPrice > customMax) return false;

  if (state.selectedColors.length > 0 && !state.selectedColors.some((c) => attrs.colors.includes(c))) return false;
  if (state.selectedSizes.length > 0 && !state.selectedSizes.some((s) => attrs.sizes.includes(s))) return false;
  if (state.selectedTypes.length > 0 && !state.selectedTypes.some((t) => attrs.productTypes.includes(t))) return false;

  return true;
}
