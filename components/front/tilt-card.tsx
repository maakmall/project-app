"use client";

import { useRef } from "react";
import { usePointerEffects } from "./media";

/**
 * Tilts in 3D toward the cursor with a soft glare that follows it.
 * Children can use `group-hover/tilt:` classes (e.g. to zoom an image).
 * Mouse only; on touch it is a plain card.
 */
export function TiltCard({
  children,
  className = "",
  max = 8,
  plain = false,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
  /** No glare or shadow, for transparent illustrations. */
  plain?: boolean;
}) {
  const enabled = usePointerEffects();
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * max * 2}deg) rotateY(${(px - 0.5) * max * 2}deg) scale3d(1.02, 1.02, 1.02)`;
      el.style.setProperty("--glare-x", `${px * 100}%`);
      el.style.setProperty("--glare-y", `${py * 100}%`);
    });
  };

  const onEnter = () => {
    if (!enabled || !ref.current) return;
    ref.current.style.transition = "transform 0.12s ease-out, box-shadow 0.4s ease";
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.transition = "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease";
    el.style.transform = "";
  };

  return (
    <div
      ref={ref}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`tilt-card group/tilt ${plain ? "tilt-plain" : ""} ${className}`}
    >
      {children}
      {enabled && !plain && <span aria-hidden className="tilt-glare" />}
    </div>
  );
}
