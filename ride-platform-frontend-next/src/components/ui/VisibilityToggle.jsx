"use client";

import { Lock, Globe } from "lucide-react";

/**
 * Sliding segmented toggle for ride visibility ("private" | "public").
 * Matches the backend Ride schema enum directly with zero extra state overhead.
 */
export default function VisibilityToggle({
  value = "private",
  onChange,
  compact = false,
  ariaLabel = "Ride visibility",
}) {
  const isPublic = value === "public";

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`relative grid grid-cols-2 rounded-lg bg-ground border border-line-strong p-1 select-none ${
        compact ? "h-[42px]" : "h-[46px]"
      }`}
    >
      {/* Sliding Active Pill */}
      <span
        aria-hidden="true"
        style={{
          transform: isPublic ? "translateX(100%)" : "translateX(0%)",
          transition: "transform 0.34s cubic-bezier(0.34, 1.38, 0.64, 1)",
        }}
        className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-md transition-colors duration-200 ${
          isPublic ? "bg-topo" : "bg-signal"
        }`}
      />

      <button
        type="button"
        role="radio"
        aria-checked={!isPublic}
        onClick={() => onChange("private")}
        className={`relative z-10 flex items-center justify-center gap-1.5 rounded-md text-xs font-bold transition-colors ${
          !isPublic ? "text-ground" : "text-ink-muted hover:text-ink"
        }`}
      >
        <Lock className="h-3.5 w-3.5 shrink-0" />
        <span>Private</span>
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={isPublic}
        onClick={() => onChange("public")}
        className={`relative z-10 flex items-center justify-center gap-1.5 rounded-md text-xs font-bold transition-colors ${
          isPublic ? "text-ground" : "text-ink-muted hover:text-ink"
        }`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0" />
        <span>Public</span>
      </button>
    </div>
  );
}
