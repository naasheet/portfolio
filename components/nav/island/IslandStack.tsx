"use client";

import { m } from "framer-motion";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { islandCopy } from "@/content/island";
import { focusRing } from "@/components/ui/controlStyles";
import type { IslandActivity } from "@/lib/island";
import { cn } from "@/lib/utils";

/**
 * The stack (Island v2 board, "Hover the circle: the stack"): every live activity in the island's
 * order, primary first, under the island. Hover the circle or long-press it (touch) to see it, or
 * ↓ from the island's focus stop. A row makes that activity primary (and opens its card).
 * Keyboard: ↑ ↓ move between rows (roving), Enter picks, Esc closes (the island handles Esc).
 */
export function IslandStack({
  activities,
  keyboard,
  reduced,
  onPick,
}: {
  activities: IslandActivity[];
  keyboard: boolean;
  reduced: boolean;
  onPick: (activity: IslandActivity) => void;
}) {
  const list = useRef<HTMLUListElement>(null);

  // Opened from the keyboard: focus the first row.
  useEffect(() => {
    if (keyboard) list.current?.querySelector<HTMLElement>("button")?.focus();
  }, [keyboard]);

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const rows = [...(list.current?.querySelectorAll("button") ?? [])];
    const at = rows.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      rows[(at + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length];
    next?.focus();
  };

  return (
    <m.div
      data-island-stack
      role="group"
      aria-label={islandCopy.stackLabel}
      className="absolute top-full left-1/2 z-10 mt-2 w-[min(400px,calc(100vw-20px))] -translate-x-1/2 rounded-[28px] border border-island-border bg-island-bg p-2 text-island-text shadow-overlay"
      initial={{ opacity: 0, y: reduced ? 0 : -6, scale: reduced ? 1 : 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: reduced ? 0 : -6, scale: reduced ? 1 : 0.97 }}
      transition={
        reduced
          ? { duration: 0.15 }
          : { type: "spring", stiffness: 380, damping: 28 }
      }
    >
      <div className="flex items-center justify-between px-3 pt-1 pb-2">
        <span className="text-caption-2 font-mono tracking-wider text-island-text-secondary uppercase">
          {islandCopy.stack(activities.length)}
        </span>
        <span className="text-caption-2 text-island-text-secondary">
          {islandCopy.stackHint}
        </span>
      </div>
      <ul ref={list} onKeyDown={onKey} className="flex flex-col gap-1">
        {activities.map((a, i) => {
          const Row = a.view.Row ?? a.view.Compact;
          return (
            <m.li
              key={a.id}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : i * 0.04, duration: 0.2 }}
            >
              <button
                type="button"
                data-cursor="orbit"
                aria-label={a.view.label(a.data)}
                aria-current={i === 0 ? "true" : undefined}
                onClick={() => onPick(a)}
                className={cn(
                  "flex w-full cursor-pointer items-center rounded-[20px] px-2 py-2 text-left transition-colors duration-150 ease-out hover:bg-island-text/8",
                  i === 0 && "bg-island-text/6",
                  focusRing,
                )}
              >
                <Row data={a.data} />
              </button>
            </m.li>
          );
        })}
      </ul>
    </m.div>
  );
}
