import React from "react";
import Link from "next/link";
import { BearSealLogo } from "./BearSealLogo";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-[#1C1512] text-[#FAF6F0]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <BearSealLogo className="h-11 w-11" inverted />
              <div>
                <p className="font-editorial text-2xl font-semibold text-[#FAF6F0]">
                  Bear Coffee
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#CBB8A6]">
                  Small-Batch Roastery Collective
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#D8CBC0]">
              Three independent small-batch roasters —{" "}
              <strong className="text-[#FAF6F0]">Bear Coffee</strong>,{" "}
              <strong className="text-[#FAF6F0]">Geckos</strong>, and{" "}
              <strong className="text-[#FAF6F0]">Tucans</strong> — sharing one
              roasting house dedicated to direct-trade harvests, transparent
              farmgate pricing, and bags shipped within 24 hours of roast.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-full border border-[#3B2E28] bg-[#281F1B] px-3 py-1 font-mono text-[11px] text-[#E8C5A5]">
                Direct Trade · 3–4× Fair Trade
              </span>
              <span className="rounded-full border border-[#3B2E28] bg-[#281F1B] px-3 py-1 font-mono text-[11px] text-[#A8C9B3]">
                Roasted Mon–Fri
              </span>
            </div>
          </div>

          {/* Shop Links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[#CBB8A6]">
              Roastery
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E7DDD4]">
              <li>
                <Link href="/beans" className="hover:text-[#E8C5A5] transition-colors">
                  All Single Origins
                </Link>
              </li>
              <li>
                <Link
                  href="/beans?roaster=Bear+Coffee"
                  className="hover:text-[#E8C5A5] transition-colors"
                >
                  Bear Coffee Lots
                </Link>
              </li>
              <li>
                <Link
                  href="/beans?roaster=Geckos"
                  className="hover:text-[#E8C5A5] transition-colors"
                >
                  Geckos Lots
                </Link>
              </li>
              <li>
                <Link
                  href="/beans?roaster=Tucans"
                  className="hover:text-[#E8C5A5] transition-colors"
                >
                  Tucans Lots
                </Link>
              </li>
              <li>
                <Link
                  href="/beans?decaf=true"
                  className="hover:text-[#E8C5A5] transition-colors"
                >
                  Water-Process Decaf
                </Link>
              </li>
            </ul>
          </div>

          {/* Brew Guides */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[#CBB8A6]">
              Brew Craft
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E7DDD4]">
              <li>
                <Link
                  href="/brew-guides"
                  className="hover:text-[#E8C5A5] transition-colors"
                >
                  All Brew Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/brew-guides/chemex"
                  className="hover:text-[#E8C5A5] transition-colors"
                >
                  Chemex Recipe &amp; Timer
                </Link>
              </li>
              <li>
                <Link
                  href="/brew-guides/aeropress"
                  className="hover:text-[#E8C5A5] transition-colors"
                >
                  AeroPress Precision
                </Link>
              </li>
              <li>
                <Link
                  href="/brew-guides/pourover"
                  className="hover:text-[#E8C5A5] transition-colors"
                >
                  Kalita Wave Pour-Over
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[#CBB8A6]">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E7DDD4]">
              <li>
                <Link href="/orders" className="hover:text-[#E8C5A5] transition-colors">
                  Order History &amp; Reorder
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#E8C5A5] transition-colors">
                  Our Roastery Story
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#E8C5A5] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
            <p className="pt-2 font-mono text-xs text-[#A39387]">
              hello@bearcoffee.roast · Portland, OR
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#322722] pt-6 text-xs text-[#A39387] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Bear Coffee Roastery Collective. Built
            with care from Chingu Voyage 24.
          </p>
          <p className="font-mono">
            Traditional 1–5 Modern · Freshly Roasted Single Origins
          </p>
        </div>
      </div>
    </footer>
  );
}
