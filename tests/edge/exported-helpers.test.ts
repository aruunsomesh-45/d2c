import { afterEach, expect, it, vi } from "vitest";
import { collectHeroImages, HERO_IMAGE, sizedImageUrl } from "@/lib/heroImages";
import { getColorSwatch } from "@/lib/productFilters";
import { cn, formatPrice } from "@/lib/utils";
import { computeLineTax, formatINR, isInterStateSupply, resolveStateCode } from "@/lib/invoice/taxCalculator";
import { getProductPageSpec, PRODUCT_PAGE_SPECS } from "@/lib/products/productPageSpecs";
import { breadcrumbJsonLd, jsonLdText, organizationJsonLd, productJsonLd, websiteJsonLd } from "@/lib/seo/schema";
import { SITE_URL } from "@/lib/seo/site";
import { isRateLimited, recordRateLimitFailure } from "@/lib/enquiry/rateLimit";
import { trackAddPaymentInfo, trackAddShippingInfo, trackSelectItem, trackViewCart, trackViewItemList } from "@/lib/analytics/gtag";
import type { ShopifyProduct } from "@/types/shopify";

afterEach(() => vi.unstubAllGlobals());

it("only adds a size parameter to Shopify CDN images and preserves existing queries", () => {
  const url = "https://cdn.shopify.com/s/files/mirror.jpg";
  expect(sizedImageUrl(url)).toBe(url + "?width=1200");
  expect(sizedImageUrl(url + "?v=3")).toBe(url + "?v=3&width=1200");
  expect(sizedImageUrl("/mirror.jpg")).toBe("/mirror.jpg");
  expect(sizedImageUrl("")).toBe("");
});

it("fills frame slots even with duplicate or missing product photos", () => {
  const product: ShopifyProduct = {
    id: "gid://shopify/Product/1", title: "Mirror", handle: "mirror", description: "",
    availableForSale: true, priceRange: { minVariantPrice: { amount: "100", currencyCode: "INR" } },
    images: { edges: [{ node: { url: "/product.jpg", altText: null } }] }, variants: { edges: [] },
  };
  const frames = collectHeroImages([product, product, { ...product, images: { edges: [] } }]);
  expect(frames).toHaveLength(6);
  expect(frames[0]).toBe("/product.jpg");
  expect(frames.filter((url) => url === "/product.jpg")).toHaveLength(1);
  expect(frames.at(-1)).toBe(HERO_IMAGE);
  expect(collectHeroImages([], 1)).toEqual([HERO_IMAGE]);
  expect(collectHeroImages([], 8)).toHaveLength(8);
});

it.each([
  ["Matte Black", "#1B1717"], ["Buttercream", "#F5F3E9"], ["Cherry", "#810100"],
  ["Chrome", "linear-gradient(135deg, #E5E7EB 0%, #9CA3AF 50%, #F3F4F6 100%)"],
  ["Frameless", "transparent"], ["", "#C9C4B5"],
])("maps the %s finish to a CSS swatch", (finish, swatch) => {
  expect(getColorSwatch(finish)).toBe(swatch);
});

it("merges conflicting utility classes and handles empty classes", () => {
  expect(cn("p-2", false, ["text-center", "p-4"])).toBe("text-center p-4");
  expect(cn()).toBe("");
});

it("formats prices with Indian grouping, currency choice, and an invalid-value fallback", () => {
  expect(formatPrice("123456.60")).toBe("₹1,23,456.60");
  expect(formatPrice(0, "USD")).toBe("$0");
  expect(formatPrice("")).toBe("₹0");
});

it("resolves GST state codes and detects interstate shipping", () => {
  expect(resolveStateCode()).toBe("29");
  expect(resolveStateCode(" Tamil Nadu ")).toBe("33");
  expect(resolveStateCode("07")).toBe("07");
  expect(resolveStateCode("unknown")).toBe("00");
  expect(isInterStateSupply("29")).toBe(false);
  expect(isInterStateSupply("33")).toBe(true);
});

it("splits local tax, rounds interstate tax, and clamps an excessive discount", () => {
  expect(computeLineTax(100, 2, 50, false)).toEqual({
    taxableAmount: 150, taxRate: 0.18, cgst: 13.5, sgst: 13.5, igst: 0, totalTax: 27, lineTotal: 177,
  });
  expect(computeLineTax(100.05, 1, 0, true)).toMatchObject({ igst: 18.01, cgst: 0, sgst: 0 });
  expect(computeLineTax(10, 1, 20, true)).toMatchObject({ taxableAmount: 0, totalTax: 0, lineTotal: 0 });
  expect(formatINR(123456)).toBe("₹1,23,456.00");
  expect(formatINR(0, false)).toBe("₹0");
  expect(formatINR(NaN)).toBe("₹0");
});

