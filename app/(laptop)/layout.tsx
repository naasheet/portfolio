import type { ReactNode } from "react";
import { DeviceShell } from "@/components/devices/DeviceShell";
import { Desktop } from "@/components/devices/tictacos/Desktop";

/**
 * Every route of the laptop mounts into its device shell (R2.2), and from 768 px up into
 * tictacOS's desktop (R2.3), which outlives the routes: each route only opens its window. The
 * route's own page is rendered once: shown on phones until tictacOS's phone layout (R2.3 part 4),
 * hidden on the desktop but kept in the HTML for no-JS visitors and search engines.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DeviceShell device="laptop">
      <div className="md:hidden">{children}</div>
      <div className="max-md:hidden">
        <Desktop />
      </div>
    </DeviceShell>
  );
}
