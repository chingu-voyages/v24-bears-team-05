import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Clock, Droplets, Flame, Timer } from "lucide-react";
import { BREW_GUIDES } from "@/lib/coffee-constants";

export const metadata: Metadata = {
  title: "Interactive Brew Guides",
  description:
    "Step-by-step illustrated Chemex, AeroPress, and Kalita Pour-Over recipes with live coffee-to-water ratio calculators and countdown timers.",
};

export default function BrewGuidesIndexPage() {
  const guides = [
    BREW_GUIDES.chemex,
    BREW_GUIDES.aeropress,
    BREW_GUIDES.pourover,
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#3E5C49]">
          Roastery Brew Lab
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#1C1512]">
          Interactive Brew Guides
        </h1>
        <p className="text-base leading-relaxed text-[#63564D]">
          Every single-origin lot shines when extracted with intention. Choose
          your brewer below to unlock our live{" "}
          <strong className="text-[#1C1512]">
            Coffee-to-Water Ratio Calculator
          </strong>{" "}
          and built-in{" "}
          <strong className="text-[#1C1512]">Step Countdown Timer</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {guides.map((guide) => {
          const defaultCoffee =
            guide.defaultServings * guide.gramsCoffeePerServing;
          const defaultWater = defaultCoffee * guide.waterRatio;
          return (
            <Link
              key={guide.slug}
              href={`/brew-guides/${guide.slug}`}
              className="group flex flex-col overflow-hidden rounded-[2rem] border border-[#E5DACD] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-64 overflow-hidden bg-[#F2EAE0]">
                <img
                  src={guide.heroImage}
                  alt={guide.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1512]/75 via-[#1C1512]/15 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#E8C5A5]">
                      1:{guide.waterRatio} Ratio · {guide.waterTempF}°F
                    </p>
                    <h2 className="font-editorial text-2xl font-semibold">
                      {guide.shortName}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 font-mono text-xs backdrop-blur-md">
                    <Clock className="h-3.5 w-3.5" />
                    {guide.totalTimeLabel}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed text-[#63564D]">
                    {guide.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {guide.qualities.map((q) => (
                      <span
                        key={q}
                        className="rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-2.5 py-0.5 text-xs font-medium text-[#1C1512]"
                      >
                        {q}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 border-t border-[#F2EAE0] pt-4">
                  <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                    <div className="rounded-xl bg-[#FAF6F0] p-2">
                      <Flame className="mx-auto mb-1 h-3.5 w-3.5 text-[#B85A3A]" />
                      <span className="block font-bold text-[#1C1512]">
                        {defaultCoffee}g
                      </span>
                      <span className="text-[10px] text-[#63564D]">Coffee</span>
                    </div>
                    <div className="rounded-xl bg-[#FAF6F0] p-2">
                      <Droplets className="mx-auto mb-1 h-3.5 w-3.5 text-[#3E5C49]" />
                      <span className="block font-bold text-[#1C1512]">
                        {defaultWater}g
                      </span>
                      <span className="text-[10px] text-[#63564D]">Water</span>
                    </div>
                    <div className="rounded-xl bg-[#FAF6F0] p-2">
                      <Timer className="mx-auto mb-1 h-3.5 w-3.5 text-[#B85A3A]" />
                      <span className="block font-bold text-[#1C1512]">
                        5 Steps
                      </span>
                      <span className="text-[10px] text-[#63564D]">Timer</span>
                    </div>
                  </div>

                  <span className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1C1512] py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors group-hover:bg-[#B85A3A]">
                    Launch Interactive Guide
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