it("looks up product specs and returns null for empty or unknown handles", () => {
  const [handle, spec] = Object.entries(PRODUCT_PAGE_SPECS)[0];
  expect(getProductPageSpec(handle)).toBe(spec);
  expect(getProductPageSpec("")).toBeNull();
  expect(getProductPageSpec("missing-mirror")).toBeNull();
});

it("builds site and breadcrumb schema with absolute URLs and positions", () => {
  expect(organizationJsonLd()).toMatchObject({ "@type": "Organization", url: SITE_URL, logo: SITE_URL + "/icon.png" });
  expect(websiteJsonLd()).toMatchObject({ "@type": "WebSite", url: SITE_URL });
  expect(breadcrumbJsonLd([])).toHaveProperty("itemListElement", []);
  expect(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Mirrors", path: "/collections/all" }]))
    .toHaveProperty("itemListElement", [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
      { "@type": "ListItem", position: 2, name: "Mirrors", item: SITE_URL + "/collections/all" },
    ]);
});

it("publishes stock and preorder availability without fabricating a SKU", () => {
  const p = { title: "Mirror", description: "", path: "/products/mirror", imageUrl: "/mirror.jpg", price: 0, currency: "INR" };
  expect(productJsonLd({ ...p, inStock: true, preorder: true, sku: "M1" }))
    .toMatchObject({ sku: "M1", offers: { availability: "https://schema.org/PreOrder", price: 0, priceCurrency: "INR" } });
  expect(productJsonLd({ ...p, inStock: true, preorder: false })).toHaveProperty("offers.availability", "https://schema.org/InStock");
  const soldOut = productJsonLd({ ...p, inStock: false, preorder: false });
  expect(soldOut).toHaveProperty("offers.availability", "https://schema.org/OutOfStock");
  expect(soldOut).not.toHaveProperty("sku");
});

it("escapes HTML delimiters in JSON-LD without changing the parsed value", () => {
  const data = [{ name: "</script><script>example</script>" }];
  const body = jsonLdText(data);
  expect(body).not.toContain("<");
  expect(JSON.parse(body)).toEqual(data);
  expect(jsonLdText([])).toBe("[]");
});

it("counts failures per client, leaves checks read-only, and expires at the window boundary", () => {
  const ip = "audit-rate-limit";
  expect(isRateLimited(ip, 0, 2)).toEqual({ limited: false, retryAfterSec: 0 });
  recordRateLimitFailure(ip, 0);
  expect(isRateLimited(ip, 1, 2).limited).toBe(false);
  expect(isRateLimited(ip, 2, 2).limited).toBe(false);
  recordRateLimitFailure(ip, 3);
  expect(isRateLimited(ip, 599999, 2)).toEqual({ limited: true, retryAfterSec: 1 });
  expect(isRateLimited("other-audit-client", 599999, 2).limited).toBe(false);
  expect(isRateLimited(ip, 600000, 2).limited).toBe(false);
  recordRateLimitFailure(ip, 600000);
  expect(isRateLimited(ip, 600001, 2).limited).toBe(false);
});

it("emits scoped GA4 payloads, including empty carts and default checkout labels", () => {
  const browser: { dataLayer?: unknown[] } = {};
  vi.stubGlobal("window", browser);
  const item = { item_id: "1", item_name: "Mirror", price: 100, quantity: 2 };
  trackViewItemList("", []);
  trackSelectItem("Mirrors", item);
  trackViewCart(0, []);
  trackAddShippingInfo(200, [item]);
  trackAddShippingInfo(200, [item], "Express");
  trackAddPaymentInfo(200, [item]);
  trackAddPaymentInfo(200, [item], "UPI");
  expect(browser.dataLayer).toEqual([
    { ecommerce: null }, { event: "view_item_list", ecommerce: { item_list_name: "", items: [] } },
    { ecommerce: null }, { event: "select_item", ecommerce: { item_list_name: "Mirrors", items: [item] } },
    { ecommerce: null }, { event: "view_cart", ecommerce: { currency: "INR", value: 0, items: [] } },
    { ecommerce: null }, { event: "add_shipping_info", ecommerce: { currency: "INR", value: 200, shipping_tier: "Standard", items: [item] } },
    { ecommerce: null }, { event: "add_shipping_info", ecommerce: { currency: "INR", value: 200, shipping_tier: "Express", items: [item] } },
    { ecommerce: null }, { event: "add_payment_info", ecommerce: { currency: "INR", value: 200, payment_type: "Razorpay", items: [item] } },
    { ecommerce: null }, { event: "add_payment_info", ecommerce: { currency: "INR", value: 200, payment_type: "UPI", items: [item] } },
  ]);
  vi.stubGlobal("window", undefined);
  expect(() => trackViewCart(0, [])).not.toThrow();
});
