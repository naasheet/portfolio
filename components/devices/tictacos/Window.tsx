"use client";

import { m, useDragControls, useMotionValue } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { useEffect, type ReactNode, type RefObject } from "react";
import { tictacCopy } from "@/content/tictacos";
import { cn } from "@/lib/utils";
import { APPS } from "./apps";
import {
  closeWindow,
  focusWindow,
  minimiseWindow,
  moveWindow,
  toggleZoom,
  type TictacAppId,
  type WindowState,
} from "./windows";

/** The menu bar's height and the dock's reserved band (px): windows open between them. */
export const MENU_BAR_H = 28;
export const DOCK_BAND = 92;
const GAP = 8;

/** Where each window flies to when it's minimised (its dock icon), set just before. */
const genie: Partial<Record<TictacAppId, { dx: number; dy: number }>> = {};

/** The board's window motion: open from 94% with a spring, close in 180 ms. */
const OPEN = { type: "spring", stiffness: 420, damping: 32 } as const;
const CLOSE = { duration: 0.18, ease: [0.4, 0, 1, 1] } as const;

export type DesktopSize = { w: number; h: number };

/** The window's frame on the desktop: its default spot or where it was left, or zoomed. */
export function frameOf(id: TictacAppId, win: WindowState, desk: DesktopSize) {
  const spec = APPS[id];
  const top = MENU_BAR_H + GAP;
  const freeH = desk.h - top - DOCK_BAND;
  if (win.zoomed && !spec.fixed) {
    return { x: GAP, y: top, w: desk.w - GAP * 2, h: freeH - GAP };
  }
  const w = Math.min(spec.w, desk.w - GAP * 2);
  const h = Math.min(spec.h, freeH - GAP);
  const x = win.x ?? Math.round(GAP + spec.fx * (desk.w - GAP * 2 - w));
  const y = win.y ?? Math.round(top + spec.fy * (freeH - h));
  return { x, y, w, h };
}

/**
 * One tictacOS window (R2.3): traffic lights (close, minimise, zoom; colour only while focused or
 * hovered, glyphs on hover), a title bar you drag it by, and the app inside. Two layers so the
 * transforms never fight: the outer one is where it sits (dragged), the inner one plays the
 * board's motion (open spring, 180 ms close, and the minimise genie: scaleY first, then into the
 * dock icon, 420 ms). Mounted inside AnimatePresence by the Desktop while open or minimised.
 */
export function Window({
  id,
  layer,
  win,
  focused,
  desk,
  bounds,
  title,
  titlebar,
  sidebar,
  children,
  className,
}: {
  id: TictacAppId;
  /** Its place in the stack (Desktop: stackRanks), 0 at the back. */
  layer: number;
  win: WindowState;
  focused: boolean;
  desk: DesktopSize;
  bounds: RefObject<HTMLDivElement | null>;
  title: string;
  /** Replaces the centred title (Files' toolbar, Orchard's address bar). */
  titlebar?: ReactNode;
  /** A sidebar's width: its blurred strip runs up under the traffic lights (Files). */
  sidebar?: number;
  children: ReactNode;
  className?: string;
}) {
  const frame = frameOf(id, win, desk);
  const x = useMotionValue(frame.x);
  const y = useMotionValue(frame.y);
  const drag = useDragControls();
  const spec = APPS[id];

  // Follow the store's spot (zoom, a reset) unless the visitor is dragging.
  useEffect(() => {
    x.set(frame.x);
    y.set(frame.y);
  }, [frame.x, frame.y, x, y]);

  const minimised = win.state === "minimised";
  const target = genie[id] ?? { dx: 0, dy: desk.h };

  return (
    <m.div
      className="absolute top-0 left-0"
      style={{ x, y, width: frame.w, height: frame.h, zIndex: 10 + layer }}
      drag={!win.zoomed}
      dragListener={false}
      dragControls={drag}
      dragMomentum={false}
      dragConstraints={bounds}
      dragElastic={0}
      onDragEnd={() => moveWindow(id, Math.round(x.get()), Math.round(y.get()))}
      onPointerDownCapture={() => focusWindow(id)}
    >
      <m.section
        aria-label={title}
        data-focused={focused ? "true" : "false"}
        data-window={id}
        className={cn("tictac-window flex size-full flex-col", className)}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={
          minimised
            ? {
                opacity: [1, 1, 0],
                scaleY: [1, 0.35, 0.05],
                scaleX: [1, 0.9, 0.08],
                x: [0, target.dx * 0.15, target.dx],
                y: [0, target.dy * 0.45, target.dy],
                transition: {
                  duration: 0.42,
                  ease: "easeIn",
                  times: [0, 0.45, 1],
                },
              }
            : {
                opacity: 1,
                scale: 1,
                scaleX: 1,
                scaleY: 1,
                x: 0,
                y: 0,
                transition: OPEN,
              }
        }
        exit={{ opacity: 0, scale: 0.94, transition: CLOSE }}
        style={{ pointerEvents: minimised ? "none" : undefined }}
        aria-hidden={minimised || undefined}
      >
        {sidebar ? (
          <div
            aria-hidden
            className="tictac-sidebar absolute inset-y-0 left-0"
            style={{ width: sidebar }}
          />
        ) : null}
        <header
          className="relative flex h-[52px] shrink-0 items-center gap-3 px-4 select-none"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button, input, a")) return;
            drag.start(e);
          }}
          onDoubleClick={(e) => {
            if (
              !(e.target as HTMLElement).closest("button, input, a") &&
              !spec.fixed
            )
              toggleZoom(id);
          }}
        >
          <TrafficLights id={id} fixed={spec.fixed} />
          {titlebar ?? (
            <h2
              className={cn(
                "pointer-events-none absolute inset-x-0 text-center text-[13px] font-semibold",
                focused ? "text-[var(--tt-ink)]" : "text-[var(--tt-ink-3)]",
              )}
            >
              {title}
            </h2>
          )}
        </header>
        <div className="relative min-h-0 flex-1">{children}</div>
      </m.section>
    </m.div>
  );
}

/** Close, minimise and zoom. Minimising first measures the dock icon it flies into. */
function TrafficLights({ id, fixed }: { id: TictacAppId; fixed?: boolean }) {
  const t = tictacCopy.window;
  return (
    <div className="tictac-lights relative z-10 flex items-center gap-2">
      <button
        type="button"
        data-light="close"
        aria-label={t.close}
        className="tictac-light cursor-pointer"
        onClick={() => closeWindow(id)}
      >
        <X />
      </button>
      <button
        type="button"
        data-light="min"
        aria-label={t.minimise}
        className="tictac-light cursor-pointer"
        onClick={(e) => {
          setGenieTarget(id, e.currentTarget.closest("[data-window]"));
          minimiseWindow(id);
        }}
      >
        <Minus />
      </button>
      <button
        type="button"
        data-light="zoom"
        aria-label={t.zoom}
        className="tictac-light cursor-pointer"
        disabled={fixed}
        onClick={() => toggleZoom(id)}
      >
        <Plus />
      </button>
    </div>
  );
}

/** Measure the window and its dock icon, so the genie lands on the icon. */
export function setGenieTarget(id: TictacAppId, windowEl: Element | null) {
  const icon = document
    .querySelector(`[data-dock-icon="${id}"]`)
    ?.getBoundingClientRect();
  const box = windowEl?.getBoundingClientRect();
  if (!icon || !box) return;
  genie[id] = {
    dx: icon.left + icon.width / 2 - (box.left + box.width / 2),
    dy: icon.top + icon.height / 2 - (box.top + box.height / 2),
  };
}
