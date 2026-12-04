"use client";

import { m } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/content/projects";
import { tictacCopy } from "@/content/tictacos";
import { DocTile } from "./FilesApp";

const q = tictacCopy.quickLook;

/** The panel's size (px). */
const W = 560;
const H = 400;

/** Where the panel opens: over Files' content area, a little right of centre, kept on screen. */
export function quickLookSpot(anchor: HTMLElement | null): {
  x: number;
  y: number;
} {
  const r = anchor?.getBoundingClientRect();
  const x = r
    ? r.left + r.width / 2 - W / 2 + 48
    : window.innerWidth / 2 - W / 2;
  const y = r ? r.top + 16 : 120;
  return {
    x: Math.max(8, Math.min(window.innerWidth - W - 8, x)),
    y: Math.max(36, Math.min(window.innerHeight - H - 100, y)),
  };
}

/**
 * Quick Look (R2.3, board: "Quick Look (Space)"): a floating preview of the selected project over
 * Files: its cover, title and one line (summary, role · year · stack), with "Open in Orchard" (or
 * the live site / repo for a side project). Space again or Esc closes it; the arrow keys keep
 * moving the selection in Files and the preview follows. Portalled to the desktop, so it can sit
 * over the window's edge as on the board; it springs in from 90%.
 */
export function QuickLook({
  project: p,
  index,
  spot,
  onClose,
  onOpen,
}: {
  project: Project;
  index: number;
  /** Its top-left corner (quickLookSpot). */
  spot: { x: number; y: number };
  onClose: () => void;
  onOpen: () => void;
}) {
  const [host] = useState(() =>
    document.querySelector<HTMLElement>(".tictac-desktop"),
  );
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  // Space or Esc closes (before Files or the shell see the key).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== " " && e.key !== "Escape") return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, [contenteditable=true]")) return;
      e.preventDefault();
      e.stopPropagation();
      close.current();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  if (!host) return null;
  const kind = p.hasCaseStudy
    ? tictacCopy.files.caseStudy
    : tictacCopy.files.sideProject;
  const outside = p.links.live ? q.site : p.links.repo ? q.repo : null;

  return createPortal(
    <m.div
      role="dialog"
      data-focused="true"
      aria-label={q.title(p.title, kind)}
      className="tictac-window absolute z-[999] flex flex-col"
      style={{ left: spot.x, top: spot.y, width: W, height: H }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
    >
      <header className="flex h-10 shrink-0 items-center gap-3 px-3">
        <div className="tictac-lights flex items-center gap-2">
          <button
            type="button"
            data-light="close"
            aria-label={q.close}
            className="tictac-light cursor-pointer"
            onClick={() => close.current()}
          >
            <X />
          </button>
        </div>
        <h2 className="min-w-0 flex-1 truncate text-center text-[13px] font-semibold">
          {q.title(p.title, kind)}
        </h2>
        {p.hasCaseStudy || outside ? (
          <button
            type="button"
            className="h-6 rounded-md bg-[var(--tt-control-on)] px-2.5 text-[12px] font-medium outline-none hover:bg-[var(--tt-highlight)] hover:text-[var(--tt-white)] focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]"
            onClick={onOpen}
          >
            {p.hasCaseStudy ? q.open : outside}
          </button>
        ) : (
          <span className="w-6" />
        )}
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 pb-5">
        <DocTile
          index={index}
          selected={false}
          className="!h-auto min-h-0 !w-full flex-1 !gap-3 !rounded-lg !p-6"
        />
        <p className="text-[20px] font-bold tracking-[-0.01em]">{p.title}</p>
        <p className="line-clamp-2 text-[12px] text-[var(--tt-ink-2)]">
          {p.summary} {p.role} · {p.year} · {p.stack.slice(0, 3).join(", ")}.
        </p>
      </div>
    </m.div>,
    host,
  );
}
