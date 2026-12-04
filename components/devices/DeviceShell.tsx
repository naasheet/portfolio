"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { AppIcon } from "@/components/home/AppIcon";
import { IconButton } from "@/components/ui/IconButton";
import { Kbd } from "@/components/ui/Kbd";
import { deviceCopy, devices, type DeviceId } from "@/content/devices";
import { storage } from "@/lib/browser";
import { closeDevice, setDeviceCloser } from "@/lib/devices";
import { useFocusTrap } from "@/lib/hooks/useFocusTrap";
import { gsap } from "@/lib/motion/gsap";
import { peekDeskOpen } from "@/lib/motion/pageTransition";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PhoneStage } from "./cherryos/PhoneStage";
import { BOOT_KEY, closeMove, moveKind, openMove, type MoveContext } from "./moves";
import { LaptopStage } from "./tictacos/LaptopStage";

/**
 * The one shell every device interface mounts into (R2.2). Each device's route group has a layout
 * that renders <DeviceShell device="…">, so moving between two routes of one device (/about →
 * /contact, /work → /work/[slug]) keeps the shell mounted and only switches the app.
 *
 * It owns: the focus trap (Tab stays in the device; overlays above it stack their own trap), the
 * device bar (which interface and app is open, and the way back to the desk), the app from
 * `?app=` (the store's `device.app`, written by DeviceWatcher), and the open and close moves
 * (part 2, components/devices/moves.ts). Esc closes it through the shortcut chain
 * (lib/shortcuts.ts → closeDevice, which plays the shell's close first), Back through the browser
 * (no DOM move: the shell is gone at once; the canvas still dollies out / sets the phone down).
 * While it's open the site nav is hidden (`html[data-device]`) and the canvas keeps the desk.
 *
 * - **From the desk** (`peekDeskOpen()`, set by navigate()): the device's move. A load, a reload,
 *   Forward, or a link from another page shows it already open.
 * - **Opaque screens:** the laptop and the phone (and every device below 768 px) have an opaque
 *   screen behind the page; once it covers the view the canvas stops drawing (`ui.canvasCovered`).
 * - **Reduced motion:** no moves; the template's 200 ms fade both ways.
 *
 * Until each interface exists (R2.3–R2.6) the old page renders inside, scrolling the document.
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
  const contentRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, ref);

  // Before paint: hide the page if a move is about to reveal it.
  useLayoutEffect(() => {
    const content = contentRef.current;
    const stage = stageRef.current;
    if (!content || !stage) return;
    const ui = useStore.getState().ui;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const kind = moveKind(device);
    const opaque = kind !== "fade";
    let closing = false;
    const ctx: MoveContext = {
      content,
      stage,
      device,
      boot: kind === "laptop" && storage.get(BOOT_KEY) !== "1",
      onCovered: () => {
        if (opaque && !closing) ui.setCanvasCovered(true);
      },
    };

    let open: gsap.core.Timeline | null = null;
    let close: gsap.core.Timeline | null = null;
    if (peekDeskOpen() && !reduced) {
      open = openMove(kind, ctx);
      if (ctx.boot) storage.set(BOOT_KEY, "1");
    } else if (opaque) {
      ui.setCanvasCovered(true);
    }

    const closer = reduced
      ? null
      : () =>
          new Promise<void>((resolve) => {
            closing = true;
            ui.setCanvasCovered(false);
            // Mid-open: run the open backwards from where it is (twice as fast).
            if (open?.isActive()) {
              open.eventCallback("onReverseComplete", () => resolve());
              open.timeScale(2).reverse();
              return;
            }
            open?.kill();
            close = closeMove(kind, ctx);
            close.eventCallback("onComplete", () => resolve());
          });
    setDeviceCloser(closer);

    return () => {
      open?.kill();
      close?.kill();
      setDeviceCloser(null);
      ui.setCanvasCovered(false);
      // Back mid-move, or an Activity hiding this route: leave nothing half-way.
      gsap.set(content, { clearProps: "opacity" });
      gsap.set(stage.querySelectorAll("[data-move]"), { clearProps: "all" });
    };
  }, [device]);

  const fullScreen = device === "laptop" || device === "phone";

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
      {/* The moves' stage (part 2): under the page, over the canvas. */}
      <div ref={stageRef} aria-hidden className="pointer-events-none fixed inset-0 z-0">
        {device === "laptop" ? <LaptopStage /> : null}
        {device === "phone" ? <PhoneStage /> : null}
        <div
          data-move="grow"
          className="invisible fixed inset-0 rounded-card border border-border-default bg-surface-solid opacity-0"
        />
      </div>

      <div ref={contentRef} className="relative z-10">
        {/* The device's screen: opaque behind the page (all devices on phones). */}
        <div
          aria-hidden
          data-device-screen
          className={cn(
            "fixed inset-0 -z-10 bg-bg-base",
            !fullScreen && "hidden max-md:block",
          )}
        />
        <div className="device-bar pointer-events-none fixed inset-x-0 top-0 z-10 flex items-center justify-between gap-4">
          <p className="glass pointer-events-auto flex h-11 min-w-0 items-center gap-2 rounded-chip pr-4 pl-1.5 lg:h-12">
            <AppIcon icon={d.icon} size="sm" />
            <span className="truncate text-subhead">
              <span className="font-semibold">{d.name}</span>
              {app ? <span className="text-text-secondary"> · {app.name}</span> : null}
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
              className="lg:h-12 lg:w-12 lg:min-w-12"
              onClick={() => closeDevice(router)}
            />
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
