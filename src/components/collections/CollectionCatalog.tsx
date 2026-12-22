"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ShopifyProduct } from "@/types/shopify";
import { ProductCard } from "@/components/cards/ProductCard";
import {
  extractProductAttributes,
  matchesFilters,
  PRICE_BRACKETS,
  type FilterState,
} from "@/lib/productFilters";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";

interface CollectionCatalogProps {
  products: ShopifyProduct[];
}

type FilterSectionKey = "price" | "size" | "productType";
type SortOption = "featured" | "price-asc" | "price-desc" | "alpha-asc";

export function CollectionCatalog({ products }: CollectionCatalogProps) {
  const [openSections, setOpenSections] = useState<Record<FilterSectionKey, boolean>>({
    price: true,
    size: true,
    productType: false,
  });

  const [selectedPriceBrackets, setSelectedPriceBrackets] = useState<string[]>([]);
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

  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const drawer = dialog.current;
    if (!mobileFiltersOpen || !drawer) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileFiltersOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    drawer.showModal();
    return () => {
      drawer.close();
      desktop.removeEventListener("change", closeOnDesktop);
      document.documentElement.style.overflow = previous;
    };
  }, [mobileFiltersOpen]);

  const state = useMemo<FilterState>(() => ({
    selectedPriceBrackets, selectedSizes, selectedTypes,
    minPriceInput: "", maxPriceInput: "", selectedColors: [],
  }), [selectedPriceBrackets, selectedSizes, selectedTypes]);

  const facets = useMemo(() => {
    const sizes = new Set<string>();
    const types = new Set<string>();
    for (const { attrs } of enrichedProducts) {
      attrs.sizes.forEach(size => sizes.add(size));
      attrs.productTypes.forEach(type => types.add(type));
    }
    return {
      sizes: [...sizes].sort((a, b) => a.localeCompare(b, "en", { numeric: true })),
      types: [...types],
    };
  }, [enrichedProducts]);

  const filteredProducts = useMemo(() => {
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
  }, [enrichedProducts, state, sortBy]);

  const activeFilterCount =
    selectedPriceBrackets.length +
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
    setSelectedSizes([]);
    setSelectedTypes([]);
  };

  const sections = [
    { key: "price", label: "Price", field: "selectedPriceBrackets", setter: setSelectedPriceBrackets,
      options: PRICE_BRACKETS },
    { key: "size", label: "Size", field: "selectedSizes", setter: setSelectedSizes,
      options: facets.sizes.map(id => ({ id, label: id })) },
    { key: "productType", label: "Product type", field: "selectedTypes", setter: setSelectedTypes,
      options: facets.types.map(id => ({ id, label: id })) },
  ] as const;

  const renderFilterSections = () => (
    <div className="divide-y divide-[#C9C4B5] border-y border-[#C9C4B5]">
      {sections.map(({ key, label, field, setter, options }) => {
        if (!options.length) return null;
        const selected = state[field];
        return (
          <section key={key}>
            <button type="button" aria-expanded={openSections[key]} onClick={() => toggleSection(key)}
              className="flex w-full cursor-pointer items-center justify-between py-4 text-sm hover:text-[#810100]">
              <span>{label}{selected.length > 0 && ` (${selected.length})`}</span>
              <ChevronDown className={`size-4 transition-transform ${openSections[key] ? "rotate-180" : ""}`} />
            </button>
            {openSections[key] && (
              <div className="pb-3">
                {options.map(({ id, label: text }) => {
                  const checked = selected.includes(id);
                  // Count this option with the other sections applied, regardless of siblings.
                  const candidate = { ...state, [field]: [id] };
                  const count = enrichedProducts.filter(({ attrs }) => matchesFilters(attrs, candidate)).length;
                  const disabled = count === 0 && !checked;
                  return (
                    <label key={id} className={`flex min-h-11 items-center gap-2.5 text-sm lg:min-h-9 ${disabled ? "opacity-50" : "cursor-pointer hover:text-[#810100]"}`}>
                      <input type="checkbox" checked={checked} disabled={disabled}
                        onChange={() => toggleValue(id, setter)}
                        className="size-4 shrink-0 cursor-pointer accent-[#810100] disabled:cursor-default" />
                      <span>{text}</span>
                      <span aria-hidden="true" className="ml-auto font-mono text-xs tabular-nums">({count})</span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
      {/* Desktop Sticky Sidebar */}
      <aside
        aria-label="Product Filters"
        className="hidden lg:block w-[260px] xl:w-[276px] shrink-0 sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto pr-2"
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

            <span role="status" className="text-xs font-mono uppercase tracking-wider text-[#5D5552] tabular-nums">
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
        <dialog ref={dialog} onCancel={() => setMobileFiltersOpen(false)}
          className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-transparent"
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

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-2">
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
        </dialog>
      )}
    </div>
  );
}
