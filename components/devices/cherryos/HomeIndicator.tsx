"use client";

import { useRouter } from "next/navigation";
import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { cherryCopy } from "@/content/cherryos";
import { toHome } from "./apps";

/** A swipe this far up (screen px) from the bottom edge goes home. */
const SWIPE = 36;

/**
 * The home indicator (R2.4): swipe up from it, or click it, to go up one level (unlock, or close
 * the app). On a real phone the bar hides (the phone draws its own) but the bottom edge still
 * takes the swipe (board: "Swipe up from the bottom edge for Home").
 */
export function HomeIndicator() {
  const router = useRouter();
  const start = useRef<number | null>(null);
  // A swipe already went home: the click that follows the pointerup doesn't go again.
  const swiped = useRef(false);

  const onDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = e.clientY;
  };
  const onUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const y0 = start.current;
    start.current = null;
    swiped.current = y0 !== null && y0 - e.clientY > SWIPE;
    if (swiped.current) toHome(router);
  };

  return (
    <button
      type="button"
      aria-label={cherryCopy.homeIndicator}
      className="cherry-indicator"
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={() => (start.current = null)}
      // A click (no swipe), Enter or Space.
      onClick={() => {
        if (!swiped.current) toHome(router);
        swiped.current = false;
      }}
    >
      <span className="cherry-indicator-bar" />
    </button>
  );
}
