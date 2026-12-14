"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import {
  ROASTERS,
  getRoastLabel,
  type ProductWithStats,
} from "@/lib/coffee-constants";
import { CoffeeCard } from "./CoffeeCard";
import { useStore } from "./StoreProvider";

const ROAST_STYLES = ["All", "Traditional", "Balanced", "Modern"] as const;

export function BeansCatalogClient({
  products,
  initialRoaster = "All",
  initialDecaf = false,
}: {
  products: ProductWithStats[];
  initialRoaster?: string;
  initialDecaf?: boolean;
}) {
  const { openQuiz } = useStore();
  const [roaster, setRoaster] = useState<string>(initialRoaster);
  const [origin, setOrigin] = useState<string>("All");
  const [roastStyle, setRoastStyle] = useState<string>("All");
  const [decafOnly, setDecafOnly] = useState<boolean>(initialDecaf);
  const [search, setSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("featured");

  const origins = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.origin))).sort();
    return ["All", ...unique];
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (roaster !== "All" && p.roaster !== roaster) return false;
      if (origin !== "All" && p.origin !== origin) return false;
      if (
        roastStyle !== "All" &&
        getRoastLabel(p.roastScale) !== roastStyle
      ) {
        return false;
      }
      if (decafOnly && !p.decaf) return false;
      if (q) {
        const hay = [
          p.name,
          p.roaster,
          p.origin,
          p.region,
          p.process,
          ...p.tastingNotes,
          p.description,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const copy = [...list];
    if (sortBy === "price_asc") {
      copy.sort((a, b) => a.price10ozCents - b.price10ozCents);
    } else if (sortBy === "price_desc") {
      copy.sort((a, b) => b.price10ozCents - a.price10ozCents);
    } else if (sortBy === "rating") {
      copy.sort(
        (a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount
      );
    } else if (sortBy === "modern") {
      copy.sort((a, b) => b.roastScale - a.roastScale);
    }
    return copy;
  }, [products, roaster, origin, roastStyle, decafOnly, search, sortBy]);

  const hasActiveFilters =
    roaster !== "All" ||
    origin !== "All" ||
    roastStyle !== "All" ||
    decafOnly ||
    search.trim().length > 0;

  function clearFilters() {
    setRoaster("All");
    setOrigin("All");
    setRoastStyle("All");
    setDecafOnly(false);
    setSearch("");
    setSortBy("featured");
  }

  return (
    <div className="space-y-8">
      {/* Multi-Facet Filter Bar */}
      <div className="rounded-3xl border border-[#E5DACD] bg-white p-5 sm:p-6 shadow-xs space-y-5">
        {/* Top Row: Search + Sort + Quiz Trigger */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#63564D]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasting notes (e.g. Peach, Chocolate, Lemon)..."
              aria-label="Search coffees by name, origin, or tasting note"
              data-testid="catalog-search"
              className="w-full rounded-full border border-[#E5DACD] bg-[#FAF6F0] py-2.5 pl-10 pr-9 text-sm text-[#1C1512] placeholder:text-[#63564D]/75 focus:border-[#B85A3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B85A3A]/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#63564D] hover:text-[#1C1512] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-3.5 py-2 text-xs">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#63564D]" />
              <label htmlFor="origin-select" className="text-[#63564D]">
                Origin:
              </label>
              <select
                id="origin-select"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="bg-transparent font-semibold text-[#1C1512] focus:outline-none cursor-pointer"
              >
                {origins.map((orig) => (
                  <option key={orig} value={orig}>
                    {orig}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-3.5 py-2 text-xs">
              <label htmlFor="sort-select" className="text-[#63564D]">
                Sort:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-semibold text-[#1C1512] focus:outline-none cursor-pointer"
              >
                <option value="featured">Roastery Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="modern">Most Modern</option>
              </select>
            </div>

            <button
              type="button"
              onClick={openQuiz}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#B85A3A]/35 bg-[#B85A3A]/10 px-3.5 py-2 text-xs font-semibold text-[#9B472B] hover:bg-[#B85A3A] hover:text-white transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Bean Quiz
            </button>
          </div>
        </div>

        {/* Bottom Row: Roaster Pills, Roast Style Pills, Decaf Toggle */}
        <div className="flex flex-col gap-4 border-t border-[#F2EAE0] pt-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Roaster filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#63564D] mr-1">
              Roaster:
            </span>
            {["All", ...ROASTERS].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoaster(r)}
                data-testid={`filter-roaster-${r.toLowerCase().replace(/\s+/g, "-")}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  roaster === r
                    ? "bg-[#1C1512] text-[#FAF6F0]"
                    : "border border-[#E5DACD] bg-[#FAF6F0] text-[#1C1512] hover:border-[#1C1512]/50"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Roast Style + Decaf Only */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#63564D] mr-1">
              Style:
            </span>
            {ROAST_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setRoastStyle(style)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  roastStyle === style
                    ? "bg-[#B85A3A] text-white"
                    : "border border-[#E5DACD] bg-[#FAF6F0] text-[#1C1512] hover:border-[#B85A3A]/50"
                }`}
              >
                {style}
              </button>
            ))}

            <button
              type="button"
              role="switch"
              aria-checked={decafOnly}
              onClick={() => setDecafOnly((prev) => !prev)}
              data-testid="filter-decaf-toggle"
              className={`ml-1 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                decafOnly
                  ? "bg-[#3E5C49] text-white"
                  : "border border-[#3E5C49]/40 bg-[#3E5C49]/10 text-[#3E5C49] hover:bg-[#3E5C49]/20"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  decafOnly ? "bg-white" : "bg-[#3E5C49]"
                }`}
              />
              Decaf Only
            </button>
          </div>
        </div>
      </div>

      {/* Active Result Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#63564D]">
        <p data-testid="catalog-count">
          Showing{" "}
          <strong className="font-mono text-[#1C1512]">{filtered.length}</strong>{" "}
          of{" "}
          <strong className="font-mono text-[#1C1512]">{products.length}</strong>{" "}
          single-origin coffees
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            data-testid="clear-filters-btn"
            className="inline-flex items-center gap-1 rounded-full border border-[#E5DACD] bg-white px-3 py-1 text-xs font-semibold text-[#B85A3A] hover:bg-[#F2EAE0] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Clear Filters
          </button>
        )}
      </div>

      {/* Grid or Empty Filter Result */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACD] bg-white p-12 text-center space-y-3">
          <h3 className="font-editorial text-2xl font-semibold text-[#1C1512]">
            No coffees match those exact filters
          </h3>
          <p className="text-sm text-[#63564D] max-w-md mx-auto">
            Try widening your roast style or clearing your tasting note query to
            see all 9 seasonal micro-lots.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-2 rounded-full bg-[#B85A3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9B472B] cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div
          data-testid="catalog-grid"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((product) => (
            <CoffeeCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
