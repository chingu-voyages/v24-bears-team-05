import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { FAQ_ENTRIES } from "@/lib/coffee-constants";
import { FaqAccordion } from "@/components/FaqAccordion";
import { RoastSpectrum } from "@/components/RoastSpectrum";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about Bear Coffee roasting schedules, Traditional-to-Modern flavor profiles, direct-trade pricing, and Subscribe & Save orders.",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B85A3A]">
          Roastery Help Desk
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#1C1512]">
          Frequently Asked Questions
        </h1>
        <p className="text-base text-[#63564D]">
          Everything you need to know about our Traditional-to-Modern roast
          scale, direct-trade sourcing, fresh shipping, and subscriptions. Reach
          us anytime at{" "}
          <span className="font-mono text-[#1C1512]">
            hello@bearcoffee.roast
          </span>
          .
        </p>
      </div>

      {/* Visual Reference Card for Traditional <-> Modern */}
      <div className="rounded-3xl border border-[#E5DACD] bg-[#F2EAE0]/70 p-6 space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-editorial text-xl font-semibold text-[#1C1512]">
            Quick Guide: The Traditional ↔ Modern Flavor Scale
          </h2>
          <Link
            href="/beans"
            className="text-xs font-semibold text-[#B85A3A] hover:underline"
          >
            Filter catalog by roast style →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-4 border border-[#E5DACD] space-y-2">
            <RoastSpectrum scale={1} />
            <p className="text-xs text-[#63564D]">
              <strong>1–2 Traditional:</strong> Dark chocolate, molasses, cane
              sugar, pecan pie &amp; velvety body.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-4 border border-[#E5DACD] space-y-2">
            <RoastSpectrum scale={3} />
            <p className="text-xs text-[#63564D]">
              <strong>3 Balanced:</strong> Sweet Bing cherry, black tea
              silkiness &amp; rich cocoa harmony.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-4 border border-[#E5DACD] space-y-2">
            <RoastSpectrum scale={5} />
            <p className="text-xs text-[#63564D]">
              <strong>4–5 Modern:</strong> Lighter roasts bursting with peach
              tea, hibiscus, mango &amp; bright citrus.
            </p>
          </div>
        </div>
      </div>

      <FaqAccordion entries={FAQ_ENTRIES} />
    </div>
  );
}
