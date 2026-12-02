"use client";

import { useEffect, useRef } from "react";
import { onWelcomeDone } from "./media";

/**
 * Wraps each page (from app/(front)/template.tsx, so it remounts on every
 * navigation). It plays the page enter transition and fades in every
 * element marked with `data-reveal` as it scrolls into view. Elements can
 * set `data-reveal-delay` (ms) to stagger.
 */
export function PageShell({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          const delay = Number(el.dataset.revealDelay ?? 0);
          el.style.transitionDelay = `${delay}ms`;
          el.dataset.revealed = "true";
          // Drop the stagger afterwards so hover transitions are not delayed.
          setTimeout(() => (el.style.transitionDelay = ""), delay + 900);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );

    const seen = new WeakSet<Element>();
    const scan = () => {
      root.querySelectorAll("[data-reveal]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    };

    // Wait for the first-load welcome screen so the reveals are not wasted under it.
    const cancelWelcome = onWelcomeDone(scan);
    // Content can stream in after the loading state, so watch for new nodes.
    const mo = new MutationObserver(() => {
      if (document.documentElement.dataset.welcome === "done") scan();
    });
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      cancelWelcome();
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="page-enter grid min-h-full min-w-0 grid-cols-[minmax(0,1fr)]">
      {children}
    </div>
  );
}
