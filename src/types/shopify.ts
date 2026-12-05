export interface ShopifyImage {
  url: string;
  altText: string | null;
  width?: number;
  height?: number;
}

export interface MoneyV2 {
  amount: string;
  currencyCode: string;
}

export interface ShopifyVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions?: {
    name: string;
    value: string;
  }[];
  price: MoneyV2;
  compareAtPrice?: MoneyV2 | null;
  image?: ShopifyImage | null;
}

export interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  description: string;
  descriptionHtml?: string;
  availableForSale: boolean;
  productType?: string;
  subtitle?: string;
  mirrorDetails?: string[];
  careInstructions?: string[];
  tags?: string[];
  priceRange: {
    minVariantPrice: MoneyV2;
    maxVariantPrice?: MoneyV2;
  };
  compareAtPriceRange?: {
    minVariantPrice: MoneyV2;
  } | null;
  images: {
    edges: {
      node: ShopifyImage;
    }[];
  };
  variants: {
    edges: {
      node: ShopifyVariant;
    }[];
  };
}

export interface ShopifyCartLine {
  id: string;
  quantity: number;
  cost: {
    totalAmount: MoneyV2;
  };
  merchandise: {
    id: string;
    title: string;
    product: {
      id: string;
      title: string;
      handle: string;
      images: {
        edges: {
          node: ShopifyImage;
        }[];
      };
    };
    price: MoneyV2;
    image?: ShopifyImage | null;
  };
}

export interface ShopifyCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: MoneyV2;
    totalAmount: MoneyV2;
    totalTaxAmount?: MoneyV2 | null;
  };
  lines: {
    edges: {
      node: ShopifyCartLine;
    }[];
  };
}

export interface CartItem {
  variantId: string;
  productId: string;
  title: string;
  variantTitle?: string;
  handle: string;
  quantity: number;
  price: number;
  currency: string;
  imageUrl: string;
  lineId?: string;
  /** Pre-order product: only a 40% deposit is paid now. */
  preorder?: boolean;
}
