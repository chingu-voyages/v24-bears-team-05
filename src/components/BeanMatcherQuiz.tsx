"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Coffee,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import {
  formatMoney,
  scoreQuizMatches,
  type ProductWithStats,
  type QuizAnswers,
} from "@/lib/coffee-constants";
import { RoastSpectrum } from "./RoastSpectrum";
import { useStore } from "./StoreProvider";

const FLAVOR_CHOICES: Array<{
  value: QuizAnswers["flavor"];
  label: string;
  desc: string;
}> = [
  {
    value: "fruity",
    label: "Fruity & Floral",
    desc: "Peach tea, wild raspberry, hibiscus & bright citrus",
  },
  {
    value: "balanced",
    label: "Balanced & Silky",
    desc: "Bing cherry, Ceylon black tea & smooth dark cocoa",
  },
  {
    value: "chocolate",
    label: "Chocolate & Cozy",
    desc: "Dark chocolate, cane sugar, molasses & pecan pie",
  },
];

const BREW_CHOICES: Array<{
  value: QuizAnswers["brew"];
  label: string;
  desc: string;
}> = [
  {
    value: "pourover",
    label: "Pour Over",
    desc: "Kalita Wave, V60 & gooseneck ritual",
  },
  {
    value: "chemex",
    label: "Chemex",
    desc: "Bonded paper filter for ultra-clean cups",
  },
  {
    value: "aeropress",
    label: "AeroPress",
    desc: "Full-bodied immersion & travel ready",
  },
  {
    value: "espresso",
    label: "Espresso / Moka",
    desc: "Rich, syrupy concentration & milk drinks",
  },
];

const CAFFEINE_CHOICES: Array<{
  value: QuizAnswers["caffeine"];
  label: string;
  desc: string;
}> = [
  {
    value: "regular",
    label: "Regular Caffeine",
    desc: "Full-octane single-origin seasonal harvests",
  },
  {
    value: "decaf",
    label: "Decaf Only",
    desc: "Chemical-free Swiss & Mountain Water lots",
  },
];

