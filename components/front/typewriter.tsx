"use client";

import { useEffect, useState } from "react";
import { onWelcomeDone, useReducedMotion } from "./media";

/** Types each word, pauses, deletes it, and moves to the next one. */
export function Typewriter({
  words,
  typeSpeed = 85,
  deleteSpeed = 45,
  pause = 1800,
  startDelay = 0,
}: {
  words: string[];
  typeSpeed?: number;
  deleteSpeed?: number;
  pause?: number;
  /** Wait in ms after the welcome screen before typing the first word. */
  startDelay?: number;
}) {
  const reduced = useReducedMotion();
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const cancel = onWelcomeDone(() => {
      timer = setTimeout(() => setStarted(true), startDelay);
    });
    return () => {
      cancel();
      clearTimeout(timer);
    };
  }, [startDelay]);

  useEffect(() => {
    if (!started || reduced) return;
    const word = words[index % words.length];
    let delay = deleting ? deleteSpeed : typeSpeed;
    if (!deleting && length === word.length) delay = pause;
    if (deleting && length === 0) delay = 350;

    const timer = setTimeout(() => {
      if (!deleting && length === word.length) setDeleting(true);
      else if (deleting && length === 0) {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      } else setLength((l) => l + (deleting ? -1 : 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [started, reduced, words, index, length, deleting, typeSpeed, deleteSpeed, pause]);

  const text = reduced ? words[0] : words[index % words.length].slice(0, length);

  return (
    <span>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden>
        {text}
        <span className="type-caret" />
      </span>
    </span>
  );
}
