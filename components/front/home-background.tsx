"use client";

import { usePathname } from "next/navigation";
import { DotGrid } from "./dot-grid";

/** The reactive dot grid only lives behind the home hero. */
export function HomeBackground() {
  return usePathname() === "/" ? <DotGrid /> : null;
}
