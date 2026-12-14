"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useStore } from "./StoreProvider";

export function HomeHeroCta() {
  const { openQuiz } = useStore();

  return (
    <div className="flex flex-wrap items-center gap-3.5 pt-2">
      <Link
        href="/beans"
        className="inline-flex items-center gap-2 rounded-full bg-[#B85A3A] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#B85A3A]/20 transition-all hover:-translate-y-0.5 hover:bg-[#9B472B]"
      >
        Shop Single Origins
        <ArrowRight className="h-4 w-4" />
      </Link>
      <button
        type="button"
        onClick={openQuiz}
        data-testid="hero-get-matched"
        className="inline-flex items-center gap-2 rounded-full border border-[#1C1512]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#1C1512] transition-all hover:-translate-y-0.5 hover:border-[#1C1512] hover:bg-[#F2EAE0] cursor-pointer"
      >
        <Sparkles className="h-4 w-4 text-[#B85A3A]" />
        Get Matched
      </button>
    </div>
  );
}
