"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

const Terminal = dynamic(
  () => import("@/components/terminal/Terminal").then((m) => m.Terminal),
  { ssr: false },
);

/**
 * Terminal (R2.3, board: "Terminal"): the site's terminal (Phase 6), now a tictacOS window. The
 * same session, commands and history as the drawer; this window's body is its scroller. The
 * prompt takes focus when the window opens (` brings it forward and focuses it too: Desktop).
 */
export function TerminalApp() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The terminal loads on demand: focus its input once it's there.
    const el = root.current;
    if (!el) return;
    const focus = () => el.querySelector<HTMLInputElement>("input")?.focus();
    focus();
    const mo = new MutationObserver(() => {
      if (el.querySelector("input")) {
        focus();
        mo.disconnect();
      }
    });
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return (
    <div
      ref={root}
      className="size-full overflow-y-auto overscroll-contain bg-island-bg px-4 pt-2 pb-4"
      data-lenis-prevent
    >
      <Terminal />
    </div>
  );
}
