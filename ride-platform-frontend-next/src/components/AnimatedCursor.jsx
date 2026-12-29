"use client";

import { useEffect, useRef } from "react";

/**
 * GPS Waypoint Reticle Cursor.
 * - Default: Signal Vermilion pip + trailing compass reticle ring.
 * - Interactive (links/buttons): expands, rotates 45deg, turns Topo Teal.
 * - Text inputs / textareas: morphs smoothly into a custom themed I-beam bar with bracket ticks.
 * - Click: emits expanding waypoint ping ripple.
 * - Automatically disabled on touch devices and prefers-reduced-motion.
 * - Yields to native grab/grabbing hand inside Leaflet maps.
 */
export default function AnimatedCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const ibeamRef = useRef(null);
  const pingRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!finePointer || reducedMotion) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const ibeam = ibeamRef.current;
    const ping = pingRef.current;
    if (!dot || !ring || !ibeam || !ping) return;

    document.documentElement.classList.add("custom-cursor-active");

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let angle = 0;
    let visible = false;
    let hovering = false;
    let onText = false;
    let onMap = false;
    let pressed = false;
    let rafId = 0;

    const INTERACTIVE_SELECTOR =
      'a, button, select, [role="button"], [role="tab"], label, input[type="range"], input[type="checkbox"], input[type="radio"]';
    const TEXT_SELECTOR =
      'input[type="text"], input[type="email"], input[type="password"], input[type="tel"], input[type="number"], input[type="date"], input[type="time"], input[type="search"], textarea, [contenteditable="true"]';

    const updateTargetState = (target) => {
      if (!(target instanceof Element)) {
        hovering = false;
        onText = false;
        onMap = false;
        return;
      }
      if (target.closest(".leaflet-container")) {
        onMap = true;
        onText = false;
        hovering = false;
        return;
      }
      onMap = false;
      if (target.closest(TEXT_SELECTOR)) {
        onText = true;
        hovering = false;
        return;
      }
      onText = false;
      hovering = Boolean(target.closest(INTERACTIVE_SELECTOR));
    };

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
      }
      updateTargetState(e.target);
    };

    const onDown = (e) => {
      pressed = true;
      updateTargetState(e.target);
      if (!onMap && !onText) {
        ping.style.transition = "none";
        ping.style.opacity = "0.7";
        ping.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(0.45)`;
        void ping.offsetWidth;
        ping.style.transition =
          "transform 0.42s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.42s ease-out";
        ping.style.opacity = "0";
        ping.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(2.1)`;
      }
    };

    const onUp = () => {
      pressed = false;
    };

    const onLeave = () => {
      visible = false;
    };

    const onEnter = () => {
      visible = true;
    };

    const tick = () => {
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.16;
      ringY += dy * 0.16;

      angle += (Math.max(-24, Math.min(24, dx * 0.9)) - angle) * 0.14;

      const showReticle = visible && !onMap && !onText;
      const showIBeam = visible && onText && !onMap;

      const ringScale = pressed ? 0.8 : hovering ? 1.4 : 1;
      const dotScale = pressed ? 0.7 : hovering ? 0.65 : 1;
      const ibeamScale = pressed ? 0.86 : 1;

      dot.style.opacity = showReticle ? "1" : "0";
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      dot.style.backgroundColor = hovering ? "#2DD4BF" : "#F05A28";

      ring.style.opacity = showReticle ? (hovering ? "0.95" : "0.78") : "0";
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${
        hovering ? 45 : angle
      }deg) scale(${ringScale})`;
      const isLight =
        document.documentElement.getAttribute("data-theme") === "light";
      ring.style.borderColor = hovering
        ? isLight
          ? "rgba(13, 148, 136, 0.92)"
          : "rgba(45, 212, 191, 0.9)"
        : isLight
          ? "rgba(17, 22, 30, 0.55)"
          : "rgba(244, 240, 232, 0.55)";

      ibeam.style.opacity = showIBeam ? "1" : "0";
      ibeam.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${ibeamScale})`;

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, []);

  return (
    <>
      {/* Trailing Compass Reticle Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9998] h-8 w-8 rounded-full border border-ink/55 opacity-0 will-change-transform transition-[border-color,opacity] duration-150"
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 h-1.5 w-px bg-signal" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1.5 w-px bg-ink/70" />
        <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-px bg-ink/70" />
        <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-1.5 h-px bg-ink/70" />
      </div>

      {/* Custom Input Field I-Beam Cursor */}
      <div
        ref={ibeamRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] h-6 w-3 flex flex-col items-center justify-between opacity-0 will-change-transform transition-opacity duration-120"
      >
        <span className="w-2.5 h-[2px] rounded-full bg-topo shadow-[0_0_6px_rgba(45,212,191,0.55)]" />
        <span className="w-[2px] flex-1 bg-signal my-[1px] rounded-full animate-pulse" />
        <span className="w-2.5 h-[2px] rounded-full bg-topo shadow-[0_0_6px_rgba(45,212,191,0.55)]" />
      </div>

      {/* Expanding Click Waypoint Ripple */}
      <div
        ref={pingRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9997] h-8 w-8 rounded-full border border-signal opacity-0 will-change-transform"
      />

      {/* Precision Center Pip */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] h-1.5 w-1.5 rounded-full bg-signal opacity-0 will-change-transform transition-[background-color,opacity] duration-150"
      />
    </>
  );
}
