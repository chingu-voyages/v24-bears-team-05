import React from "react";
import type { Metadata } from "next";
import { getAllProductsWithStats } from "@/lib/queries";
import { BeansCatalogClient } from "@/components/BeansCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Single-Origin Coffee Catalog",
  description:
    "Filter 9 small-batch single-origin coffees across Bear Coffee, Geckos, and Tucans by roaster, origin, roast scale, decaf, and tasting notes.",
};

export default async function BeansPage({
  searchParams,
}: {
  searchParams: Promise<{ roaster?: string; decaf?: string }>;
}) {
  const params = await searchParams;
  const products = await getAllProductsWithStats();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B85A3A]">
          Current Roastery Lineup
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#1C1512]">
          Single-Origin Coffees
        </h1>
        <p className="text-base leading-relaxed text-[#63564D]">
          Curated seasonal harvests roasted to order by{" "}
          <strong className="text-[#1C1512]">Bear Coffee</strong>,{" "}
          <strong className="text-[#1C1512]">Geckos</strong>, and{" "}
          <strong className="text-[#1C1512]">Tucans</strong>. Filter by roaster,
          tasting notes, or Traditional-to-Modern roast style.
        </p>
      </div>

      <BeansCatalogClient
        products={products}
        initialRoaster={params.roaster || "All"}
        initialDecaf={params.decaf === "true"}
      />
    </div>
  );
}
