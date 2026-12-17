export interface EditorialVariant {
  id: string;
  title: string;
  size: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  available: boolean;
  sku?: string;
}

export interface EditorialProduct {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  shortDescription?: string;
  designStory?: string;
  sku?: string;
  isPriceTba?: boolean;
  /** Tagged "preorder" in Shopify: a 40% deposit is paid now and the balance before shipping. */
  isPreorder?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  sellingPrice: number;
  originalPrice: number | null;
  currency: string;
  images: {
    url: string;
    altText: string;
    /** Crop applied when the slot reuses one of the product's own photos (1 = full frame). */
    zoom?: number;
    /** object-position for the crop, e.g. "30% 40%". */
    focus?: string;
  }[];
  mainImage: {
    url: string;
    altText: string;
  };
  editorialImage: {
    url: string;
    altText: string;
  };
  category: string;
  variants: EditorialVariant[];
  sizes: {
    label: string;
    variantId: string;
    available: boolean;
    price: number;
  }[];
  stock: number;
  garmentDetails: string[];
  washCare: string[];
  inTheBox?: string[];
  dimensionsText?: string;
  materialText?: string;
  finishText?: string;
  customInputLabel?: string;
  customInputPlaceholder?: string;
  customMirrorSpec?: {
    frameWidthIn: number;
    frameHeightIn: number;
    printableWidthIn: number;
    printableHeightIn: number;
  };
  shippingNote?: string;
  returnsNote?: string;
  mountingCare?: string;
  relatedProducts: {
    id: string;
    slug: string;
    title: string;
    category: string;
    image: string;
    sellingPrice: number;
    originalPrice: number | null;
    currency: string;
    available: boolean;
  }[];
  availability: boolean;
}
