import React from "react";
import { getRoastLabel } from "@/lib/coffee-constants";

export function RoastSpectrum({
  scale,
  compact = false,
}: {
  scale: number;
  compact?: boolean;
}) {
  const label = getRoastLabel(scale);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-[11px] font-medium tracking-wide uppercase text-[#63564D]">
        <span>Traditional</span>
        {!compact && (
          <span className="font-mono text-[10px] font-semibold text-[#1C1512]">
            {label} · {scale}/5
          </span>
        )}
        <span>Modern</span>
      </div>
      <div
        className="flex items-center gap-1.5"
        role="img"
        aria-label={`Roast profile ${scale} out of 5 (${label}, Traditional to Modern scale)`}
      >
        {[1, 2, 3, 4, 5].map((dot) => {
          const isSelected = dot === scale;
          const isFilled = dot <= scale;
          return (
            <span
              key={dot}
              className={`h-2 flex-1 rounded-full transition-colors ${
                isSelected
                  ? "bg-[#B85A3A] ring-2 ring-[#B85A3A]/25"
                  : isFilled
                  ? "bg-[#1C1512]/70"
                  : "bg-[#E5DACD]"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
