"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqEntry } from "@/lib/coffee-constants";

export function FaqAccordion({ entries }: { entries: FaqEntry[] }) {
  const [activeTab, setActiveTab] = useState<"coffee" | "ordering">("coffee");
  const [openId, setOpenId] = useState<string>(entries[0]?.id || "");

  const visible = entries.filter((e) => e.category === activeTab);

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-full border border-[#E5DACD] bg-[#F2EAE0] p-1">
        <button
          type="button"
          onClick={() => {
            setActiveTab("coffee");
            const first = entries.find((e) => e.category === "coffee");
            if (first) setOpenId(first.id);
          }}
          className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "coffee"
              ? "bg-[#1C1512] text-[#FAF6F0]"
              : "text-[#63564D] hover:text-[#1C1512]"
          }`}
        >
          Coffee Craft &amp; Sourcing
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("ordering");
            const first = entries.find((e) => e.category === "ordering");
            if (first) setOpenId(first.id);
          }}
          className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "ordering"
              ? "bg-[#1C1512] text-[#FAF6F0]"
              : "text-[#63564D] hover:text-[#1C1512]"
          }`}
        >
          Ordering &amp; Shipping
        </button>
      </div>

      <div className="space-y-3">
        {visible.map((entry) => {
          const isOpen = openId === entry.id;
          return (
            <div
              key={entry.id}
              className="overflow-hidden rounded-2xl border border-[#E5DACD] bg-white"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? "" : entry.id)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-[#FAF6F0]/70 cursor-pointer"
              >
                <span className="font-editorial text-lg font-semibold text-[#1C1512]">
                  {entry.question}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#B85A3A] transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-[#F2EAE0] px-6 py-4 text-sm leading-relaxed text-[#63564D]">
                  {entry.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
