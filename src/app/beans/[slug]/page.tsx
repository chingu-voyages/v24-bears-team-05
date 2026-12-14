import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlugWithReviews } from "@/lib/queries";
import { CoffeeDetailClient } from "@/components/CoffeeDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!process.env.DATABASE_URL) {
    return { title: "Coffee Profile" };
  }
  const data = await getProductBySlugWithReviews(slug);
  if (!data) return { title: "Coffee Not Found" };
  return {
    title: `${data.product.name} (${data.product.origin})`,
    description: data.product.description,
  };
}

export default async function CoffeeProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getProductBySlugWithReviews(slug);
  if (!data) {
    notFound();
  }

  return (
    <CoffeeDetailClient
      product={data.product}
      initialReviews={data.reviews}
      related={data.related}
    />
  );
}
