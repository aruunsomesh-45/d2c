import { describe, it, expect, beforeEach } from "vitest";
import {
  pushDataLayer,
  trackPageView,
  trackViewItem,
  trackAddToCart,
  trackRemoveFromCart,
  trackBeginCheckout,
  trackPurchase,
} from "@/lib/analytics/gtag";
import { captureUtmFromUrl, getStoredUtm } from "@/lib/analytics/utm";

function createStorageMock() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    clear: () => store.clear(),
  };
}

describe("analytics/gtag", () => {
  beforeEach(() => {
    const ss = createStorageMock();
    (globalThis as unknown as { window: Record<string, unknown> }).window = {
      dataLayer: [],
      sessionStorage: ss,
      localStorage: createStorageMock(),
    };
  });

  it("pushes ecommerce reset and event to dataLayer", () => {
    pushDataLayer("custom_event", { foo: "bar" });
    const dl = (globalThis as unknown as { window: { dataLayer: Record<string, unknown>[] } }).window.dataLayer;
    expect(dl).toEqual([{ ecommerce: null }, { event: "custom_event", foo: "bar" }]);
  });

  it("tracks page_view, view_item, add_to_cart, remove_from_cart, begin_checkout", () => {
    const item = { item_id: "1", item_name: "Convex Mirror", price: 1499, quantity: 1 };
    trackPageView("https://www.juztmirrors.in/", "Home");
    trackViewItem(item);
    trackAddToCart(item);
    trackRemoveFromCart(item);
    trackBeginCheckout(1499, [item], "REFLECT10");

    const dl = (globalThis as unknown as { window: { dataLayer: Record<string, unknown>[] } }).window.dataLayer;
    const events = dl.filter((e) => "event" in e).map((e) => e.event);
    expect(events).toEqual(["page_view", "view_item", "add_to_cart", "remove_from_cart", "begin_checkout"]);
  });

  it("deduplicates purchase events by transaction_id", () => {
    const item = { item_id: "1", item_name: "Diet Coke Mirror", price: 2499, quantity: 1 };
    trackPurchase({ transactionId: "ORD-1001", value: 2499, items: [item] });
    trackPurchase({ transactionId: "ORD-1001", value: 2499, items: [item] });

    const dl = (globalThis as unknown as { window: { dataLayer: Record<string, unknown>[] } }).window.dataLayer;
    const purchases = dl.filter((e) => e.event === "purchase");
    expect(purchases).toHaveLength(1);
  });
});

describe("analytics/utm", () => {
  beforeEach(() => {
    (globalThis as unknown as { window: Record<string, unknown> }).window = {
      localStorage: createStorageMock(),
    };
  });

  it("captures UTM parameters on landing and preserves first-touch attribution", () => {
    const first = captureUtmFromUrl("?utm_source=instagram&utm_medium=influencer&utm_campaign=launch", "/");
    expect(first?.utm_source).toBe("instagram");
    expect(first?.utm_campaign).toBe("launch");

    const second = captureUtmFromUrl("?utm_source=google&utm_medium=cpc", "/collections/all");
    expect(second?.utm_source).toBe("instagram");
    expect(getStoredUtm()?.utm_source).toBe("instagram");
  });
});
