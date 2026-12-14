"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import {
  formatMoney,
  type ProductWithStats,
} from "@/lib/coffee-constants";
import { RoastSpectrum } from "./RoastSpectrum";
import { useStore } from "./StoreProvider";

export function CoffeeCard({ product }: { product: ProductWithStats }) {
  const { addToCart } = useStore();
  const [adding, setAdding] = useState(false);

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    await addToCart({
      productId: product.id,
      size: "10oz",
      grind: "Whole Bean",
      purchaseType: "one_time",
      quantity: 1,
      openDrawer: true,
    });
    setAdding(false);
  }

  return (
    <article
      data-testid={`coffee-card-${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[#E5DACD] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C9B7A3] hover:shadow-xl"
    >
      {/* Tactile Warm Linen Media Well with Custom Bag Radial Halo */}
      <Link
        href={`/beans/${product.slug}`}
        className="relative flex h-64 items-center justify-center overflow-hidden bg-[#F2EAE0] p-6"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 54%, ${product.accentColor}66 0%, ${product.accentColor}1A 52%, transparent 76%)`,
        }}
      >
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1C1512] shadow-2xs backdrop-blur-xs">
            {product.roaster}
          </span>
          {product.decaf && (
            <span className="rounded-full bg-[#3E5C49] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
              Decaf
            </span>
          )}
        </div>

        <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1C1512] backdrop-blur-xs">
          <Star className="h-3 w-3 fill-[#B85A3A] text-[#B85A3A]" />
          {product.avgRating.toFixed(1)}
        </span>

        <img
          src={product.imagePath}
          alt={`${product.roaster} ${product.name} — ${product.origin}`}
          className="h-52 w-auto object-contain pouch-shadow transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-1"
        />
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#63564D]">
                {product.origin} · {product.process}
              </p>
              <Link
                href={`/beans/${product.slug}`}
                className="mt-0.5 block font-editorial text-2xl font-semibold text-[#1C1512] transition-colors group-hover:text-[#B85A3A]"
              >
                {product.name}
              </Link>
            </div>
            <div className="text-right shrink-0">
              <p className="font-mono text-base font-bold text-[#1C1512] tabular-nums">
                {formatMoney(product.price10ozCents)}
              </p>
              <p className="font-mono text-[10px] text-[#63564D]">10oz bag</p>
            </div>
          </div>

          {/* Tasting Note Flavor Chips */}
          <div className="flex flex-wrap gap-1.5">
            {product.tastingNotes.map((note) => (
              <span
                key={note}
                className="rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-2.5 py-0.5 text-xs font-medium text-[#1C1512]"
              >
                {note}
              </span>
            ))}
          </div>

          {/* Traditional <-> Modern Spectrum */}
          <div className="pt-1">
            <RoastSpectrum scale={product.roastScale} compact />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 border-t border-[#F2EAE0] pt-4">
          <Link
            href={`/beans/${product.slug}`}
            className="flex-1 rounded-full border border-[#E5DACD] bg-[#FAF6F0] py-2 text-center text-xs font-semibold text-[#1C1512] transition-colors hover:border-[#1C1512] hover:bg-[#1C1512] hover:text-[#FAF6F0]"
          >
            View Roast Specs
          </Link>
          <button
            type="button"
            disabled={adding}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1 rounded-full bg-[#B85A3A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#9B472B] disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {adding ? "Adding" : "Quick Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
