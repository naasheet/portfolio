"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { chapterNumber, chapters } from "@/content/chapters";
import { devices } from "@/content/devices";
import { copy } from "@/content/copy";
import { islandCopy } from "@/content/island";
import { getIsland, island, type ActivityView } from "@/lib/island";
import { useStore } from "@/lib/store";

const c = islandCopy.context;

/** Where you are: a page ("03", "Work") or a device ("tictacOS", "Files"). */
type ContextData = { number: string; name: string; detail?: string };

/** After a route change the context shows this long (board, "Priority": 1.2 s). */
const ROUTE_MS = 1200;
const DEVICE_ID = "device";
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
      {data.detail ? (
        <span className="text-footnote text-island-text-secondary">
          {data.detail}
        </span>
      ) : null}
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
          {data.detail ? c.device(data.name, data.detail) : data.name}
        </span>
        <span className="text-caption-1 text-island-text-secondary">
          {c.here}
        </span>
      </span>
    </span>
  ),
  label: (d) => c.label(d.detail ? c.device(d.name, d.detail) : d.name),
};

/** Another activity is live (not a context one): only then is a route worth announcing. */
const othersLive = () =>
  getIsland().activities.some((a) => a.kind !== "device");

/**
 * The device / route context (R2.8 part 2; Island v2 board, "Priority" rank 5). While a device is
 * open it stays in the island (the interface's name and app); after a route change it shows for
 * 1.2 s, but only when something else is live: with nothing live, the idle island already says
 * where you are. Lowest rank, so it usually sits in the circle or the stack. Renders nothing.
 */
export function IslandContext() {
  const pathname = usePathname();
  const first = useRef(true);

  // The open device (a route, or Tony's overlay).
  useEffect(() => {
    const show = (
      id: keyof typeof devices | null,
      app: string | null,
      overlay: keyof typeof devices | null,
    ) => {
      const which = id ?? overlay;
      if (!which) {
        island.remove(DEVICE_ID);
        return;
      }
      const d = devices[which];
      const appName = d.apps.find((a) => a.id === app)?.name;
      island.push({
        id: DEVICE_ID,
        kind: "device",
        data: { number: "", name: d.name, detail: appName },
        view: contextView,
      });
    };
    const read = () => {
      const { id, app, overlay } = useStore.getState().device;
      show(id, app, overlay);
    };
    read();
    const off = useStore.subscribe(
      (s) => [s.device.id, s.device.app, s.device.overlay] as const,
      read,
      {
        equalityFn: (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2],
      },
    );
    return () => {
      off();
      island.remove(DEVICE_ID);
    };
  }, []);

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