export function BeanMatcherQuiz({
  products,
  onCompleteAction,
}: {
  products: ProductWithStats[];
  onCompleteAction?: () => void;
}) {
  const { addToCart } = useStore();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [addingId, setAddingId] = useState<number | null>(null);

  const matches =
    step === 4 && answers.flavor && answers.brew && answers.caffeine
      ? scoreQuizMatches(products, answers as QuizAnswers)
      : [];

  const topMatch = matches[0];
  const runnersUp = matches.slice(1);

  async function handleAddMatch(product: ProductWithStats) {
    setAddingId(product.id);
    const defaultGrind =
      answers.brew === "espresso"
        ? "Espresso"
        : answers.brew === "aeropress"
        ? "AeroPress"
        : answers.brew === "pourover" || answers.brew === "chemex"
        ? "Pour Over"
        : "Whole Bean";

    const ok = await addToCart({
      productId: product.id,
      size: "10oz",
      grind: defaultGrind,
      purchaseType: "one_time",
      quantity: 1,
      openDrawer: true,
    });
    setAddingId(null);
    if (ok && onCompleteAction) {
      onCompleteAction();
    }
  }

  function resetQuiz() {
    setAnswers({});
    setStep(1);
  }

  return (
    <div className="space-y-6" data-testid="bean-matcher-quiz">
      {/* Progress Dots */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={`h-2 rounded-full transition-all ${
                step === s
                  ? "w-8 bg-[#B85A3A]"
                  : step > s
                  ? "w-4 bg-[#3E5C49]"
                  : "w-4 bg-[#E5DACD]"
              }`}
            />
          ))}
        </div>
        <span className="font-mono text-xs uppercase tracking-wider text-[#63564D]">
          {step <= 3 ? `Question ${step} of 3` : "Your Custom Match"}
        </span>
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1512]">
            What flavor profile lights up your cup?
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {FLAVOR_CHOICES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setAnswers((prev) => ({ ...prev, flavor: opt.value }));
                  setStep(2);
                }}
                className="group flex flex-col justify-between rounded-2xl border border-[#E5DACD] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#B85A3A] hover:shadow-md cursor-pointer"
              >
                <div>
                  <span className="font-editorial text-lg font-semibold text-[#1C1512] group-hover:text-[#B85A3A]">
                    {opt.label}
                  </span>
                  <p className="mt-1.5 text-sm text-[#63564D] leading-relaxed">
                    {opt.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#B85A3A]">
                  Select <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1512]">
            How do you usually brew at home?
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {BREW_CHOICES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setAnswers((prev) => ({ ...prev, brew: opt.value }));
                  setStep(3);
                }}
                className="group flex flex-col justify-between rounded-2xl border border-[#E5DACD] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#B85A3A] hover:shadow-md cursor-pointer"
              >
                <div>
                  <span className="font-editorial text-lg font-semibold text-[#1C1512] group-hover:text-[#B85A3A]">
                    {opt.label}
                  </span>
                  <p className="mt-1 text-sm text-[#63564D]">{opt.desc}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#B85A3A]">
                  Select <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="text-xs font-semibold text-[#63564D] hover:text-[#1C1512] cursor-pointer"
          >
            ← Back to flavor question
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1512]">
            Regular caffeine or gentle water-process decaf?
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CAFFEINE_CHOICES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setAnswers((prev) => ({ ...prev, caffeine: opt.value }));
                  setStep(4);
                }}
                className="group flex flex-col justify-between rounded-2xl border border-[#E5DACD] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#B85A3A] hover:shadow-md cursor-pointer"
              >
                <div>
                  <span className="font-editorial text-lg font-semibold text-[#1C1512] group-hover:text-[#B85A3A]">
                    {opt.label}
                  </span>
                  <p className="mt-1 text-sm text-[#63564D]">{opt.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#B85A3A]">
                  Reveal My Match <Sparkles className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="text-xs font-semibold text-[#63564D] hover:text-[#1C1512] cursor-pointer"
          >
            ← Back to brew method
          </button>
        </div>
      )}

      {step === 4 && topMatch && (
        <div className="space-y-5" data-testid="quiz-results">
          {/* Top Match Hero Card */}
          <div className="overflow-hidden rounded-3xl border border-[#B85A3A]/35 bg-white shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div
                className="flex items-center justify-center bg-[#F2EAE0] p-6 md:col-span-5"
                style={{
                  backgroundImage: `radial-gradient(circle at 50% 55%, ${topMatch.product.accentColor}55 0%, transparent 72%)`,
                }}
              >
                <img
                  src={topMatch.product.imagePath}
                  alt={topMatch.product.name}
                  className="h-52 w-auto object-contain pouch-shadow"
                />
              </div>
              <div className="flex flex-col justify-between p-6 md:col-span-7 space-y-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#3E5C49] px-3 py-1 font-mono text-xs font-semibold text-white">
                      <Sparkles className="h-3 w-3" />
                      {topMatch.matchPercent}% Top Match
                    </span>
                    <span className="font-mono text-xs uppercase tracking-wider text-[#63564D]">
                      {topMatch.product.roaster} · {topMatch.product.origin}
                    </span>
                  </div>

                  <h4
                    data-testid="quiz-top-match-name"
                    className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1512]"
                  >
                    {topMatch.product.name}
                  </h4>
                  <p className="mt-1 text-sm font-medium text-[#9B472B]">
                    {topMatch.reason}
                  </p>
                  <p className="mt-2 text-sm text-[#63564D] leading-relaxed">
                    {topMatch.product.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {topMatch.product.tastingNotes.map((note) => (
                      <span
                        key={note}
                        className="rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-2.5 py-0.5 text-xs font-medium text-[#1C1512]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 max-w-xs">
                    <RoastSpectrum scale={topMatch.product.roastScale} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={addingId === topMatch.product.id}
                    onClick={() => handleAddMatch(topMatch.product)}
                    data-testid="add-match-to-bag"
                    className="inline-flex items-center gap-2 rounded-full bg-[#B85A3A] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#9B472B] disabled:opacity-60 cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {addingId === topMatch.product.id
                      ? "Adding..."
                      : `Add Match to Bag · ${formatMoney(topMatch.product.price10ozCents)}`}
                  </button>
                  <Link
                    href={`/beans/${topMatch.product.slug}`}
                    onClick={onCompleteAction}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-4 py-2.5 text-sm font-semibold text-[#1C1512] hover:bg-[#F2EAE0]"
                  >
                    Full Coffee Profile
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Runners-Up */}
          {runnersUp.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {runnersUp.map((r) => (
                <div
                  key={r.product.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5DACD] bg-white p-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={r.product.imagePath}
                      alt={r.product.name}
                      className="h-16 w-12 shrink-0 object-contain pouch-shadow"
                    />
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] font-semibold text-[#3E5C49]">
                        {r.matchPercent}% Match · {r.product.roaster}
                      </span>
                      <Link
                        href={`/beans/${r.product.slug}`}
                        onClick={onCompleteAction}
                        className="block truncate font-editorial text-base font-semibold text-[#1C1512] hover:text-[#B85A3A]"
                      >
                        {r.product.name}
                      </Link>
                      <p className="truncate text-xs text-[#63564D]">
                        {r.product.tastingNotes.join(" · ")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddMatch(r.product)}
                    className="shrink-0 rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#1C1512] hover:border-[#B85A3A] hover:text-[#B85A3A] cursor-pointer"
                  >
                    + Bag
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#63564D] hover:text-[#1C1512] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake Bean Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function BeanMatcherModal() {
  const { isQuizOpen, closeQuiz, catalogProducts } = useStore();

  if (!isQuizOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1512]/55 p-4 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Bean Matcher Quiz"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeQuiz();
      }}
    >
      <div className="my-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-[#E5DACD] bg-[#FAF6F0] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5DACD] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Coffee className="h-5 w-5 text-[#B85A3A]" />
            <h2 className="font-editorial text-xl font-semibold text-[#1C1512]">
              Bear Coffee Bean Matcher
            </h2>
          </div>
          <button
            type="button"
            onClick={closeQuiz}
            aria-label="Close Bean Matcher"
            className="rounded-full p-1.5 text-[#63564D] hover:bg-[#F2EAE0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6 max-h-[82vh] overflow-y-auto">
          <BeanMatcherQuiz
            products={catalogProducts}
            onCompleteAction={closeQuiz}
          />
        </div>
      </div>
    </div>
  );
}
