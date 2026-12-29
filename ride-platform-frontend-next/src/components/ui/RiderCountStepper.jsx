"use client";

import { Minus, Plus, Users } from "lucide-react";

/**
 * Custom clamped rider count stepper control.
 * Replaces native browser number spinner arrows and prevents out-of-range values.
 */
export default function RiderCountStepper({
  value = 10,
  onChange,
  min = 2,
  max = 15,
  compact = false,
  ariaLabel = "Maximum riders",
}) {
  const numericValue = Math.min(max, Math.max(min, Number(value) || min));

  const decrement = () => {
    if (numericValue > min) onChange(numericValue - 1);
  };

  const increment = () => {
    if (numericValue < max) onChange(numericValue + 1);
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex items-center justify-between rounded-lg bg-ground border border-line-strong px-1.5 select-none ${
        compact ? "h-[42px]" : "h-[46px]"
      }`}
    >
      <button
        type="button"
        onClick={decrement}
        disabled={numericValue <= min}
        aria-label="Decrease maximum riders"
        className="h-8 w-8 rounded-md bg-surface hover:bg-surface-raised border border-line text-ink hover:text-signal disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors shrink-0 active:scale-95"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>

      <div className="flex items-center gap-2 font-mono tabular-nums">
        <Users className="h-4 w-4 text-signal shrink-0" />
        <span className="text-sm font-bold text-ink">{numericValue}</span>
        <span className="text-xs font-sans text-ink-muted">riders</span>
      </div>

      <button
        type="button"
        onClick={increment}
        disabled={numericValue >= max}
        aria-label="Increase maximum riders"
        className="h-8 w-8 rounded-md bg-surface hover:bg-surface-raised border border-line text-ink hover:text-signal disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors shrink-0 active:scale-95"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
