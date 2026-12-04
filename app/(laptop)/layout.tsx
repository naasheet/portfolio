import type { ReactNode } from "react";
import { DeviceShell } from "@/components/devices/DeviceShell";
import { Desktop } from "@/components/devices/tictacos/Desktop";
import { PageFallback } from "@/components/devices/tictacos/PageFallback";

/**
 * Every route of the laptop mounts into its device shell (R2.2) and into tictacOS (R2.3), which
 * outlives the routes: each route only opens its window. From 768 px the desktop, below it the
 * phone layout (one window at a time, the dock, the window stack). The route's own page goes into
 * the server HTML for search engines and no-JS visitors, then is dropped after hydration.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DeviceShell device="laptop">
      <PageFallback>{children}</PageFallback>
      <Desktop />
    </DeviceShell>
  );
}
