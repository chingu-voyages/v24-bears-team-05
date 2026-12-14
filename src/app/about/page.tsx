import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Flame, HandHeart, Leaf } from "lucide-react";

export const metadata: Metadata = {
  title: "About Our Roastery",
  description:
    "How Bear Coffee, Geckos, and Tucans share one small-batch roasting house built around direct-trade farmers and transparent flavor.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#3E5C49]">
          Our Roastery Collective
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#1C1512] leading-tight">
          Three small teams, one shared roasting house, zero compromises.
        </h1>
        <p className="text-base sm:text-lg leading-relaxed text-[#63564D]">
          We started Bear Coffee because the specialty aisle was full of brands
          chasing glossy aesthetics while overlooking the farmers, pickers, and
          home brewers who make great coffee possible.
        </p>
      </div>

      {/* Hero Editorial Photo */}
      <div className="overflow-hidden rounded-[2.25rem] border border-[#E5DACD] bg-[#F2EAE0] h-72 sm:h-[420px]">
        <img
          src="/images/editorial/about.jpg"
          alt="Freshly roasted Bear Coffee whole beans"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Story Split */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-5 text-base leading-relaxed text-[#4F433C]">
          <h2 className="font-editorial text-3xl font-semibold text-[#1C1512]">
            People before hype.
          </h2>
          <p>
            Our priority is placed squarely on the coffee in your morning cup
            and the communities that grow it. Rather than buying anonymous
            commodity lots, our three partner roasters —{" "}
            <strong className="text-[#1C1512]">Bear Coffee</strong>,{" "}
            <strong className="text-[#1C1512]">Geckos</strong>, and{" "}
            <strong className="text-[#1C1512]">Tucans</strong> — share roasting
            infrastructure so we can channel every extra dollar into farmgate
            wages 3–4× above Fair Trade minimums.
          </p>
          <p>
            Each roaster brings a distinct perspective to the cupping table:
            Bear Coffee leans into clean volcanic washed African lots and
            black-honey Central American sweetness; Geckos champions expressive
            high-altitude Ethiopian naturals and water-process decafs; Tucans
            celebrates bold wet-hulled East Timor traditions alongside electric
            Guji fruit bombs.
          </p>
          <p>
            Every bag ships Monday through Friday within 24 hours of leaving the
            cooling tray, clearly stamped with its elevation, process, tasting
            notes, and Traditional-to-Modern roast index.
          </p>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-[#E5DACD] bg-white p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B85A3A]/15 text-[#B85A3A]">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-editorial text-lg font-semibold text-[#1C1512]">
                  Bear Coffee
                </h3>
                <p className="text-xs text-[#63564D] leading-relaxed">
                  Kenya Bungoma · Mexico Chiapas · Peru San Martin Decaf
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3E5C49]/15 text-[#3E5C49]">
                <Leaf className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-editorial text-lg font-semibold text-[#1C1512]">
                  Geckos Roasters
                </h3>
                <p className="text-xs text-[#63564D] leading-relaxed">
                  Ethiopia Bensa Shantawene · Rwanda Nyaruguru · Honduras El
                  Paraiso Decaf
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1C1512]/10 text-[#1C1512]">
                <HandHeart className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-editorial text-lg font-semibold text-[#1C1512]">
                  Tucans Roasters
                </h3>
                <p className="text-xs text-[#63564D] leading-relaxed">
                  Mexico Paraiso Mexicano · Ethiopia Raro · East Timor Tropical
                  Weather
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Triptych */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-[#E5DACD] h-56">
          <img
            src="/images/editorial/roastery-1.webp"
            alt="Roastery craft scene 1"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#E5DACD] h-56">
          <img
            src="/images/editorial/roastery-2.webp"
            alt="Roastery craft scene 2"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#E5DACD] h-56">
          <img
            src="/images/editorial/roastery-3.webp"
            alt="Roastery craft scene 3"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* CTA */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#E5DACD] bg-[#F2EAE0] p-8 sm:flex-row">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1512]">
            Have questions about roasting, decaf, or storage?
          </h2>
          <p className="mt-1 text-sm text-[#63564D]">
            Read our full Traditional-to-Modern scale guide and shipping FAQ.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/faq"
            className="inline-flex items-center gap-2 rounded-full border border-[#1C1512] bg-white px-5 py-2.5 text-sm font-semibold text-[#1C1512] hover:bg-[#1C1512] hover:text-white transition-colors"
          >
            Read FAQ
          </Link>
          <Link
            href="/beans"
            className="inline-flex items-center gap-2 rounded-full bg-[#B85A3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9B472B] transition-colors"
          >
            Shop Single Origins
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
