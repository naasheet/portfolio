import type { ReactNode } from "react";
import { DeviceShell } from "@/components/devices/DeviceShell";
import { PageFallback } from "@/components/devices/PageFallback";
import { CherryOS } from "@/components/devices/cherryos/CherryOS";

/**
 * Every route of the phone mounts into its device shell (R2.2) and into cherryOS (R2.4), which
 * outlives the routes: each route only opens its app (/about My Card, /contact Messages). The
 * route's own page goes into the server HTML for search engines and no-JS visitors, then is
 * dropped after hydration.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DeviceShell device="phone">
      <PageFallback>{children}</PageFallback>
      <CherryOS />
    </DeviceShell>
  );
}
