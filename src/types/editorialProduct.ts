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
  sellingPrice: number;
  originalPrice: number | null;
  currency: string;
  images: {
    url: string;
    altText: string;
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
