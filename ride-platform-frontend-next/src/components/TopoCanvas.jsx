"use client";

import { useEffect, useRef } from "react";

/**
 * Interactive Topographic Contour & Live Route Canvas.
 * Renders subtle elevation contours and a smooth animated riding path
 * that responds organically to pointer position.
 */
export default function TopoCanvas({ className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let time = 0;
    let width = 0;
    let height = 0;
    const pointer = { x: 0.68, y: 0.45, targetX: 0.68, targetY: 0.45 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.targetX = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / rect.width)
      );
      pointer.targetY = Math.max(
        0,
        Math.min(1, (e.clientY - rect.top) / rect.height)
      );
    };

    const getRoutePoint = (t) => {
      const x = width * (0.08 + t * 0.84);
      const y =
        height *
        (0.76 -
          t * 0.44 +
          Math.sin(t * Math.PI * 2.4 + 0.6) * 0.14 +
          Math.cos(t * Math.PI * 4.2) * 0.03);
      return { x, y };
    };

    const draw = () => {
      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      // Subtle lat/lng ticks
      ctx.strokeStyle = "rgba(244, 240, 232, 0.04)";
      ctx.lineWidth = 1;
      const step = 96;
      for (let gx = step; gx < width; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = step; gy < height; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Topographic elevation contour rings around two mountain peaks
      const peaks = [
        {
          cx: width * (0.72 + (pointer.x - 0.5) * 0.04),
          cy: height * (0.36 + (pointer.y - 0.5) * 0.04),
          base: Math.min(width, height) * 0.09,
          rings: 8,
          tilt: 0.4,
          phase: 0,
        },
        {
          cx: width * (0.28 + (pointer.x - 0.5) * -0.03),
          cy: height * (0.78 + (pointer.y - 0.5) * 0.03),
          base: Math.min(width, height) * 0.08,
          rings: 6,
          tilt: -0.3,
          phase: 2.1,
        },
      ];

      peaks.forEach((peak) => {
        for (let r = 1; r <= peak.rings; r++) {
          const radius = peak.base * r * 0.72;
          const isMajor = r % 3 === 0;
          ctx.beginPath();
          const segments = 96;
          for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const warp =
              1 +
              0.16 * Math.sin(angle * 3 + r * 0.4 + peak.phase + time * 0.15) +
              0.08 * Math.cos(angle * 5 - r * 0.3 + time * 0.1);
            const px =
              peak.cx +
              Math.cos(angle + peak.tilt) * radius * warp * 1.25 -
              Math.sin(angle + peak.tilt) * radius * warp * 0.12;
            const py =
              peak.cy +
              Math.sin(angle + peak.tilt) * radius * warp * 0.85 +
              Math.cos(angle * 2) * 4;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.strokeStyle = isMajor
            ? "rgba(244, 240, 232, 0.11)"
            : "rgba(244, 240, 232, 0.055)";
          ctx.lineWidth = isMajor ? 1.15 : 0.8;
          ctx.stroke();
        }
      });

      // Base full route trace (muted teal hairline)
      ctx.beginPath();
      const samples = 140;
      for (let i = 0; i <= samples; i++) {
        const pt = getRoutePoint(i / samples);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = "rgba(45, 212, 191, 0.22)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Active traced progress path (animated head traveling smoothly)
      const head = prefersReduced ? 0.62 : (time * 0.08) % 1;
      ctx.beginPath();
      const trailSamples = Math.max(2, Math.floor(head * samples));
      for (let i = 0; i <= trailSamples; i++) {
        const pt = getRoutePoint(i / samples);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = "rgba(240, 90, 40, 0.85)";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.stroke();

      // Trailing pack rider dot (teal)
      const packT = Math.max(0, head - 0.11);
      const packPt = getRoutePoint(packT);
      if (head > 0.12) {
        ctx.beginPath();
        ctx.arc(packPt.x, packPt.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(45, 212, 191, 0.16)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(packPt.x, packPt.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#2DD4BF";
        ctx.strokeStyle = "#0E1116";
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      }

      // Start & destination anchor pins
      const startPt = getRoutePoint(0);
      const endPt = getRoutePoint(1);
      [
        { pt: startPt, color: "#2DD4BF" },
        { pt: endPt, color: "#F4F0E8" },
      ].forEach(({ pt, color }) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#0E1116";
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      });

      // Lead rider directional chevron (vermilion)
      const headPt = getRoutePoint(head);
      const prevPt = getRoutePoint(Math.max(0, head - 0.01));
      const angle = Math.atan2(headPt.y - prevPt.y, headPt.x - prevPt.x);

      ctx.save();
      ctx.translate(headPt.x, headPt.y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(240, 90, 40, 0.18)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-6, -6);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-6, 6);
      ctx.closePath();
      ctx.fillStyle = "#F05A28";
      ctx.strokeStyle = "#0E1116";
      ctx.lineWidth = 1.5;
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (!prefersReduced) {
        time += 0.016;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
