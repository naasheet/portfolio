"use client";

import dynamic from "next/dynamic";

const Terminal = dynamic(
  () => import("@/components/terminal/Terminal").then((m) => m.Terminal),
  { ssr: false },
);

/**
 * Terminal (R2.3, board: "Terminal"): the site's terminal (Phase 6), now a tictacOS window. The
 * same session, commands and history as the drawer; this window's body is its scroller.
 */
export function TerminalApp() {
  return (
    <div
      className="size-full overflow-y-auto overscroll-contain bg-island-bg px-4 pt-2 pb-4"
      data-lenis-prevent
    >
      <Terminal />
    </div>
  );
}
