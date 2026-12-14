import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Flame,
  HandHeart,
  Leaf,
  Sparkles,
  Sun,
} from "lucide-react";
import { getAllProductsWithStats } from "@/lib/queries";
import { BREW_GUIDES } from "@/lib/coffee-constants";
import { CoffeeCard } from "@/components/CoffeeCard";
import { BeanMatcherQuiz } from "@/components/BeanMatcherQuiz";
import { HomeHeroCta } from "@/components/HomeHeroCta";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getAllProductsWithStats();

  const heroPouchLeft = products.find(
    (p) => p.slug === "geckos-ethiopia-bensa_shantawene"
  );
  const heroPouchCenter = products.find((p) => p.slug === "bear-kenya-bungoma");
  const heroPouchRight = products.find(
    (p) => p.slug === "tucan-mexico-paraiso_mexicano"
  );

  // Featured 6 representing all 3 roasters evenly
  const featuredSlugs = [
    "bear-kenya-bungoma",
    "geckos-ethiopia-bensa_shantawene",
    "tucan-ethiopia-ethiopia_raro",
    "bear-mexico-chiapas",
    "geckos-rwanda-nyaruguru",
    "tucan-mexico-paraiso_mexicano",
  ];
  const featured = featuredSlugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const brewGuideList = [
    BREW_GUIDES.chemex,
    BREW_GUIDES.aeropress,
    BREW_GUIDES.pourover,
  ];

  return (
    <div className="space-y-24 pb-8">
      {/* 1. Asymmetric Editorial Split Hero */}
      <section className="relative overflow-hidden border-b border-[#E5DACD] bg-gradient-to-b from-[#FAF6F0] via-[#FAF6F0] to-[#F2EAE0]/70">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          {/* Editorial Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DACD] bg-white px-3.5 py-1.5 text-xs font-medium text-[#63564D] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#3E5C49]" />
              <span>Small-Batch Roastery · Bear Coffee, Geckos &amp; Tucans</span>
            </div>

            <h1 className="font-editorial text-4xl font-semibold leading-[1.06] tracking-tight text-[#1C1512] sm:text-5xl lg:text-[3.65rem]">
              Single-origin lots, roasted to order for{" "}
              <span className="italic text-[#B85A3A]">unhurried mornings.</span>
            </h1>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#63564D]">
              Nine seasonal micro-lots from Kenya, Ethiopia, Mexico, Rwanda,
              Peru, Honduras, and East Timor — each mapped on our{" "}
              <strong className="font-semibold text-[#1C1512]">
                Traditional to Modern
              </strong>{" "}
              flavor spectrum and shipped within 24 hours of roast.
            </p>

            <HomeHeroCta />

            {/* Roastery Trust Spec Strip */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#E5DACD] pt-6 max-w-lg">
              <div>
                <p className="font-mono text-lg font-bold text-[#1C1512]">
                  9 Lots
                </p>
                <p className="text-xs text-[#63564D]">7 Direct Origins</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-[#1C1512]">
                  24 hrs
                </p>
                <p className="text-xs text-[#63564D]">Roast to Dispatch</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-[#3E5C49]">
                  3–4×
                </p>
                <p className="text-xs text-[#63564D]">Above Fair Trade</p>
              </div>
            </div>
          </div>

          {/* Floating Trio of Authentic Chingu Coffee Pouches */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto flex min-h-[340px] sm:min-h-[420px] max-w-xl items-center justify-center rounded-[2rem] border border-[#E5DACD] bg-[#F2EAE0] p-6 sm:p-10 shadow-inner">
              {/* Warm concentric roastery backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[2rem]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 50% 48%, rgba(184,90,58,0.16) 0%, rgba(62,92,73,0.09) 46%, transparent 74%)",
                }}
              />

              {/* Left Pouch */}
              {heroPouchLeft && (
                <Link
                  href={`/beans/${heroPouchLeft.slug}`}
                  className="group relative z-10 -mr-10 sm:-mr-12 mt-10 w-32 sm:w-44 -rotate-6 transition-all duration-500 hover:z-30 hover:-translate-y-2 hover:rotate-0 animate-float-delayed"
                >
                  <img
                    src={heroPouchLeft.imagePath}
                    alt={`${heroPouchLeft.roaster} ${heroPouchLeft.name}`}
                    className="w-full h-auto object-contain pouch-shadow"
                  />
                </Link>
              )}

              {/* Center Hero Pouch */}
              {heroPouchCenter && (
                <Link
                  href={`/beans/${heroPouchCenter.slug}`}
                  className="group relative z-20 w-40 sm:w-52 transition-all duration-500 hover:scale-105 animate-float-slow"
                >
                  <img
                    src={heroPouchCenter.imagePath}
                    alt={`${heroPouchCenter.roaster} ${heroPouchCenter.name}`}
                    className="w-full h-auto object-contain pouch-shadow-lg"
                  />
                </Link>
              )}

              {/* Right Pouch */}
              {heroPouchRight && (
                <Link
                  href={`/beans/${heroPouchRight.slug}`}
                  className="group relative z-10 -ml-10 sm:-ml-12 mt-12 w-32 sm:w-44 rotate-6 transition-all duration-500 hover:z-30 hover:-translate-y-2 hover:rotate-0 animate-float-delayed"
                >
                  <img
                    src={heroPouchRight.imagePath}
                    alt={`${heroPouchRight.roaster} ${heroPouchRight.name}`}
                    className="w-full h-auto object-contain pouch-shadow"
                  />
                </Link>
              )}

              {/* Floating Tasting Card Stamp */}
              <div className="absolute -bottom-4 left-4 right-4 sm:left-6 sm:right-auto z-30 flex items-center gap-3 rounded-2xl border border-[#E5DACD] bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3E5C49]/15 text-[#3E5C49]">
                  <Flame className="h-4 w-4" />
                </div>
                <div className="text-xs leading-snug">
                  <p className="font-semibold text-[#1C1512]">
                    Roast Dispatch: Today&apos;s Small Batch
                  </p>
                  <p className="font-mono text-[11px] text-[#63564D]">
                    Bungoma · Bensa Shantawene · Paraiso Mexicano
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Single Origins Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B85A3A]">
              Fresh Off The Drum
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1512]">
              Seasonal Single Origins
            </h2>
          </div>
          <Link
            href="/beans"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1512] hover:text-[#B85A3A] transition-colors"
          >
            Browse all 9 coffees &amp; flavor filters
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <CoffeeCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. Direct-Trade Roastery Values Band (honoring original Bear Coffee photography) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2.25rem] border border-[#E5DACD] bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Copy & 4 Values */}
            <div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-center space-y-8">
              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#3E5C49]">
                  Direct-Trade Collective
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1512] leading-tight">
                  Only the best quality roasts pass our cupping table.
                </h2>
                <p className="text-base leading-relaxed text-[#63564D]">
                  Each batch is roasted with the intent of creating a genuine
                  connection — honoring the hands that harvested the cherries
                  and the home brewer dialing in their morning cup.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3.5 rounded-2xl bg-[#FAF6F0] p-4 border border-[#E5DACD]/70">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B85A3A]/15 text-[#B85A3A]">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-base font-semibold text-[#1C1512]">
                      Roasted Weekly
                    </h3>
                    <p className="mt-0.5 text-xs text-[#63564D] leading-relaxed">
                      Small-drum roasts Mon–Fri, sealed in degassing valves and
                      dispatched within 24 hours.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl bg-[#FAF6F0] p-4 border border-[#E5DACD]/70">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B85A3A]/15 text-[#B85A3A]">
                    <Sun className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-base font-semibold text-[#1C1512]">
                      Small Harvests
                    </h3>
                    <p className="mt-0.5 text-xs text-[#63564D] leading-relaxed">
                      High-elevation micro-lots curated seasonally with
                      transparent elevation and process specs.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl bg-[#FAF6F0] p-4 border border-[#E5DACD]/70">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3E5C49]/15 text-[#3E5C49]">
                    <Leaf className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-base font-semibold text-[#1C1512]">
                      Sustainably Harvested
                    </h3>
                    <p className="mt-0.5 text-xs text-[#63564D] leading-relaxed">
                      Shade-grown ecosystems and chemical-free Swiss &amp;
                      Mountain Water decaffeination.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl bg-[#FAF6F0] p-4 border border-[#E5DACD]/70">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3E5C49]/15 text-[#3E5C49]">
                    <HandHeart className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-base font-semibold text-[#1C1512]">
                      Fair Wages to Farmers
                    </h3>
                    <p className="mt-0.5 text-xs text-[#63564D] leading-relaxed">
                      Direct partnerships paying 3–4× baseline Fair Trade prices
                      directly to producer cooperatives.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Authentic Editorial Photo Collage */}
            <div className="grid grid-cols-2 gap-3 bg-[#F2EAE0] p-4 sm:p-6 lg:col-span-5">
              <div className="col-span-2 overflow-hidden rounded-2xl h-52 sm:h-60">
                <img
                  src="/images/editorial/action-coffee.webp"
                  alt="Barista pouring fresh filter coffee"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-2xl h-44 sm:h-52">
                <img
                  src="/images/editorial/plant.webp"
                  alt="Coffee cherry plant at origin farm"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-2xl h-44 sm:h-52">
                <img
                  src="/images/editorial/bean-sorting.webp"
                  alt="Hand sorting freshly harvested coffee beans"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive Bean Matcher Quiz Section */}
      <section
        id="bean-matcher"
        className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-[2.25rem] border border-[#E5DACD] bg-[#F2EAE0]/75 p-6 sm:p-10 lg:p-12">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#B85A3A]">
                <Sparkles className="h-3.5 w-3.5" />
                30-Second Flavor Sommelier
              </span>
              <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1512]">
                Find Your Ideal Roast
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#63564D]">
              Answer three quick tasting &amp; brew questions to pinpoint your
              highest-compatibility single origin.
            </p>
          </div>
          <BeanMatcherQuiz products={products} />
        </div>
      </section>

      {/* 5. Interactive Brew Guides Showcase */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#3E5C49]">
              Dial In Every Pour
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1512]">
              Interactive Brew Guides &amp; Timers
            </h2>
          </div>
          <Link
            href="/brew-guides"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1512] hover:text-[#B85A3A]"
          >
            Explore all brewing methods
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {brewGuideList.map((guide) => (
            <Link
              key={guide.slug}
              href={`/brew-guides/${guide.slug}`}
              className="group overflow-hidden rounded-3xl border border-[#E5DACD] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-60 overflow-hidden bg-[#F2EAE0]">
                <img
                  src={guide.heroImage}
                  alt={guide.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1512]/70 via-[#1C1512]/10 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                  <span className="font-editorial text-2xl font-semibold">
                    {guide.shortName}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 font-mono text-xs backdrop-blur-md">
                    <Clock className="h-3 w-3" />
                    {guide.totalTimeLabel}
                  </span>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-sm leading-relaxed text-[#63564D]">
                  {guide.tagline}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {guide.qualities.map((q) => (
                    <span
                      key={q}
                      className="rounded-full bg-[#FAF6F0] border border-[#E5DACD] px-2.5 py-0.5 text-[11px] font-medium text-[#1C1512]"
                    >
                      {q}
                    </span>
                  ))}
                </div>
                <div className="pt-2 flex items-center justify-between text-xs font-semibold text-[#B85A3A]">
                  <span>Open Ratio Calculator &amp; Timer</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Espresso Editorial Manifesto Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-[2.25rem] bg-[#1C1512] p-8 sm:p-12 text-[#FAF6F0] lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E8C5A5]">
              Small Roasts. Big Impact.
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight">
              Three roasters, one shared roasting house, zero shortcuts.
            </h2>
            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#D8CBC0]">
              We started Bear Coffee because the coffee aisle was crowded with
              flashy labels and stale beans. Instead, we put every ounce of
              attention into farmgate partnerships, transparent roast dates, and
              flavor notes you can actually taste.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full bg-[#FAF6F0] px-5 py-2.5 text-sm font-semibold text-[#1C1512] hover:bg-[#E8C5A5] transition-colors"
              >
                Read Our Story
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/orders"
                className="inline-flex items-center gap-2 rounded-full border border-[#4D3D35] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] hover:border-[#E8C5A5] transition-colors"
              >
                Track Orders &amp; Subscriptions
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#3B2E28] h-64">
              <img
                src="/images/editorial/bean-mixing.webp"
                alt="Roaster cooling freshly roasted coffee beans"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
