"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const subscribe = () => () => {};

/**
 * The laptop route's own page (R2.3): rendered into the server HTML for search engines and for
 * visitors without JavaScript (tictacos.css shows it only under `scripting: none`, and hides the
 * desktop there), then dropped right after hydration, so the desktop isn't rendering every page
 * a second time. The desktop's windows render the same content from content/.
 */
export function PageFallback({ children }: { children: ReactNode }) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  if (hydrated) return null;
  return <div data-page-fallback>{children}</div>;
}
