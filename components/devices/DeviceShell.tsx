"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { AppIcon } from "@/components/home/AppIcon";
import { DeviceIsland } from "@/components/nav/island/DeviceIsland";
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
import { JoyStationStage } from "./joystation/JoyStationStage";
import {
  BOOT_KEY,
  closeMove,
  moveKind,
  openMove,
  REDUCED_FADE,
  type MoveContext,
} from "./moves";
import { SmokifyStage } from "./smokify/SmokifyStage";
import { LaptopStage } from "./tictacos/LaptopStage";
import { requestLogin } from "./tictacos/session";
import { TonyStage } from "./tony/TonyStage";

/** The devices whose interfaces are dark in both themes, as the real products are (R2.9). */
const ALWAYS_DARK: ReadonlySet<DeviceId> = new Set([
  "camera",
  "controller",
  "speaker",
]);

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
 * - **`overlay`** (part 3, the camera's Tony): no route; mounted over the desk by CameraSlot from
 *   the store's `device.overlay`, always opened from the desk, closed in place (closeDevice).
 * - **Opaque screens:** every device has an opaque screen behind its page; once it covers the
 *   view the canvas stops drawing (`ui.canvasCovered`).
 * - **Reduced motion:** no moves; the template's 200 ms fade both ways (the overlay fades itself).
 *
 * Until each interface exists (R2.5, R2.6) the old page renders inside, scrolling the document.
 */
export function DeviceShell({
  device,
  overlay = false,
  children,
}: {
  device: DeviceId;
  /** Shown over the desk with no route (the camera's Tony). */
  overlay?: boolean;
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
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Reduced motion: routes get the template's fade; the overlay has no template, so it fades.
    const kind = reduced ? "fade" : moveKind(device);
    let closing = false;
    const ctx: MoveContext = {
      content,
      stage,
      device,
      boot: kind === "laptop" && storage.get(BOOT_KEY) !== "1",
      fade: reduced ? REDUCED_FADE : undefined,
      onCovered: () => {
        if (!closing) ui.setCanvasCovered(true);
      },
    };

    let open: gsap.core.Timeline | null = null;
    let close: gsap.core.Timeline | null = null;
    if ((overlay || peekDeskOpen()) && !(reduced && !overlay)) {
      open = openMove(kind, ctx);
      if (ctx.boot) {
        storage.set(BOOT_KEY, "1");
        // tictacOS logs in after the boot (R2.3): the page shows at 1.9 s + 0.25 s, then 500 ms.
        requestLogin(2650);
      }
      if (kind === "fade") open.call(ctx.onCovered);
    } else {
      ui.setCanvasCovered(true);
    }

    const closer =
      reduced && !overlay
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
      gsap.set(content, { clearProps: "opacity,transform" });
      gsap.set(stage.querySelectorAll("[data-move]"), { clearProps: "all" });
    };
  }, [device, overlay]);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="region"
      aria-label={d.name}
      data-device-shell={device}
      data-app={app?.id}
      // R2.9: Tony, JoyStation and Smokify stay dark in both themes (globals.css).
      data-theme-scope={ALWAYS_DARK.has(device) ? "dark" : undefined}
      className={cn(
        "outline-none",
        overlay && "pointer-events-auto fixed inset-0",
      )}
    >
      {/* The moves' stage (part 2): under the page, over the canvas. */}
      <div
        ref={stageRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
      >
        {device === "laptop" ? <LaptopStage /> : null}
        {device === "phone" ? <PhoneStage /> : null}
        {device === "camera" ? <TonyStage /> : null}
        {device === "controller" ? <JoyStationStage /> : null}
        {device === "speaker" ? <SmokifyStage /> : null}
        <div
          data-move="grow"
          className="invisible fixed inset-0 rounded-card border border-border-default bg-surface-solid opacity-0"
        />
      </div>

      <div
        ref={contentRef}
        className={cn("z-10", overlay ? "absolute inset-0" : "relative")}
      >
        {/* The device's screen: opaque behind the page. */}
        <div
          aria-hidden
          data-device-screen
          className="fixed inset-0 -z-10 bg-bg-base"
        />
        <div
          className={cn(
            "device-bar pointer-events-none fixed inset-x-0 top-0 z-10 flex items-center justify-between gap-4",
            // tictacOS has its own way back: the cherry menu's "Put the laptop down" (Esc) on the
            // desktop, the cherry in the status row on phones. cherryOS (R2.4): Esc or a click
            // outside the phone in hand, Home's "Back to the desk" on a real phone.
            (device === "laptop" || device === "phone") && "hidden",
          )}
        >
          <p className="pointer-events-auto flex h-11 min-w-0 items-center gap-2 rounded-chip glass pr-4 pl-1.5 lg:h-12">
            <AppIcon icon={d.icon} size="sm" />
            <span className="truncate text-subhead">
              <span className="font-semibold">{d.name}</span>
              {app ? (
                <span className="text-text-secondary"> · {app.name}</span>
              ) : null}
            </span>
          </p>
          {/* R2.8 part 3: Tony, JoyStation and Smokify keep the island at the top centre. */}
          {device !== "laptop" && device !== "phone" ? (
            <div className="pointer-events-auto absolute top-(--nav-inset-top) left-1/2 -translate-x-1/2">
              <DeviceIsland device={device} place="inside" />
            </div>
          ) : null}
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
      {/* A real phone: the island's alerts at the top centre (R2.8 part 3). */}
      <DeviceIsland device={device} place="small" />
    </div>
  );
}
