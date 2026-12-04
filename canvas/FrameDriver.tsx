"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { gsap } from "@/lib/motion/gsap";
import { DRAW_NOW_EVENT } from "@/lib/theme";
import { setFrameRequester } from "./frame";
import { usePageVisible } from "@/lib/hooks/usePageVisible";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { useStore } from "@/lib/store";

/**
 * One clock (CLAUDE.md §5.4): the canvas runs with frameloop "never" and renders from
 * gsap.ticker, after Lenis and ScrollTrigger have updated on the same frame. No frames while
 * the tab is hidden. Reduced motion draws one still frame, again on resize and when the shape
 * changes (CLAUDE.md §9.2). While an open device covers the canvas (R2.2, `ui.canvasCovered`) it
 * stops too, drawing one frame on resize so it's right when the device closes.
 */
export function FrameDriver() {
  const advance = useThree((s) => s.advance);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const reduced = useReducedMotion();
  const visible = usePageVisible();
  const covered = useStore((s) => s.ui.canvasCovered);

  // The theme reveal (R.5) needs the new colours drawn before the View Transition captures them,
  // and no animation frames run while it updates: draw one synchronously.
  useEffect(() => {
    const drawNow = () => advance(gsap.ticker.time);
    window.addEventListener(DRAW_NOW_EVENT, drawNow);
    return () => window.removeEventListener(DRAW_NOW_EVENT, drawNow);
  }, [advance]);

  useEffect(() => {
    if (reduced) {
      advance(0);
      // Instant shape swaps (RouteMorph) ask for a frame through canvas/frame.ts.
      setFrameRequester(() => advance(0));
      return () => setFrameRequester(null);
    }
    if (!visible) return;
    if (covered) {
      advance(gsap.ticker.time);
      return;
    }
    // gsap's time is in seconds, which is what R3F uses as elapsed time with frameloop "never".
    const tick = (time: number) => advance(time);
    gsap.ticker.add(tick, false, false); // last: after Lenis's raf
    return () => gsap.ticker.remove(tick);
  }, [advance, reduced, visible, covered, width, height]);

  return null;
}
