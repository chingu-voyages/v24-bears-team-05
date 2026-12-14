"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coffee,
  MapPin,
  Minus,
  Mountain,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import type { ReviewRow } from "@/db/schema";
import {
  BAG_SIZES,
  BREW_GUIDES,
  GRIND_OPTIONS,
  formatMoney,
  getBasePriceForSize,
  getUnitPriceCents,
  type BagSize,
  type BrewSlug,
  type GrindOption,
  type ProductWithStats,
  type PurchaseType,
} from "@/lib/coffee-constants";
import { RoastSpectrum } from "./RoastSpectrum";
import { CoffeeCard } from "./CoffeeCard";
import { useStore } from "./StoreProvider";

const REVIEW_BREW_METHODS = [
  "Chemex",
  "AeroPress",
  "Pour Over",
  "Espresso",
  "French Press",
  "Drip",
] as const;

export function CoffeeDetailClient({
  product,
  initialReviews,
  related,
}: {
  product: ProductWithStats;
  initialReviews: ReviewRow[];
  related: ProductWithStats[];
}) {
  const { addToCart, user, guest, notify } = useStore();

  const [size, setSize] = useState<BagSize>("10oz");
  const [grind, setGrind] = useState<GrindOption>("Whole Bean");
  const [purchaseType, setPurchaseType] = useState<PurchaseType>("one_time");
  const [cadenceWeeks, setCadenceWeeks] = useState<number>(2);
  const [quantity, setQuantity] = useState<number>(1);
  const [adding, setAdding] = useState(false);

  // Reviews live state
  const [reviews, setReviews] = useState<ReviewRow[]>(initialReviews);
  const [avgRating, setAvgRating] = useState<number>(product.avgRating);
  const [reviewCount, setReviewCount] = useState<number>(product.reviewCount);

  const [authorName, setAuthorName] = useState<string>(
    user ? user.name : guest.name.replace(" (Guest)", "")
  );
  const [rating, setRating] = useState<number>(5);
  const [brewMethod, setBrewMethod] = useState<string>("Pour Over");
  const [reviewBody, setReviewBody] = useState<string>("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const basePriceCents = getBasePriceForSize(product, size);
  const unitPriceCents = getUnitPriceCents(product, size, purchaseType);
  const totalLineCents = unitPriceCents * quantity;
  const subUnitPriceCents = getUnitPriceCents(product, size, "subscription");

  const recommendedGuide =
    BREW_GUIDES[(product.recommendedBrew as BrewSlug) || "pourover"] ||
    BREW_GUIDES.pourover;

  async function handleAddToBag() {
    setAdding(true);
    await addToCart({
      productId: product.id,
      size,
      grind,
      purchaseType,
      cadenceWeeks: purchaseType === "subscription" ? cadenceWeeks : null,
      quantity,
      openDrawer: true,
    });
    setAdding(false);
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setReviewError(null);
    setReviewBusy(true);
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim() || undefined,
          rating,
          brewMethod,
          body: reviewBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Could not submit review");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setAvgRating(data.avgRating);
      setReviewCount(data.reviewCount);
      setReviewBody("");
      notify("Tasting review published — thank you!", "success");
    } catch {
      setReviewError("Network error while saving review.");
    } finally {
      setReviewBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-20">
      {/* Breadcrumb */}
      <div>
        <Link
          href="/beans"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#63564D] hover:text-[#B85A3A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Single Origins
        </Link>
      </div>

      {/* Main Split PDP */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Framed Pouch Well & Specs */}
        <div className="lg:col-span-6 space-y-5 lg:sticky lg:top-24">
          <div
            className="relative flex min-h-[420px] sm:min-h-[520px] items-center justify-center rounded-[2.25rem] border border-[#E5DACD] bg-[#F2EAE0] p-10"
            style={{
              backgroundImage: `radial-gradient(circle at 50% 52%, ${product.accentColor}70 0%, ${product.accentColor}1E 50%, transparent 74%)`,
            }}
          >
            <div className="absolute left-5 top-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/95 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#1C1512] shadow-2xs">
                {product.roaster}
              </span>
              {product.decaf && (
                <span className="rounded-full bg-[#3E5C49] px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-white">
                  Water-Process Decaf
                </span>
              )}
            </div>

            <img
              src={product.imagePath}
              alt={`${product.roaster} ${product.name}`}
              className="h-80 sm:h-96 w-auto object-contain pouch-shadow-lg transition-transform duration-500 hover:scale-105"
            />
          </div>

          {/* Origin Metadata Bento */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#E5DACD] bg-white p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#63564D]">
                <MapPin className="h-3.5 w-3.5 text-[#B85A3A]" />
                Origin
              </div>
              <p className="mt-1 font-semibold text-sm text-[#1C1512]">
                {product.origin}
              </p>
              <p className="text-xs text-[#63564D] truncate">{product.region}</p>
            </div>
            <div className="rounded-2xl border border-[#E5DACD] bg-white p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#63564D]">
                <Sparkles className="h-3.5 w-3.5 text-[#3E5C49]" />
                Process
              </div>
              <p className="mt-1 font-semibold text-sm text-[#1C1512]">
                {product.process}
              </p>
              <p className="text-xs text-[#63564D]">Small-lot milled</p>
            </div>
            <div className="rounded-2xl border border-[#E5DACD] bg-white p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#63564D]">
                <Mountain className="h-3.5 w-3.5 text-[#B85A3A]" />
                Elevation
              </div>
              <p className="mt-1 font-mono font-semibold text-sm text-[#1C1512]">
                {product.elevation}
              </p>
              <p className="text-xs text-[#63564D]">High-grown</p>
            </div>
          </div>
        </div>

        {/* Right: Tasting Profile & Interactive Purchase Configurator */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#B85A3A]">
                {product.roaster} · {product.origin}
              </span>
              <a
                href="#tasting-reviews"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DACD] bg-white px-3 py-1 text-xs font-semibold text-[#1C1512] hover:border-[#B85A3A]"
              >
                <Star className="h-3.5 w-3.5 fill-[#B85A3A] text-[#B85A3A]" />
                <span data-testid="pdp-avg-rating" className="font-mono">
                  {avgRating.toFixed(1)}
                </span>
                <span className="text-[#63564D]">
                  ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                </span>
              </a>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#1C1512]">
              {product.name}
            </h1>

            {/* Tasting Notes */}
            <div className="flex flex-wrap gap-2 pt-1">
              {product.tastingNotes.map((note) => (
                <span
                  key={note}
                  className="rounded-full border border-[#E5DACD] bg-white px-3.5 py-1 text-xs font-semibold text-[#1C1512]"
                >
                  {note}
                </span>
              ))}
            </div>

            <p className="text-base leading-relaxed text-[#63564D] pt-1">
              {product.description}
            </p>

            {/* Traditional <-> Modern Spectrum */}
            <div className="rounded-2xl border border-[#E5DACD] bg-white p-4">
              <RoastSpectrum scale={product.roastScale} />
            </div>
          </div>

          {/* Purchase Configurator Card */}
          <div className="rounded-3xl border border-[#E5DACD] bg-white p-6 shadow-xs space-y-6">
            {/* Step 1: Bag Size */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#63564D]">
                  1. Bag Size
                </span>
                <span className="font-mono text-xs text-[#63564D]">
                  Roasted to order
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {BAG_SIZES.map((s) => {
                  const pCents = getBasePriceForSize(product, s);
                  const active = size === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      data-testid={`size-${s}`}
                      className={`flex flex-col items-center rounded-2xl border px-3 py-3 transition-all cursor-pointer ${
                        active
                          ? "border-[#B85A3A] bg-[#FAF6F0] ring-2 ring-[#B85A3A]/20"
                          : "border-[#E5DACD] bg-white hover:border-[#1C1512]/40"
                      }`}
                    >
                      <span className="font-semibold text-sm text-[#1C1512]">
                        {s}
                      </span>
                      <span className="font-mono text-xs text-[#63564D] mt-0.5 tabular-nums">
                        {formatMoney(pCents)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Grind Selection */}
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-2.5">
                2. Grind Setting
              </span>
              <div className="flex flex-wrap gap-2">
                {GRIND_OPTIONS.map((g) => {
                  const active = grind === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGrind(g)}
                      data-testid={`grind-${g.toLowerCase().replace(/\s+/g, "-")}`}
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#1C1512] text-[#FAF6F0]"
                          : "border border-[#E5DACD] bg-[#FAF6F0] text-[#1C1512] hover:border-[#1C1512]/50"
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Purchase Type (One-Time vs Subscribe & Save 10%) */}
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#63564D]">
                3. Frequency
              </span>

              <button
                type="button"
                onClick={() => setPurchaseType("one_time")}
                data-testid="purchase-one-time"
                className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  purchaseType === "one_time"
                    ? "border-[#1C1512] bg-[#FAF6F0]"
                    : "border-[#E5DACD] bg-white hover:border-[#1C1512]/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      purchaseType === "one_time"
                        ? "border-[#1C1512] bg-[#1C1512] text-white"
                        : "border-[#CBB8A6]"
                    }`}
                  >
                    {purchaseType === "one_time" && (
                      <Check className="h-3 w-3" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#1C1512]">
                      One-Time Purchase
                    </p>
                    <p className="text-xs text-[#63564D]">
                      Freshly roasted &amp; shipped within 24 hours
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#1C1512] tabular-nums">
                  {formatMoney(basePriceCents)}
                </span>
              </button>

              <div
                className={`rounded-2xl border transition-all ${
                  purchaseType === "subscription"
                    ? "border-[#3E5C49] bg-[#3E5C49]/8 ring-2 ring-[#3E5C49]/15"
                    : "border-[#E5DACD] bg-white hover:border-[#3E5C49]/50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPurchaseType("subscription")}
                  data-testid="purchase-subscription"
                  className="flex w-full items-center justify-between p-4 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        purchaseType === "subscription"
                          ? "border-[#3E5C49] bg-[#3E5C49] text-white"
                          : "border-[#CBB8A6]"
                      }`}
                    >
                      {purchaseType === "subscription" && (
                        <Check className="h-3 w-3" />
                      )}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#1C1512]">
                          Subscribe &amp; Save (10% off)
                        </span>
                        <span className="rounded-full bg-[#3E5C49] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                          SAVE 10%
                        </span>
                      </div>
                      <p className="text-xs text-[#63564D]">
                        Auto-roast deliveries · skip or pause anytime
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <span className="block text-sm font-bold text-[#3E5C49]">
                      {formatMoney(subUnitPriceCents)}
                    </span>
                    <span className="block text-[11px] text-[#63564D] line-through">
                      {formatMoney(basePriceCents)}
                    </span>
                  </div>
                </button>

                {purchaseType === "subscription" && (
                  <div className="flex items-center gap-2 border-t border-[#3E5C49]/20 px-4 py-3">
                    <RefreshCw className="h-3.5 w-3.5 text-[#3E5C49]" />
                    <span className="text-xs font-medium text-[#1C1512]">
                      Delivery cadence:
                    </span>
                    {[2, 4].map((weeks) => (
                      <button
                        key={weeks}
                        type="button"
                        onClick={() => setCadenceWeeks(weeks)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          cadenceWeeks === weeks
                            ? "bg-[#3E5C49] text-white"
                            : "bg-white border border-[#E5DACD] text-[#1C1512]"
                        }`}
                      >
                        Every {weeks} weeks
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quantity + Add to Bag CTA */}
            <div className="flex items-center gap-3 pt-1">
              <div className="inline-flex items-center rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease bag quantity"
                  className="p-2.5 text-[#1C1512] hover:text-[#B85A3A] cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center font-mono text-sm font-bold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase bag quantity"
                  className="p-2.5 text-[#1C1512] hover:text-[#B85A3A] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={adding}
                onClick={handleAddToBag}
                data-testid="pdp-add-to-bag"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#B85A3A]/20 transition-all hover:bg-[#9B472B] disabled:opacity-60 cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                {adding
                  ? "Adding to Bag..."
                  : `Add to Bag · ${formatMoney(totalLineCents)}`}
              </button>
            </div>
          </div>

          {/* Recommended Brew Method Card */}
          <Link
            href={`/brew-guides/${recommendedGuide.slug}`}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E5DACD] bg-[#F2EAE0]/70 p-4 transition-colors hover:border-[#B85A3A]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#B85A3A] border border-[#E5DACD]">
                <Coffee className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#3E5C49] font-semibold">
                  Roaster Recommended Brew
                </p>
                <p className="font-editorial text-lg font-semibold text-[#1C1512] group-hover:text-[#B85A3A]">
                  {recommendedGuide.name}
                </p>
                <p className="text-xs text-[#63564D]">
                  Open live 1:{recommendedGuide.waterRatio} ratio calculator &amp;
                  step countdown timer
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#63564D] transition-transform group-hover:translate-x-1 group-hover:text-[#B85A3A]" />
          </Link>
        </div>
      </div>

      {/* Community Tasting Reviews Section */}
      <section
        id="tasting-reviews"
        className="border-t border-[#E5DACD] pt-14 grid grid-cols-1 gap-10 lg:grid-cols-12"
      >
        {/* Left: Review Form */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-[#E5DACD] bg-white p-6 sm:p-7 space-y-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#B85A3A]">
                Community Cupping Log
              </p>
              <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1512]">
                Log Your Tasting Note
              </h2>
              <p className="mt-1 text-sm text-[#63564D]">
                Share how you brewed {product.name} and what notes stood out in
                your cup.
              </p>
            </div>

            {reviewError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                {reviewError}
              </div>
            )}

            <form
              onSubmit={handleReviewSubmit}
              data-testid="review-form"
              className="space-y-4"
            >
              {/* Star Rating Picker */}
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-2">
                  Rating
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      data-testid={`review-star-${star}`}
                      className="rounded-lg p-1 hover:bg-[#F2EAE0] cursor-pointer"
                    >
                      <Star
                        className={`h-6 w-6 transition-colors ${
                          star <= rating
                            ? "fill-[#B85A3A] text-[#B85A3A]"
                            : "text-[#D4C5B4]"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-mono text-xs font-semibold text-[#1C1512]">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="review-author"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1"
                  >
                    Your Name
                  </label>
                  <input
                    id="review-author"
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Hannah M."
                    className="w-full rounded-xl border border-[#E5DACD] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="review-brew"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1"
                  >
                    Brew Method
                  </label>
                  <select
                    id="review-brew"
                    value={brewMethod}
                    onChange={(e) => setBrewMethod(e.target.value)}
                    data-testid="review-brew-select"
                    className="w-full rounded-xl border border-[#E5DACD] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:bg-white focus:outline-none"
                  >
                    {REVIEW_BREW_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-body"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1"
                >
                  Tasting Notes &amp; Brew Impressions
                </label>
                <textarea
                  id="review-body"
                  rows={4}
                  required
                  minLength={5}
                  value={reviewBody}
                  onChange={(e) => setReviewBody(e.target.value)}
                  data-testid="review-body-input"
                  placeholder="How did the extraction taste? Any favorite ratio or pairing?"
                  className="w-full rounded-xl border border-[#E5DACD] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={reviewBusy}
                data-testid="submit-review-btn"
                className="w-full rounded-full bg-[#1C1512] py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#B85A3A] disabled:opacity-60 cursor-pointer"
              >
                {reviewBusy ? "Publishing Note..." : "Publish Tasting Review"}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Existing Reviews List */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1512]">
                Verified Tasting Notes ({reviewCount})
              </h2>
              <p className="text-sm text-[#63564D]">
                Average cupping score:{" "}
                <strong className="font-mono text-[#1C1512]">
                  {avgRating.toFixed(1)} / 5.0
                </strong>
              </p>
            </div>
          </div>

          <div className="space-y-4" data-testid="reviews-list">
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-[#E5DACD] bg-white p-8 text-center text-sm text-[#63564D]">
                Be the first home brewer to share tasting notes for{" "}
                {product.name}.
              </div>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  data-testid="review-card"
                  className="rounded-2xl border border-[#E5DACD] bg-white p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2EAE0] font-editorial text-sm font-semibold text-[#1C1512]">
                        {rev.authorName.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#1C1512]">
                          {rev.authorName}
                        </p>
                        <p className="font-mono text-[11px] text-[#63564D]">
                          {new Date(rev.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#F2EAE0] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#1C1512]">
                        Brewed on {rev.brewMethod}
                      </span>
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${rev.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-[#B85A3A] text-[#B85A3A]"
                                : "text-[#E5DACD]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-[#3B302A]">
                    {rev.body}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Roasts */}
      {related.length > 0 && (
        <section className="border-t border-[#E5DACD] pt-14 space-y-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#3E5C49]">
                Explore More Origins
              </p>
              <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#1C1512]">
                Pair With Another Roaster
              </h2>
            </div>
            <Link
              href="/beans"
              className="text-sm font-semibold text-[#B85A3A] hover:underline"
            >
              View full catalog →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((p) => (
              <CoffeeCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
