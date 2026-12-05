import type { ReactNode } from "react";

/** An app's scrolling body (R2.4): its own scroller (the arrows scroll it), room for the bar. */
export function AppScroll({ children }: { children: ReactNode }) {
  return (
    <div data-cherry-scroll data-lenis-prevent tabIndex={-1} className="cherry-scroll cherry-app-dark">
      {children}
      <div className="h-[calc(var(--cherry-bottom)+40px)]" />
    </div>
  );
}
