"use client";

import { useState, useRef, useEffect, useCallback } from "react";

/**
 * Tactile Hold-to-Confirm Button.
 * Works with mouse, touch, and keyboard (Space / Enter).
 * Fills a smooth GPU-accelerated progress bar across the button while held;
 * fires `onHoldComplete` when duration completes, cancels cleanly on release.
 */
export default function HoldButton({
  onHoldComplete,
  durationMs = 1200,
  disabled = false,
  className = "",
  fillClassName = "bg-white/25",
  children,
  holdingLabel,
  title,
  ariaLabel,
}) {
  const [isHolding, setIsHolding] = useState(false);
  const timerRef = useRef(null);
  const completedRef = useRef(false);

  const cancelHold = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsHolding(false);
  }, []);

  const startHold = useCallback(() => {
    if (disabled || isHolding) return;
    completedRef.current = false;
    setIsHolding(true);
    timerRef.current = setTimeout(() => {
      completedRef.current = true;
      setIsHolding(false);
      timerRef.current = null;
      onHoldComplete?.();
    }, durationMs);
  }, [disabled, isHolding, durationMs, onHoldComplete]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleKeyDown = (e) => {
    if (e.repeat) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      cancelHold();
    }
  };

  return (
    <button
      type="button"
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={cancelHold}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative overflow-hidden select-none touch-none ${className}`}
    >
      {/* Sweeping Fill Bar */}
      <span
        aria-hidden="true"
        style={{
          transform: isHolding ? "scaleX(1)" : "scaleX(0)",
          transformOrigin: "left center",
          transition: isHolding
            ? `transform ${durationMs}ms linear`
            : "transform 160ms ease-out",
        }}
        className={`pointer-events-none absolute inset-0 ${fillClassName}`}
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
        {isHolding && holdingLabel ? holdingLabel : children}
      </span>
    </button>
  );
}
