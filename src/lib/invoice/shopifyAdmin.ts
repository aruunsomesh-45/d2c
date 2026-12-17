import { withAdminToken } from "../shopify/adminToken";
/**
 * Server-Side Shopify Admin API Client
 * Used exclusively on server routes for authorized order retrieval and webhook processing.
 */

export interface ShopifyAdminOrder {
  test?: boolean;
  note?: string | null;
  id: number | string;
  name: string; // e.g. "#1048"
  order_number: number;
  email: string;
  phone?: string;
  financial_status: "paid" | "pending" | "authorized" | "partially_refunded" | "refunded" | "voided";
  fulfillment_status?: string;
  cancelled_at?: string | null;
  created_at: string;
  processed_at?: string;
  currency: string;
  subtotal_price: string;
  total_discounts: string;
  total_tax: string;
  total_price: string;
  total_shipping_price_set?: {
    shop_money?: { amount: string; currency_code: string };
  };
  customer?: {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
  };
  billing_address?: {
    first_name?: string;
    last_name?: string;
    company?: string;
    address1: string;
    address2?: string;
    city: string;
    province: string; // State
    province_code: string;
    zip: string;
    country: string;
    phone?: string;
  };
  shipping_address?: {
    first_name?: string;
    last_name?: string;
    company?: string;
    address1: string;
    address2?: string;
    city: string;
    province: string;
    province_code: string;
    zip: string;
    country: string;
    phone?: string;
  };
  line_items: Array<{
    id: number | string;
    title: string;
    variant_title?: string;
    properties?: { name: string; value: string }[];
    sku?: string;
    quantity: number;
    current_quantity?: number;
    fulfillable_quantity?: number;
    requires_shipping?: boolean;
    grams?: number;
    price: string;
    total_discount: string;
    product_id?: number | string;
  }>;
  payment_gateway_names?: string[];
  note_attributes?: Array<{ name: string; value: string }>;
  client_details?: {
    user_agent?: string;
  };
  transactions?: Array<{
    id: number | string;
    gateway: string;
    amount: string;
    kind: string;
    status: string;
    receipt?: {
      razorpay_payment_id?: string;
    };
    authorization?: string;
  }>;
}

const SHOPIFY_STORE_DOMAIN =
  process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || "qwqrk9-d0.myshopify.com";
const API_VERSION = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || "2024-01";

export async function fetchShopifyAdminOrder(orderId: string | number): Promise<ShopifyAdminOrder | null> {
  const cleanId = String(orderId).replace(/\D/g, "");
  if (!cleanId) return null;

  const url = `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${API_VERSION}/orders/${cleanId}.json`;

  try {
    const res = await withAdminToken(SHOPIFY_STORE_DOMAIN, fetch, token => fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": token,
      },
      cache: "no-store",
      redirect: "error",
    }));

    if (!res.ok) {
      console.error(`Shopify Admin API responded with HTTP ${res.status}: ${res.statusText}`);
      return null;
    }

    const data = await res.json();
    return data.order as ShopifyAdminOrder;
  } catch (error) {
    console.error(`Failed to fetch order ${cleanId} from Shopify Admin API:`, error);
    return null;
  }
}
