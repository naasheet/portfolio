"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { AppIcon } from "@/components/home/AppIcon";
import { IconButton } from "@/components/ui/IconButton";
import { Kbd } from "@/components/ui/Kbd";
import { deviceCopy, devices, type DeviceId } from "@/content/devices";
import { closeDevice } from "@/lib/devices";
import { useFocusTrap } from "@/lib/hooks/useFocusTrap";
import { useStore } from "@/lib/store";

/**
 * The one shell every device interface mounts into (R2.2). Each device's route group has a layout
 * that renders <DeviceShell device="…">, so moving between two routes of one device (/about →
 * /contact, /work → /work/[slug]) keeps the shell mounted and only switches the app.
 *
 * It owns: the focus trap (Tab stays in the device; overlays above it stack their own trap), the
 * device bar (which interface and app is open, and the way back to the desk), and the app from
 * `?app=` (the store's `device.app`, written by DeviceWatcher). Esc closes it through the
 * shortcut chain (lib/shortcuts.ts → closeDevice), Back through the browser. While it's open the
 * site nav is hidden (`html[data-device]`, set before paint on a load) and the canvas dims the
 * desk behind it (RouteMorph, DEVICE_FADE).
 *
 * Part 1: the open / close is the page transition (2.5: 300 ms, a 200 ms fade under reduced
 * motion), and a load or reload shows the device already open. Each device's own move (dolly,
 * lift, eyecup, streaks, sheet) comes in parts 2 and 3. Until each interface exists (R2.3–R2.6),
 * the old page renders inside, scrolling the document as before.
 */
export function DeviceShell({
  device,
  children,
}: {
  device: DeviceId;
  children: ReactNode;
}) {
  const d = devices[device];
  const appId = useStore((s) => (s.device.id === device ? s.device.app : null));
  const app = d.apps.find((a) => a.id === appId) ?? d.apps[0];
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, ref);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="region"
      aria-label={d.name}
      data-device-shell={device}
      data-app={app?.id}
      className="outline-none"
    >
      <div className="device-bar pointer-events-none fixed inset-x-0 top-0 z-10 flex items-center justify-between gap-4">
        <p className="glass pointer-events-auto flex h-11 min-w-0 items-center gap-2 rounded-chip pr-4 pl-1.5 lg:h-12">
          <AppIcon icon={d.icon} size="sm" />
          <span className="truncate text-subhead">
            <span className="font-semibold">{d.name}</span>
            {app ? (
              <span className="text-text-secondary"> · {app.name}</span>
            ) : null}
          </span>
        </p>
        <div className="pointer-events-auto flex items-center gap-3">
          <span
            aria-hidden
            className="hidden items-center gap-2 text-footnote text-text-secondary md:flex"
          >
            <Kbd>Esc</Kbd>
            {deviceCopy.closeHint}
          </span>
          <IconButton
            icon={<X />}
            aria-label={deviceCopy.close(d.name)}
            className="lg:h-12 lg:min-w-12 lg:w-12"
            onClick={() => closeDevice(router)}
          />
        </div>
      </div>
      {children}
    </div>
  );
}
