"use client";

import { useRef } from "react";
import { usePointerEffects } from "./media";

/**
 * Pulls its child a little toward the cursor while the cursor is near it,
 * then springs back. Mouse only.
 */
export function Magnetic({
  children,
  strength = 0.35,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const enabled = usePointerEffects();
  const ref = useRef<HTMLSpanElement>(null);

  const onMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!enabled || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    ref.current.style.transition = "transform 0.15s ease-out";
    ref.current.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
  };

  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.transition = "transform 0.6s cubic-bezier(0.22, 1.6, 0.36, 1)";
    ref.current.style.transform = "";
  };

  return (
    // The padding widens the area that attracts the cursor without moving the layout.
    <span
      className={`inline-block -m-3 p-3 ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span ref={ref} className="inline-block will-change-transform">
        {children}
      </span>
    </span>
  );
}
