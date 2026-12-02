"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "./media";

const GAP = 28; // px between dots
const RADIUS = 160; // px around the cursor that reacts
const PUSH = 14; // px a dot is pushed away at the cursor

/**
 * Full-screen dot grid behind the home hero. Dots near the cursor grow,
 * darken and move away from it. On touch devices a slow spotlight drifts
 * across instead; with reduced motion the grid is static.
 */
export function DotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0, height = 0, dpr = 1;
    // Target and smoothed spotlight position; off screen until the cursor moves.
    let tx = -9999, ty = -9999, sx = -9999, sy = -9999;
    let strength = 0, targetStrength = 0;
    let frame = 0;
    let last = 0;
    const start = performance.now();
    const ambient = !fine && !reduced;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const ox = (width % GAP) / 2;
      const oy = (height % GAP) / 2;
      for (let x = ox; x <= width; x += GAP) {
        for (let y = oy; y <= height; y += GAP) {
          let dx = x - sx;
          let dy = y - sy;
          const dist = Math.hypot(dx, dy);
          const t = strength * Math.max(0, 1 - dist / RADIUS);
          const ease = t * t * (3 - 2 * t);
          if (dist > 0) {
            dx /= dist;
            dy /= dist;
          }
          const px = x + dx * PUSH * ease;
          const py = y + dy * PUSH * ease;
          const r = 1 + ease * 1.6;
          // Light grey dots that turn near black around the cursor.
          const shade = Math.round(212 - ease * 190);
          ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${0.7 + ease * 0.3})`;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = (now: number) => {
      frame = 0;
      if (ambient) {
        // Throttle the touch-device animation to ~30 fps to save battery.
        if (now - last < 33) {
          frame = requestAnimationFrame(tick);
          return;
        }
        last = now;
        const s = (now - start) / 1000;
        tx = width * (0.5 + 0.38 * Math.sin(s * 0.23));
        ty = height * (0.5 + 0.32 * Math.sin(s * 0.31 + 1.2));
        targetStrength = 0.75;
        if (sx < -999) {
          sx = tx;
          sy = ty;
        }
      }
      sx += (tx - sx) * 0.15;
      sy += (ty - sy) * 0.15;
      strength += (targetStrength - strength) * 0.08;
      draw();
      const settled =
        Math.abs(tx - sx) < 0.3 && Math.abs(ty - sy) < 0.3 && Math.abs(targetStrength - strength) < 0.005;
      if (ambient || !settled) frame = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (sx < -999) {
        sx = e.clientX;
        sy = e.clientY;
      }
      tx = e.clientX;
      ty = e.clientY;
      targetStrength = 1;
      kick();
    };
    const onLeave = () => {
      targetStrength = 0;
      kick();
    };
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (ambient) kick();
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    if (fine && !reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    if (ambient) kick();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [fine, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="dot-grid pointer-events-none fixed inset-0 -z-10"
    />
  );
}
