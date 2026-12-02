"use client";

import { useEffect, useRef } from "react";
import { usePointerEffects } from "./media";

const INTERACTIVE = "a, button, [role='button'], label, select, summary, [data-cursor='hover']";
const TEXT = "input, textarea, [contenteditable='true']";

/** A dot plus a trailing ring that grows over links and buttons. Mouse only. */
export function CustomCursor() {
  const enabled = usePointerEffects();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("custom-cursor");

    let x = -100, y = -100, rx = -100, ry = -100;
    let frame = 0;
    let visible = false;

    const render = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      frame = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(render) : 0;
    };

    const setState = (state: string) => {
      if (ring.current) ring.current.dataset.state = state;
      if (dot.current) dot.current.dataset.state = state;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        visible = true;
        rx = x;
        ry = y;
        root.dataset.cursorVisible = "true";
      }
      if (!frame) frame = requestAnimationFrame(render);
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target?.closest) return;
      if (target.closest(TEXT)) setState("text");
      else if (target.closest(INTERACTIVE)) setState("hover");
      else setState("default");
    };

    const onLeave = () => {
      visible = false;
      delete root.dataset.cursorVisible;
    };
    const onDown = () => ring.current?.setAttribute("data-pressed", "true");
    const onUp = () => ring.current?.removeAttribute("data-pressed");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove("custom-cursor");
      delete root.dataset.cursorVisible;
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden />
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}
