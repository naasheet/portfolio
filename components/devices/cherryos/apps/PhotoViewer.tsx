"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { cherryCopy } from "@/content/cherryos";
import { cn } from "@/lib/utils";
import type { PhotoItem } from "./PhotosApp";

const t = cherryCopy.photos;

/**
 * One photo, full screen inside the phone (R2.4 part 2): the photo (or its placeholder), its
 * caption, "3 of 12", ← → or a swipe to move, Esc or ✕ to close (Esc stops here: the phone stays up).
 */
export function PhotoViewer({
  list,
  start,
  onClose,
}: {
  list: readonly PhotoItem[];
  start: number;
  onClose: () => void;
}) {
  const [at, setAt] = useState(start);
  const close = useRef<HTMLButtonElement>(null);
  const x0 = useRef<number | null>(null);
  const item = list[at];
  const move = (d: number) => setAt((i) => Math.min(list.length - 1, Math.max(0, i + d)));

  // The latest close and count for the key handler (bound once).
  const latest = useRef({ onClose, last: list.length - 1 });
  useEffect(() => {
    latest.current = { onClose, last: list.length - 1 };
  });

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      const { onClose: done, last } = latest.current;
      if (e.key === "ArrowLeft") setAt((i) => Math.max(0, i - 1));
      else if (e.key === "ArrowRight") setAt((i) => Math.min(last, i + 1));
      else if (e.key === "Escape") {
        // Before the shortcut chain: closing the viewer, not putting the phone down.
        e.preventDefault();
        e.stopImmediatePropagation();
        done();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  if (!item) return null;
  const onDown = (e: ReactPointerEvent) => {
    x0.current = e.clientX;
  };
  const onUp = (e: ReactPointerEvent) => {
    if (x0.current === null) return;
    const dx = e.clientX - x0.current;
    x0.current = null;
    if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
  };

  return (
    <div
      role="dialog"
      aria-modal
      aria-label={item.photo?.alt ?? t.placeholder}
      className="cherry-viewer"
      onPointerDown={onDown}
      onPointerUp={onUp}
    >
      <div className="cherry-viewer-top">
        <button
          ref={close}
          type="button"
          aria-label={t.viewer.close}
          className="cherry-glass cherry-glass--dark cherry-round-sm cherry-press"
          onClick={onClose}
        >
          <X className="size-5" />
        </button>
        <span className="text-[15px] font-semibold">{t.viewer.of(at + 1, list.length)}</span>
        <span className="size-11" />
      </div>
      <div className="relative min-h-0 flex-1">
        {item.photo ? (
          <Image src={item.photo.src} alt={item.photo.alt} fill sizes="402px" className="object-contain" />
        ) : (
          <span className={cn("cherry-photo-ph absolute inset-x-6 inset-y-10 rounded-2xl", `cherry-photo-ph--${item.index % 6}`)}>
            <span className="cherry-poster-label m-auto">{t.placeholder}</span>
          </span>
        )}
      </div>
      <div className="cherry-viewer-bottom">
        <button
          type="button"
          aria-label={t.viewer.prev}
          disabled={at === 0}
          className="cherry-glass cherry-glass--dark cherry-round-sm cherry-press"
          onClick={() => move(-1)}
        >
          <ChevronLeft className="size-5" />
        </button>
        <p className="min-w-0 flex-1 text-center text-[15px]">{item.photo?.caption ?? ""}</p>
        <button
          type="button"
          aria-label={t.viewer.next}
          disabled={at === list.length - 1}
          className="cherry-glass cherry-glass--dark cherry-round-sm cherry-press"
          onClick={() => move(1)}
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
    </div>
  );
}
