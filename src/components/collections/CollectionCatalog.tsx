"use client";

import React, { useMemo, useState } from "react";
import { ShopifyProduct } from "@/types/shopify";
import { ProductCard } from "@/components/cards/ProductCard";
import {
  extractProductAttributes,
  getColorSwatch,
  matchesFilters,
  PRICE_BRACKETS,
} from "@/lib/productFilters";
import { Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";

interface CollectionCatalogProps {
  products: ShopifyProduct[];
}

type FilterSectionKey = "price" | "color" | "size" | "productType";
type SortOption = "featured" | "price-asc" | "price-desc" | "alpha-asc";

export function CollectionCatalog({ products }: CollectionCatalogProps) {
  const [openSections, setOpenSections] = useState<Record<FilterSectionKey, boolean>>({
    price: true,
    color: false,
    size: false,
    productType: false,
  });

  const [selectedPriceBrackets, setSelectedPriceBrackets] = useState<string[]>([]);
  const [minPriceInput, setMinPriceInput] = useState<string>("");
  const [maxPriceInput, setMaxPriceInput] = useState<string>("");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Precompute attributes per product once
  const enrichedProducts = useMemo(
    () =>
      products.map((product) => ({
        product,
        attrs: extractProductAttributes(product),
      })),
    [products]
  );

  // Build dynamic facet lists with counts from the current collection's products
  const facets = useMemo(() => {
    const colorCounts = new Map<string, number>();
    const sizeCounts = new Map<string, number>();
    const typeCounts = new Map<string, number>();
    const bracketCounts = new Map<string, number>();

    for (const bracket of PRICE_BRACKETS) {
      bracketCounts.set(bracket.id, 0);
    }

    for (const { attrs } of enrichedProducts) {
      for (const c of attrs.colors) {
        colorCounts.set(c, (colorCounts.get(c) ?? 0) + 1);
      }
      for (const s of attrs.sizes) {
        sizeCounts.set(s, (sizeCounts.get(s) ?? 0) + 1);
      }
      for (const t of attrs.productTypes) {
        typeCounts.set(t, (typeCounts.get(t) ?? 0) + 1);
      }
      for (const bracket of PRICE_BRACKETS) {
        // Product matches a bracket if its price range overlaps with [bracket.min, bracket.max]
        if (attrs.maxPrice >= bracket.min && attrs.minPrice <= bracket.max) {
          bracketCounts.set(bracket.id, (bracketCounts.get(bracket.id) ?? 0) + 1);
        }
      }
    }

    return {
      colors: Array.from(colorCounts.entries()).sort((a, b) => b[1] - a[1]),
      sizes: Array.from(sizeCounts.entries()).sort((a, b) =>
        a[0].localeCompare(b[0], undefined, { numeric: true })
      ),
      productTypes: Array.from(typeCounts.entries()).sort((a, b) => b[1] - a[1]),
      bracketCounts,
    };
  }, [enrichedProducts]);

  // Filter & sort products
  const filteredProducts = useMemo(() => {
    const customMin = minPriceInput.trim() !== "" ? parseFloat(minPriceInput) : null;
    const customMax = maxPriceInput.trim() !== "" ? parseFloat(maxPriceInput) : null;

    const state = {
      selectedPriceBrackets,
      minPriceInput,
      maxPriceInput,
      selectedColors,
      selectedSizes,
      selectedTypes,
    };
    const list = enrichedProducts
      .filter(({ attrs }) => matchesFilters(attrs, state))
      .map(({ product, attrs }) => ({ product, attrs }));

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.attrs.minPrice - b.attrs.minPrice);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.attrs.minPrice - a.attrs.minPrice);
    } else if (sortBy === "alpha-asc") {
      list.sort((a, b) => a.product.title.localeCompare(b.product.title));
    }

    return list.map((item) => item.product);
  }, [
    enrichedProducts,
    selectedPriceBrackets,
    minPriceInput,
    maxPriceInput,
    selectedColors,
    selectedSizes,
    selectedTypes,
    sortBy,
  ]);

  const activeFilterCount =
    selectedPriceBrackets.length +
    (minPriceInput.trim() !== "" ? 1 : 0) +
    (maxPriceInput.trim() !== "" ? 1 : 0) +
    selectedColors.length +
    selectedSizes.length +
    selectedTypes.length;

  const toggleSection = (key: FilterSectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleValue = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const clearAllFilters = () => {
    setSelectedPriceBrackets([]);
    setMinPriceInput("");
    setMaxPriceInput("");
    setSelectedColors([]);
    setSelectedSizes([]);
    setSelectedTypes([]);
  };

  const renderFilterSections = () => (
    <div className="border-t border-[#C9C4B5]">
      {/* 1. Price */}
      <div className="border-b border-[#C9C4B5]">
        <button
          type="button"
          onClick={() => toggleSection("price")}
          aria-expanded={openSections.price}
          className="w-full py-4 flex items-center justify-between text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#810100]"
        >
          <span className="font-sans text-sm text-[#1B1717] group-hover:text-[#810100] transition-colors flex items-center gap-2">
            <span>Price</span>
            {(selectedPriceBrackets.length > 0 ||
              minPriceInput.trim() !== "" ||
              maxPriceInput.trim() !== "") && (
              <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#810100] text-[#EDEBDD] text-[10px] font-mono tabular-nums">
                {selectedPriceBrackets.length +
                  (minPriceInput.trim() !== "" || maxPriceInput.trim() !== "" ? 1 : 0)}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#5D5552] transition-transform duration-200 ${
              openSections.price ? "rotate-180 text-[#810100]" : ""
            }`}
          />
        </button>

        {openSections.price && (
          <div className="pb-5 space-y-3">
            {/* Custom Min / Max INR Inputs */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[#5D5552] mb-1">
                  Min (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="1299"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#F5F3E9] border border-[#C9C4B5] text-xs font-sans text-[#1B1717] tabular-nums focus:outline-none focus:border-[#810100]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[#5D5552] mb-1">
                  Max (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="8999"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#F5F3E9] border border-[#C9C4B5] text-xs font-sans text-[#1B1717] tabular-nums focus:outline-none focus:border-[#810100]"
                />
              </div>
            </div>

            {/* Price Brackets */}
            <div className="space-y-2 pt-1">
              {PRICE_BRACKETS.map((bracket) => {
                const count = facets.bracketCounts.get(bracket.id) ?? 0;
                const checked = selectedPriceBrackets.includes(bracket.id);
                return (
                  <label
                    key={bracket.id}
                    className={`flex items-center justify-between text-xs font-sans cursor-pointer select-none group ${
                      count === 0 && !checked ? "opacity-45" : ""
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleValue(bracket.id, setSelectedPriceBrackets)}
                        className={`w-4 h-4 rounded-xs border flex items-center justify-center transition-colors cursor-pointer ${
                          checked
                            ? "bg-[#810100] border-[#810100] text-[#EDEBDD]"
                            : "bg-[#F5F3E9] border-[#C9C4B5] group-hover:border-[#810100]"
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </button>
                      <span
                        onClick={() => toggleValue(bracket.id, setSelectedPriceBrackets)}
                        className="text-[#1B1717] group-hover:text-[#810100] transition-colors tabular-nums"
                      >
                        {bracket.label}
                      </span>
                    </span>
                    <span className="text-[11px] font-mono text-[#5D5552] tabular-nums">
                      ({count})
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Color */}
      <div className="border-b border-[#C9C4B5]">
        <button
          type="button"
          onClick={() => toggleSection("color")}
          aria-expanded={openSections.color}
          className="w-full py-4 flex items-center justify-between text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#810100]"
        >
          <span className="font-sans text-sm text-[#1B1717] group-hover:text-[#810100] transition-colors flex items-center gap-2">
            <span>Color</span>
            {selectedColors.length > 0 && (
              <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#810100] text-[#EDEBDD] text-[10px] font-mono tabular-nums">
                {selectedColors.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#5D5552] transition-transform duration-200 ${
              openSections.color ? "rotate-180 text-[#810100]" : ""
            }`}
          />
        </button>

        {openSections.color && (
          <div className="pb-5 space-y-2.5">
            {facets.colors.length === 0 ? (
              <p className="text-xs text-[#5D5552] font-sans">No finish options available.</p>
            ) : (
              facets.colors.map(([color, count]) => {
                const checked = selectedColors.includes(color);
                const swatch = getColorSwatch(color);
                const isFrameless = color.toLowerCase().includes("frameless");
                return (
                  <label
                    key={color}
                    className="flex items-center justify-between text-xs font-sans cursor-pointer select-none group"
                  >
                    <span className="flex items-center gap-2.5">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleValue(color, setSelectedColors)}
                        className={`w-4 h-4 rounded-xs border flex items-center justify-center transition-colors cursor-pointer ${
                          checked
                            ? "bg-[#810100] border-[#810100] text-[#EDEBDD]"
                            : "bg-[#F5F3E9] border-[#C9C4B5] group-hover:border-[#810100]"
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </button>
                      <span
                        className={`w-3.5 h-3.5 rounded-full shrink-0 border ${
                          isFrameless
                            ? "border-dashed border-[#5D5552]"
                            : "border-[#1B1717]/20"
                        }`}
                        style={{ background: swatch }}
                        aria-hidden="true"
                      />
                      <span
                        onClick={() => toggleValue(color, setSelectedColors)}
                        className="text-[#1B1717] group-hover:text-[#810100] transition-colors"
                      >
                        {color}
                      </span>
                    </span>
                    <span className="text-[11px] font-mono text-[#5D5552] tabular-nums">
                      ({count})
                    </span>
                  </label>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* 3. Size */}
      <div className="border-b border-[#C9C4B5]">
        <button
          type="button"
          onClick={() => toggleSection("size")}
          aria-expanded={openSections.size}
          className="w-full py-4 flex items-center justify-between text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#810100]"
        >
          <span className="font-sans text-sm text-[#1B1717] group-hover:text-[#810100] transition-colors flex items-center gap-2">
            <span>Size</span>
            {selectedSizes.length > 0 && (
              <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#810100] text-[#EDEBDD] text-[10px] font-mono tabular-nums">
                {selectedSizes.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#5D5552] transition-transform duration-200 ${
              openSections.size ? "rotate-180 text-[#810100]" : ""
            }`}
          />
        </button>

        {openSections.size && (
          <div className="pb-5 space-y-2.5">
            {facets.sizes.length === 0 ? (
              <p className="text-xs text-[#5D5552] font-sans">Standard studio dimensions.</p>
            ) : (
              facets.sizes.map(([size, count]) => {
                const checked = selectedSizes.includes(size);
                return (
                  <label
                    key={size}
                    className="flex items-center justify-between text-xs font-sans cursor-pointer select-none group"
                  >
                    <span className="flex items-center gap-2.5">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleValue(size, setSelectedSizes)}
                        className={`w-4 h-4 rounded-xs border flex items-center justify-center transition-colors cursor-pointer ${
                          checked
                            ? "bg-[#810100] border-[#810100] text-[#EDEBDD]"
                            : "bg-[#F5F3E9] border-[#C9C4B5] group-hover:border-[#810100]"
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </button>
                      <span
                        onClick={() => toggleValue(size, setSelectedSizes)}
                        className="text-[#1B1717] group-hover:text-[#810100] transition-colors tabular-nums"
                      >
                        {size}
                      </span>
                    </span>
                    <span className="text-[11px] font-mono text-[#5D5552] tabular-nums">
                      ({count})
                    </span>
                  </label>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* 4. Product type */}
      <div className="border-b border-[#C9C4B5]">
        <button
          type="button"
          onClick={() => toggleSection("productType")}
          aria-expanded={openSections.productType}
          className="w-full py-4 flex items-center justify-between text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#810100]"
        >
          <span className="font-sans text-sm text-[#1B1717] group-hover:text-[#810100] transition-colors flex items-center gap-2">
            <span>Product type</span>
            {selectedTypes.length > 0 && (
              <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#810100] text-[#EDEBDD] text-[10px] font-mono tabular-nums">
                {selectedTypes.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#5D5552] transition-transform duration-200 ${
              openSections.productType ? "rotate-180 text-[#810100]" : ""
            }`}
          />
        </button>

        {openSections.productType && (
          <div className="pb-5 space-y-2.5">
            {facets.productTypes.map(([type, count]) => {
              const checked = selectedTypes.includes(type);
              return (
                <label
                  key={type}
                  className="flex items-center justify-between text-xs font-sans cursor-pointer select-none group"
                >
                  <span className="flex items-center gap-2.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleValue(type, setSelectedTypes)}
                      className={`w-4 h-4 rounded-xs border flex items-center justify-center transition-colors cursor-pointer ${
                        checked
                          ? "bg-[#810100] border-[#810100] text-[#EDEBDD]"
                          : "bg-[#F5F3E9] border-[#C9C4B5] group-hover:border-[#810100]"
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </button>
                    <span
                      onClick={() => toggleValue(type, setSelectedTypes)}
                      className="text-[#1B1717] group-hover:text-[#810100] transition-colors"
                    >
                      {type}
                    </span>
                  </span>
                  <span className="text-[11px] font-mono text-[#5D5552] tabular-nums">
                    ({count})
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
      {/* Desktop Sticky Sidebar */}
      <aside
        aria-label="Product Filters"
        className="hidden lg:block w-[260px] xl:w-[276px] shrink-0 sticky top-28"
      >
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="font-sans text-lg font-medium tracking-[0.06em] uppercase text-[#1B1717]">
            FILTERS
          </h2>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-[11px] font-sans uppercase tracking-wider text-[#810100] hover:text-[#630000] underline underline-offset-4 cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>
        {renderFilterSections()}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 w-full">
        {/* Top Utility Bar: Mobile Filter Trigger + Results Count + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[#C9C4B5]/70">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F5F3E9] border border-[#C9C4B5] text-xs font-sans font-semibold uppercase tracking-wider text-[#1B1717] hover:border-[#810100] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#810100]" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#810100] text-[#EDEBDD] text-[10px] font-mono tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <span className="text-xs font-mono uppercase tracking-wider text-[#5D5552] tabular-nums">
              {filteredProducts.length} of {products.length}{" "}
              {filteredProducts.length === 1 ? "piece" : "pieces"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort"
              className="text-[11px] font-mono uppercase tracking-wider text-[#5D5552]"
            >
              Sort:
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-1.5 rounded-lg bg-[#F5F3E9] border border-[#C9C4B5] text-xs font-sans text-[#1B1717] focus:outline-none focus:border-[#810100] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="alpha-asc">Alphabetical: A–Z</option>
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {selectedPriceBrackets.map((id) => {
              const label = PRICE_BRACKETS.find((b) => b.id === id)?.label ?? id;
              return (
                <button
                  key={`chip-p-${id}`}
                  type="button"
                  onClick={() => toggleValue(id, setSelectedPriceBrackets)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xs bg-[#810100]/10 border border-[#810100]/30 text-[11px] font-sans font-medium text-[#810100] hover:bg-[#810100] hover:text-[#EDEBDD] transition-colors cursor-pointer"
                >
                  <span>{label}</span>
                  <X className="w-3 h-3" />
                </button>
              );
            })}
            {(minPriceInput.trim() !== "" || maxPriceInput.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setMinPriceInput("");
                  setMaxPriceInput("");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xs bg-[#810100]/10 border border-[#810100]/30 text-[11px] font-sans font-medium text-[#810100] hover:bg-[#810100] hover:text-[#EDEBDD] transition-colors cursor-pointer tabular-nums"
              >
                <span>
                  ₹{minPriceInput || "0"} – ₹{maxPriceInput || "Any"}
                </span>
                <X className="w-3 h-3" />
              </button>
            )}
            {selectedColors.map((color) => (
              <button
                key={`chip-c-${color}`}
                type="button"
                onClick={() => toggleValue(color, setSelectedColors)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xs bg-[#810100]/10 border border-[#810100]/30 text-[11px] font-sans font-medium text-[#810100] hover:bg-[#810100] hover:text-[#EDEBDD] transition-colors cursor-pointer"
              >
                <span>{color}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            {selectedSizes.map((size) => (
              <button
                key={`chip-s-${size}`}
                type="button"
                onClick={() => toggleValue(size, setSelectedSizes)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xs bg-[#810100]/10 border border-[#810100]/30 text-[11px] font-sans font-medium text-[#810100] hover:bg-[#810100] hover:text-[#EDEBDD] transition-colors cursor-pointer"
              >
                <span>{size}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            {selectedTypes.map((type) => (
              <button
                key={`chip-t-${type}`}
                type="button"
                onClick={() => toggleValue(type, setSelectedTypes)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xs bg-[#810100]/10 border border-[#810100]/30 text-[11px] font-sans font-medium text-[#810100] hover:bg-[#810100] hover:text-[#EDEBDD] transition-colors cursor-pointer"
              >
                <span>{type}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-[11px] font-sans uppercase tracking-wider text-[#5D5552] hover:text-[#810100] ml-1 underline underline-offset-4 cursor-pointer"
            >
              Reset all
            </button>
          </div>
        )}

        {/* Product Grid or Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 px-6 rounded-2xl bg-[#F5F3E9] border border-[#C9C4B5] text-center">
            <h3 className="font-serif text-xl text-[#1B1717] mb-2">
              No mirrors match those filters
            </h3>
            <p className="text-xs sm:text-sm text-[#5D5552] font-sans max-w-md mx-auto mb-5">
              Try clearing one or more filter selections to explore the full acrylic mirror catalog.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-6 py-2.5 rounded-xs bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] text-xs font-sans font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-7">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filter mirrors"
        >
          <div
            className="fixed inset-0 bg-[#1B1717]/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm bg-[#EDEBDD] text-[#1B1717] h-full flex flex-col shadow-2xl border-r border-[#C9C4B5]">
            <div className="px-5 py-4 border-b border-[#C9C4B5] flex items-center justify-between">
              <h2 className="font-sans text-base font-medium tracking-[0.06em] uppercase text-[#1B1717]">
                FILTERS
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-2 rounded-full hover:bg-[#1B1717]/5 text-[#1B1717] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-2">
              {renderFilterSections()}
            </div>

            <div className="p-4 border-t border-[#C9C4B5] bg-[#F5F3E9] flex items-center gap-3">
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex-1 py-3 rounded-xl border border-[#C9C4B5] text-xs font-sans font-semibold uppercase tracking-wider text-[#1B1717] hover:border-[#810100] cursor-pointer"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 py-3 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] text-xs font-sans font-semibold uppercase tracking-wider cursor-pointer tabular-nums"
              >
                Show {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "piece" : "pieces"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
