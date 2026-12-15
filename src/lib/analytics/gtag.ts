export interface GA4Item {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  price: number;
  quantity: number;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function pushDataLayer(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event, ...params });
}

export function trackPageView(url: string, title?: string) {
  pushDataLayer("page_view", {
    page_location: url,
    page_title: title ?? (typeof document !== "undefined" ? document.title : ""),
  });
}

export function trackViewItemList(listName: string, items: GA4Item[]) {
  pushDataLayer("view_item_list", {
    ecommerce: { item_list_name: listName, items },
  });
}

export function trackSelectItem(listName: string, item: GA4Item) {
  pushDataLayer("select_item", {
    ecommerce: { item_list_name: listName, items: [item] },
  });
}

export function trackViewItem(item: GA4Item) {
  pushDataLayer("view_item", {
    ecommerce: { currency: "INR", value: item.price * item.quantity, items: [item] },
  });
}

export function trackAddToCart(item: GA4Item) {
  pushDataLayer("add_to_cart", {
    ecommerce: { currency: "INR", value: item.price * item.quantity, items: [item] },
  });
}

export function trackRemoveFromCart(item: GA4Item) {
  pushDataLayer("remove_from_cart", {
    ecommerce: { currency: "INR", value: item.price * item.quantity, items: [item] },
  });
}

export function trackViewCart(value: number, items: GA4Item[]) {
  pushDataLayer("view_cart", {
    ecommerce: { currency: "INR", value, items },
  });
}

export function trackBeginCheckout(value: number, items: GA4Item[], coupon?: string) {
  pushDataLayer("begin_checkout", {
    ecommerce: { currency: "INR", value, ...(coupon ? { coupon } : {}), items },
  });
}

export function trackAddShippingInfo(value: number, items: GA4Item[], shippingTier = "Standard") {
  pushDataLayer("add_shipping_info", {
    ecommerce: { currency: "INR", value, shipping_tier: shippingTier, items },
  });
}

export function trackAddPaymentInfo(value: number, items: GA4Item[], paymentType = "Razorpay") {
  pushDataLayer("add_payment_info", {
    ecommerce: { currency: "INR", value, payment_type: paymentType, items },
  });
}

export function trackPurchase(params: {
  transactionId: string;
  value: number;
  shipping?: number;
  tax?: number;
  coupon?: string;
  items: GA4Item[];
}) {
  if (typeof window === "undefined" || !params.transactionId) return;
  const dedupeKey = `jm_purchase_${params.transactionId}`;
  if (window.sessionStorage.getItem(dedupeKey)) return;
  window.sessionStorage.setItem(dedupeKey, "1");

  pushDataLayer("purchase", {
    ecommerce: {
      transaction_id: params.transactionId,
      currency: "INR",
      value: params.value,
      ...(params.shipping !== undefined ? { shipping: params.shipping } : {}),
      ...(params.tax !== undefined ? { tax: params.tax } : {}),
      ...(params.coupon ? { coupon: params.coupon } : {}),
      items: params.items,
    },
  });
}
