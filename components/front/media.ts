"use client";

import { useSyncExternalStore } from "react";

function subscribeQuery(query: string) {
  return (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  };
}

function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    subscribeQuery(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** True when the user asked the OS to reduce motion. */
export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** True on devices with a precise pointer that can hover (mouse, trackpad). */
export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}

/**
 * Pointer effects (custom cursor, tilt, magnetic) only run on mouse devices
 * and when the user has not asked for reduced motion.
 */
export function usePointerEffects() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  return fine && !reduced;
}

// The welcome screen covers the page on the first load. Animations that
// should be seen (typing, reveals) wait until it has gone.
const WELCOME_EVENT = "welcome:done";

export function markWelcomeDone() {
  document.documentElement.dataset.welcome = "done";
  window.dispatchEvent(new Event(WELCOME_EVENT));
}

export function onWelcomeDone(callback: () => void) {
  if (document.documentElement.dataset.welcome === "done") {
    callback();
    return () => {};
  }
  window.addEventListener(WELCOME_EVENT, callback, { once: true });
  return () => window.removeEventListener(WELCOME_EVENT, callback);
}
