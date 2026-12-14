import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BREW_GUIDES, type BrewSlug } from "@/lib/coffee-constants";
import { getAllProductsWithStats } from "@/lib/queries";
import { BrewGuideInteractive } from "@/components/BrewGuideInteractive";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = BREW_GUIDES[slug as BrewSlug];
  if (!guide) return { title: "Brew Guide Not Found" };
  return {
    title: guide.name,
    description: guide.description,
  };
}

export default async function BrewGuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = BREW_GUIDES[slug as BrewSlug];
  if (!guide) {
    notFound();
  }

  const allProducts = await getAllProductsWithStats();
  const recommendedCoffees = guide.recommendedSlugs
    .map((s) => allProducts.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <BrewGuideInteractive
      guide={guide}
      recommendedCoffees={recommendedCoffees}
    />
  );
}
