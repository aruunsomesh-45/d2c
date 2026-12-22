import { describe, it, expect } from "vitest";
import { extractProductAttributes, matchesFilters, type FilterState } from "@/lib/productFilters";

const EMPTY: FilterState = {
  selectedPriceBrackets: [],
  minPriceInput: "",
  maxPriceInput: "",
  selectedColors: [],
  selectedSizes: [],
  selectedTypes: [],
};

function product(over: { handle?: string; title?: string; productType?: string; price?: string; tags?: string[]; options?: { name: string; value: string }[] }) {
  const price = over.price ?? "2000.00";
  return {
    id: "gid://shopify/Product/1",
    handle: over.handle ?? "sample",
    title: over.title ?? "Sample",
    subtitle: "",
    description: "",
    productType: over.productType ?? "Mirror",
    tags: over.tags ?? [],
    priceRange: { minVariantPrice: { amount: price, currencyCode: "INR" }, maxVariantPrice: { amount: price, currencyCode: "INR" } },
    variants: {
      edges: [
        {
          node: {
            id: "v1",
            title: "Default Title",
            price: { amount: price, currencyCode: "INR" },
            availableForSale: true,
            selectedOptions: over.options ?? [],
          },
        },
      ],
    },
  } as never;
}

describe("product type", () => {
  it("uses the Shopify product type when it is set, even if the title says something else", () => {
    const a = extractProductAttributes(product({ title: "Convex Diet Coke", productType: "Diet Coke" }));
    expect(a.productTypes).toEqual(["Diet Coke"]);
  });

  it("files Instagram and customised mirrors under their own type", () => {
    expect(extractProductAttributes(product({ title: "Instagram Custom Mirror", productType: "Instagram Mirror", tags: ["full length custom mirror"] })).productTypes).toEqual(["Instagram Mirror"]);
    expect(extractProductAttributes(product({ title: "Custom Quote Convex Mirror", productType: "Customised Mirror" })).productTypes).toEqual(["Customised Mirror"]);
  });

  it("falls back to keywords when the product type is only the generic 'Mirror'", () => {
    const a = extractProductAttributes(product({ title: "Classic Convex", productType: "Mirror" }));
    expect(a.productTypes).toEqual(["Convex & Dome"]);
  });
});

describe("price filters", () => {
  const cheap = extractProductAttributes(product({ price: "999.00" }));
  const mid = extractProductAttributes(product({ price: "2000.00" }));
  const dear = extractProductAttributes(product({ price: "6999.00" }));

  it("no price filter keeps every product", () => {
    expect([cheap, mid, dear].every((a) => matchesFilters(a, EMPTY))).toBe(true);
  });

  it("price bracket keeps only products in that bracket", () => {
    const s = { ...EMPTY, selectedPriceBrackets: ["1500-2500"] };
    expect(matchesFilters(cheap, s)).toBe(false);
    expect(matchesFilters(mid, s)).toBe(true);
    expect(matchesFilters(dear, s)).toBe(false);
  });

  it("custom minimum price removes products below it", () => {
    const s = { ...EMPTY, minPriceInput: "1500" };
    expect(matchesFilters(cheap, s)).toBe(false);
    expect(matchesFilters(mid, s)).toBe(true);
  });

  it("custom maximum price removes products above it", () => {
    const s = { ...EMPTY, maxPriceInput: "2500" };
    expect(matchesFilters(mid, s)).toBe(true);
    expect(matchesFilters(dear, s)).toBe(false);
  });

  it("min and max together form a range", () => {
    const s = { ...EMPTY, minPriceInput: "1000", maxPriceInput: "3000" };
    expect(matchesFilters(cheap, s)).toBe(false);
    expect(matchesFilters(mid, s)).toBe(true);
    expect(matchesFilters(dear, s)).toBe(false);
  });

  it("ignores a blank or non-numeric min/max", () => {
    expect(matchesFilters(cheap, { ...EMPTY, minPriceInput: "  ", maxPriceInput: "abc" })).toBe(true);
  });
});

describe("checkbox filters", () => {
  const diet = extractProductAttributes(product({ title: "Diet Coke", productType: "Diet Coke" }));
  const insta = extractProductAttributes(product({ title: "Instagram", productType: "Instagram Mirror" }));

  it("no checkbox ticked keeps every product", () => {
    expect(matchesFilters(diet, EMPTY) && matchesFilters(insta, EMPTY)).toBe(true);
  });

  it("ticking a product type keeps only that type", () => {
    const s = { ...EMPTY, selectedTypes: ["Diet Coke"] };
    expect(matchesFilters(diet, s)).toBe(true);
    expect(matchesFilters(insta, s)).toBe(false);
  });

  it("ticking two types keeps products that match either", () => {
    const s = { ...EMPTY, selectedTypes: ["Diet Coke", "Instagram Mirror"] };
    expect(matchesFilters(diet, s)).toBe(true);
    expect(matchesFilters(insta, s)).toBe(true);
  });

  it("colour and size checkboxes filter on the variant options", () => {
    const red = extractProductAttributes(product({ options: [{ name: "Color", value: "Cherry Red" }, { name: "Size", value: "18 in" }] }));
    expect(matchesFilters(red, { ...EMPTY, selectedColors: ["Cherry Red"] })).toBe(true);
    expect(matchesFilters(red, { ...EMPTY, selectedColors: ["Matte Black"] })).toBe(false);
    expect(matchesFilters(red, { ...EMPTY, selectedSizes: ["18 in"] })).toBe(true);
    expect(matchesFilters(red, { ...EMPTY, selectedSizes: ["12 in"] })).toBe(false);
  });

  it("combines price and checkbox filters with AND", () => {
    const s = { ...EMPTY, selectedTypes: ["Diet Coke"], minPriceInput: "5000" };
    expect(matchesFilters(diet, s)).toBe(false);
  });
});

it("requires one real variant to satisfy both size and price", () => {
  const attrs = extractProductAttributes(product({ price: "999" }));
  attrs.variants = [{ price: 999, sizes: ['12"'] }, { price: 3500, sizes: ['18"'] }];
  expect(matchesFilters(attrs, { ...EMPTY, selectedPriceBrackets: ["1500-2500"] })).toBe(false);
  expect(matchesFilters(attrs, { ...EMPTY, selectedPriceBrackets: ["under-1500"], selectedSizes: ['18"'] })).toBe(false);
  expect(matchesFilters(attrs, { ...EMPTY, selectedPriceBrackets: ["under-1500"], selectedSizes: ['12"', '18"'] })).toBe(true);
});

it.each([["1499.99", "under-1500"], ["1500", "1500-2500"], ["2500.01", "2500-5000"], ["5000", "2500-5000"], ["5000.01", "above-5000"]])("includes %s in exactly one price band", (price, expected) => {
  const attrs = extractProductAttributes(product({ price }));
  expect(["under-1500", "1500-2500", "2500-5000", "above-5000"].filter(id =>
    matchesFilters(attrs, { ...EMPTY, selectedPriceBrackets: [id] })
  )).toEqual([expected]);
});
