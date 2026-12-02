"use client";

import { useEffect, useRef, useState } from "react";
import { onWelcomeDone } from "./media";

type Tag = "h1" | "h2" | "h3" | "span";

/**
 * Writes its text letter by letter once it scrolls into view, like the
 * WELCOME lettering on the loading screen. The full text stays in the DOM
 * for screen readers and search engines.
 */
export function TypedHeading({
  as: Component = "h2",
  text,
  className = "",
  speed = 45,
  delay = 0,
}: {
  as?: Tag;
  text: string;
  className?: string;
  speed?: number;
  /** Extra wait in ms before the first letter, to chain headings. */
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "visible" | "typing" | "done">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelWelcome = () => {};
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        cancelWelcome = onWelcomeDone(() => setState("visible"));
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelWelcome();
    };
  }, []);

  // "visible" → wait `delay` → "typing" (letters appear, caret shows) → "done".
  useEffect(() => {
    if (state === "visible") {
      const timer = setTimeout(() => setState("typing"), delay);
      return () => clearTimeout(timer);
    }
    if (state === "typing") {
      const timer = setTimeout(() => setState("done"), text.length * speed + 500);
      return () => clearTimeout(timer);
    }
  }, [state, text, speed, delay]);

  const words = text.split(" ");
  // Index of each word's first letter in the full text, for the stagger.
  const starts = words.map((_, w) => words.slice(0, w).reduce((n, word) => n + word.length + 1, 0));

  return (
    <Component
      ref={ref as React.Ref<never>}
      aria-label={text}
      data-typed={state}
      className={`typed-heading ${className}`}
    >
      {words.map((word, w) => {
        const start = starts[w];
        return (
          <span key={w} aria-hidden className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, c) => (
              <span
                key={c}
                className="typed-char"
                style={{ animationDelay: `${(start + c) * speed}ms` }}
              >
                {char}
              </span>
            ))}
            {w < words.length - 1 && <span className="typed-char">{" "}</span>}
          </span>
        );
      })}
      <span aria-hidden className="type-caret typed-heading-caret" />
    </Component>
  );
}
