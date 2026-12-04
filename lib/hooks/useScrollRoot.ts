"use client";

import { createContext, useContext } from "react";

/**
 * The element a piece of content scrolls in (R2.3): null for the page itself (Lenis / the window),
 * or a scroll container such as tictacOS's Orchard window. Scroll-driven pieces read it: the
 * case study's reading progress and contents, and the count-ups' ScrollTriggers.
 */
export const ScrollRootContext = createContext<HTMLElement | null>(null);

export function useScrollRoot(): HTMLElement | null {
  return useContext(ScrollRootContext);
}
