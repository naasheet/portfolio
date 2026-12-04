"use client";

import { useEffect, useRef } from "react";
import { useScrollRoot } from "@/lib/hooks/useScrollRoot";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/**
 * A thin teal bar across the top of the window that fills as the page is read (4.5; Case study
 * frames). It follows `scroll.progress` (written by RouteWatcher for the current page) through a
 * store subscription that writes the bar's transform directly: no React state, no extra loop.
 * Inside a scroll container (tictacOS's Orchard, R2.3) it follows that container's scroll and
 * sticks to its top instead.
 */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const root = useScrollRoot();

  useEffect(() => {
    const write = (p: number) => {
      if (bar.current)
        bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
    };
    if (root) {
      const update = () => {
        const max = root.scrollHeight - root.clientHeight;
        write(max > 0 ? root.scrollTop / max : 0);
      };
      update();
      root.addEventListener("scroll", update, { passive: true });
      return () => root.removeEventListener("scroll", update);
    }
    write(useStore.getState().scroll.progress);
    return useStore.subscribe((s) => s.scroll.progress, write);
  }, [root]);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none inset-x-0 top-0 h-0.5",
        root ? "sticky z-10 -mb-0.5" : "fixed z-persistent",
      )}
    >
      <div
        ref={bar}
        className="h-full origin-left scale-x-0 bg-accent-primary"
      />
    </div>
  );
}
