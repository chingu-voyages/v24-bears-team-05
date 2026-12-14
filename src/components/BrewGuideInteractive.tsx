"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Droplets,
  Flame,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Thermometer,
  Timer,
} from "lucide-react";
import type { BrewGuideSpec, ProductWithStats } from "@/lib/coffee-constants";
import { CoffeeCard } from "./CoffeeCard";

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function BrewGuideInteractive({
  guide,
  recommendedCoffees,
}: {
  guide: BrewGuideSpec;
  recommendedCoffees: ProductWithStats[];
}) {
  // Ratio Calculator state
  const [servings, setServings] = useState<number>(guide.defaultServings);
  const coffeeGrams = servings * guide.gramsCoffeePerServing;
  const waterGrams = coffeeGrams * guide.waterRatio;
  const bloomGrams = Math.round(waterGrams * 0.2);
  const remainingWaterGrams = waterGrams - bloomGrams;
  const pulseWaterGrams = Math.round(remainingWaterGrams / 2);

  // Live Step Countdown Timer state (default cleanly to Step 3 Bloom so timer is immediately ready!)
  const defaultTimerIndex = Math.min(2, guide.steps.length - 1);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(defaultTimerIndex);
  const activeStep = guide.steps[activeStepIdx];
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    activeStep.durationSeconds
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  function selectStep(idx: number) {
    const clamped = Math.max(0, Math.min(guide.steps.length - 1, idx));
    setIsRunning(false);
    setActiveStepIdx(clamped);
    setRemainingSeconds(guide.steps[clamped].durationSeconds);
  }

  function resetCurrentTimer() {
    setIsRunning(false);
    setRemainingSeconds(activeStep.durationSeconds);
  }

  const progressPct =
    activeStep.durationSeconds > 0
      ? Math.round(
          ((activeStep.durationSeconds - remainingSeconds) /
            activeStep.durationSeconds) *
            100
        )
      : 100;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-16">
      {/* Breadcrumb & Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/brew-guides"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#63564D] hover:text-[#B85A3A]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Brew Guides
        </Link>
        <div className="flex items-center gap-2">
          {(["chemex", "aeropress", "pourover"] as const).map((slug) => (
            <Link
              key={slug}
              href={`/brew-guides/${slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                guide.slug === slug
                  ? "bg-[#1C1512] text-[#FAF6F0]"
                  : "border border-[#E5DACD] bg-white text-[#1C1512] hover:bg-[#F2EAE0]"
              }`}
            >
              {slug === "pourover"
                ? "Pour Over"
                : slug === "aeropress"
                ? "AeroPress"
                : "Chemex"}
            </Link>
          ))}
        </div>
      </div>

      {/* Header Editorial Intro */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            {guide.qualities.map((q) => (
              <span
                key={q}
                className="rounded-full border border-[#E5DACD] bg-white px-3 py-1 text-xs font-semibold text-[#3E5C49]"
              >
                {q}
              </span>
            ))}
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#1C1512]">
            {guide.name}
          </h1>
          <p className="text-base leading-relaxed text-[#63564D]">
            {guide.description}
          </p>

          <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#63564D]">
            <span className="inline-flex items-center gap-1.5 font-mono text-[#1C1512]">
              <Thermometer className="h-4 w-4 text-[#B85A3A]" />
              Water: <strong>{guide.waterTempF}°F</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[#1C1512]">
              <Flame className="h-4 w-4 text-[#B85A3A]" />
              Grind: <strong>{guide.grindSetting}</strong>
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-[#E5DACD] bg-white p-5 space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#B85A3A]">
              Gear Checklist
            </p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {guide.equipment.map((eqItem) => (
                <li
                  key={eqItem}
                  className="flex items-center gap-2 rounded-xl bg-[#FAF6F0] px-3 py-2 text-xs font-medium text-[#1C1512]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3E5C49]" />
                  {eqItem}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Interactive Calculator & Live Countdown Timer Workbench */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Ratio Calculator */}
        <section
          aria-label="Interactive Brew Ratio Calculator"
          className="lg:col-span-6 rounded-[2rem] border border-[#E5DACD] bg-white p-6 sm:p-7 shadow-xs space-y-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#B85A3A]">
                1:{guide.waterRatio} Golden Ratio
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#1C1512]">
                Brew Ratio Calculator
              </h2>
            </div>

            {/* Servings Stepper */}
            <div className="inline-flex items-center gap-1 rounded-full border border-[#E5DACD] bg-[#FAF6F0] p-1">
              <button
                type="button"
                onClick={() =>
                  setServings((s) => Math.max(guide.minServings, s - 1))
                }
                disabled={servings <= guide.minServings}
                aria-label="Decrease servings"
                data-testid="servings-decrease"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1C1512] shadow-2xs hover:text-[#B85A3A] disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span
                data-testid="servings-display"
                className="px-3 font-mono text-sm font-bold text-[#1C1512] tabular-nums"
              >
                {servings} {servings === 1 ? "cup" : "cups"} ({coffeeGrams}g)
              </span>
              <button
                type="button"
                onClick={() =>
                  setServings((s) => Math.min(guide.maxServings, s + 1))
                }
                disabled={servings >= guide.maxServings}
                aria-label="Increase servings"
                data-testid="servings-increase"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1C1512] shadow-2xs hover:text-[#B85A3A] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick Serving Presets */}
          <div className="flex flex-wrap gap-2">
            {Array.from(
              { length: guide.maxServings - guide.minServings + 1 },
              (_, i) => guide.minServings + i
            ).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setServings(n)}
                data-testid={`serving-preset-${n}`}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                  servings === n
                    ? "bg-[#B85A3A] text-white"
                    : "border border-[#E5DACD] bg-[#FAF6F0] text-[#1C1512] hover:border-[#B85A3A]"
                }`}
              >
                {n} {n === 1 ? "cup" : "cups"} ({n * guide.gramsCoffeePerServing}g)
              </button>
            ))}
          </div>

          {/* Live Calculated Gram Readouts */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#E5DACD] bg-[#FAF6F0] p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-[#63564D]">
                <Flame className="h-3.5 w-3.5 text-[#B85A3A]" />
                Coffee Dose
              </div>
              <p
                data-testid="calc-coffee-grams"
                className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-[#1C1512] tabular-nums"
              >
                {coffeeGrams}g
              </p>
              <p className="text-[11px] text-[#63564D]">Fresh ground</p>
            </div>

            <div className="rounded-2xl border border-[#3E5C49]/30 bg-[#3E5C49]/8 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-[#3E5C49]">
                <Droplets className="h-3.5 w-3.5" />
                Total Water
              </div>
              <p
                data-testid="calc-water-grams"
                className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-[#1C1512] tabular-nums"
              >
                {waterGrams}g
              </p>
              <p className="text-[11px] text-[#63564D]">at {guide.waterTempF}°F</p>
            </div>

            <div className="rounded-2xl border border-[#E5DACD] bg-[#FAF6F0] p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-[#63564D]">
                <Timer className="h-3.5 w-3.5 text-[#B85A3A]" />
                Bloom Pour
              </div>
              <p
                data-testid="calc-bloom-grams"
                className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-[#1C1512] tabular-nums"
              >
                {bloomGrams}g
              </p>
              <p className="text-[11px] text-[#63564D]">
                Then 2× {pulseWaterGrams}g
              </p>
            </div>
          </div>
        </section>

        {/* Right: Built-In Live Step Countdown Timer */}
        <section
          aria-label="Live Step Countdown Timer"
          className="lg:col-span-6 rounded-[2rem] bg-[#1C1512] p-6 sm:p-7 text-[#FAF6F0] shadow-lg flex flex-col justify-between space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8C5A5]">
                Live Step Timer · Step {activeStep.id} of {guide.steps.length}
              </p>
              <h2
                data-testid="timer-step-title"
                className="mt-1 font-editorial text-2xl font-semibold text-[#FAF6F0]"
              >
                {activeStep.title}
              </h2>
            </div>
            <span
              className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${
                isRunning
                  ? "bg-[#3E5C49] text-white"
                  : remainingSeconds === 0
                  ? "bg-[#B85A3A] text-white"
                  : "bg-[#2E241F] text-[#D8CBC0]"
              }`}
            >
              {isRunning
                ? "Running"
                : remainingSeconds === 0
                ? "Step Done!"
                : "Paused"}
            </span>
          </div>

          {/* Big Tabular Clock */}
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <p
                data-testid="timer-clock"
                className="font-mono text-5xl sm:text-6xl font-bold tracking-tight tabular-nums text-[#FAF6F0]"
              >
                {formatClock(remainingSeconds)}
              </p>
              {activeStep.waterFraction > 0 && (
                <div className="text-right">
                  <p className="font-mono text-[11px] uppercase text-[#CBB8A6]">
                    Target Pour This Step
                  </p>
                  <p className="font-mono text-xl font-bold text-[#E8C5A5] tabular-nums">
                    {activeStep.id === 3
                      ? `${bloomGrams}g bloom`
                      : `${remainingWaterGrams}g water`}
                  </p>
                </div>
              )}
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-[#332823]">
              <div
                className="h-full rounded-full bg-[#B85A3A] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => {
                if (remainingSeconds === 0) {
                  setRemainingSeconds(activeStep.durationSeconds);
                }
                setIsRunning((r) => !r);
              }}
              data-testid="timer-toggle-btn"
              className="inline-flex w-full sm:flex-1 items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9B472B] cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4" />
                  Pause Timer
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Start Timer
                </>
              )}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetCurrentTimer}
                data-testid="timer-reset-btn"
                aria-label="Reset timer"
                className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full border border-[#3E312B] bg-[#281F1B] px-4 py-2.5 text-xs font-semibold text-[#FAF6F0] hover:border-[#E8C5A5] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>

              <button
                type="button"
                onClick={() => selectStep(activeStepIdx - 1)}
                disabled={activeStepIdx === 0}
                aria-label="Previous step"
                className="shrink-0 rounded-full border border-[#3E312B] bg-[#281F1B] p-2.5 text-[#FAF6F0] hover:border-[#E8C5A5] disabled:opacity-35 cursor-pointer"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => selectStep(activeStepIdx + 1)}
                disabled={activeStepIdx === guide.steps.length - 1}
                aria-label="Next step"
                className="shrink-0 rounded-full border border-[#3E312B] bg-[#281F1B] p-2.5 text-[#FAF6F0] hover:border-[#E8C5A5] disabled:opacity-35 cursor-pointer"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Step Quick-Jump Tabs */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {guide.steps.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => selectStep(idx)}
                className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  idx === activeStepIdx
                    ? "bg-[#FAF6F0] font-semibold text-[#1C1512]"
                    : "bg-[#281F1B] text-[#CBB8A6] hover:bg-[#382C26]"
                }`}
              >
                {st.id}. {formatClock(st.durationSeconds)}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Step-by-Step Illustrated Guide Cards */}
      <section className="space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#3E5C49]">
            Illustrated Walkthrough
          </p>
          <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#1C1512]">
            5 Steps for {servings} {servings === 1 ? "Cup" : "Cups"} ({coffeeGrams}g → {waterGrams}g)
          </h2>
        </div>

        <div className="space-y-6">
          {guide.steps.map((step, idx) => {
            const isSelected = idx === activeStepIdx;
            const dynamicBadge =
              step.id === 2
                ? `Dose: ${coffeeGrams}g`
                : step.id === 3
                ? `Bloom: ${bloomGrams}g water`
                : step.id === 4
                ? `Pour: +${remainingWaterGrams}g (Total ${waterGrams}g)`
                : formatClock(step.durationSeconds);

            return (
              <article
                key={step.id}
                className={`grid grid-cols-1 overflow-hidden rounded-3xl border bg-white transition-all md:grid-cols-12 ${
                  isSelected
                    ? "border-[#B85A3A] ring-2 ring-[#B85A3A]/15 shadow-md"
                    : "border-[#E5DACD]"
                }`}
              >
                <div className="md:col-span-4 lg:col-span-4 h-64 md:h-auto bg-[#F2EAE0] overflow-hidden">
                  <img
                    src={step.image}
                    alt={`${guide.shortName} Step ${step.id}: ${step.title}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="md:col-span-8 lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#B85A3A]">
                        Step 0{step.id}
                      </span>
                      <span className="rounded-full bg-[#F2EAE0] px-3 py-1 font-mono text-xs font-semibold text-[#1C1512]">
                        {dynamicBadge}
                      </span>
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold text-[#1C1512]">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-base leading-relaxed text-[#4F433C]">
                      {step.instruction}
                    </p>
                    <p className="rounded-xl border border-[#E5DACD] bg-[#FAF6F0] px-4 py-2.5 text-xs text-[#63564D]">
                      <strong className="text-[#3E5C49]">Roaster Tip:</strong>{" "}
                      {step.tip}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        selectStep(idx);
                        setIsRunning(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#1C1512] hover:border-[#B85A3A] hover:text-[#B85A3A] cursor-pointer"
                    >
                      <Timer className="h-3.5 w-3.5" />
                      Run Step {step.id} Timer ({formatClock(step.durationSeconds)})
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recommended Coffees for This Method */}
      {recommendedCoffees.length > 0 && (
        <section className="border-t border-[#E5DACD] pt-14 space-y-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B85A3A]">
              Best Paired With {guide.shortName}
            </p>
            <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#1C1512]">
              Roaster-Picked Single Origins
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {recommendedCoffees.map((p) => (
              <CoffeeCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
