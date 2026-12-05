"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { chapterNumber, chapters } from "@/content/chapters";
import { copy } from "@/content/copy";
import { islandCopy } from "@/content/island";
import { getIsland, island, type ActivityView } from "@/lib/island";
import { useStore } from "@/lib/store";

const c = islandCopy.context;

/** Where you are: a page ("03", "Work"). */
type ContextData = { number: string; name: string };

/** After a route change the context shows this long (board, "Priority": 1.2 s). */
const ROUTE_MS = 1200;
const ROUTE_ID = "route";

const contextView: ActivityView<ContextData> = {
  Compact: ({ data }) => (
    <span className="flex items-center gap-2 pl-2.5 whitespace-nowrap">
      {data.number ? (
        <span className="text-caption-2 font-mono text-island-accent">
          {data.number}
        </span>
      ) : null}
      <span className="text-subhead font-semibold text-island-text">
        {data.name}
      </span>
    </span>
  ),
  Minimal: ({ data }) => (
    <span className="text-caption-1 font-mono font-semibold text-island-accent">
      {data.number || data.name.slice(0, 2)}
    </span>
  ),
  Row: ({ data }) => (
    <span className="flex w-full items-center gap-3">
      <span className="flex size-8 items-center justify-center rounded-chip bg-island-text/8 text-caption-1 font-mono text-island-accent">
        {data.number || data.name.slice(0, 2)}
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-subhead font-semibold text-island-text">
          {data.name}
        </span>
        <span className="text-caption-1 text-island-text-secondary">
          {c.here}
        </span>
      </span>
    </span>
  ),
  label: (d) => c.label(d.name),
};

/** Another activity is live (not a context one): only then is a route worth announcing. */
const othersLive = () =>
  getIsland().activities.some((a) => a.kind !== "device");

/**
 * The route context (R2.8; Island v2 board, "Priority" rank 5): after a route change "01 Home"
 * shows for 1.2 s, but only when something else is live (with nothing live, the idle island
 * already says where you are). Lowest rank, so it usually sits in the circle or the stack.
 * Inside a device it doesn't run (part 3): the menu bar, the phone's status bar and the shell's
 * bar already say where you are, so the island doesn't repeat it. Mounted by NavBar (always,
 * also while a device hides the nav's island). Renders nothing.
 */
export function IslandContext() {
  const pathname = usePathname();
  const first = useRef(true);

  // A route change: 1.2 s of "03 Work" (not on the first page of the visit).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const { device } = useStore.getState();
    if (device.id || device.overlay || !othersLive()) return;
    const page = useStore.getState().page.id;
    const chapter = chapters.find((ch) => ch.id === page);
    island.push({
      id: ROUTE_ID,
      kind: "device",
      data: {
        number: chapter ? chapterNumber(chapters.indexOf(chapter)) : "",
        name: chapter?.name ?? copy.nav.menuTitle,
      },
      view: contextView,
    });
    const timer = window.setTimeout(() => island.remove(ROUTE_ID), ROUTE_MS);
    return () => {
      window.clearTimeout(timer);
      island.remove(ROUTE_ID);
    };
  }, [pathname]);

  return null;
}
