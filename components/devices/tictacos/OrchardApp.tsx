"use client";

import {
  ChevronLeft,
  ChevronRight,
  Lock,
  PanelLeft,
  RotateCw,
} from "lucide-react";
import { projects } from "@/content/projects";
import { tictacCopy } from "@/content/tictacos";
import { siteUrl } from "@/lib/site";

const o = tictacCopy.orchard;

/** The host shown in the address bar ("nasheet.dev"). */
const host = (() => {
  try {
    return new URL(siteUrl).host;
  } catch {
    return "localhost";
  }
})();

/**
 * Orchard's address bar (R2.3, board: "Orchard — a case study"): the real route, as the board asks.
 */
export function OrchardToolbar({ slug }: { slug?: string }) {
  return (
    <div className="flex flex-1 items-center gap-1.5 pl-3">
      <button
        type="button"
        className="tictac-control"
        aria-label={tictacCopy.items.back}
        onClick={() => window.history.back()}
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        className="tictac-control"
        aria-label={tictacCopy.items.forward}
        onClick={() => window.history.forward()}
      >
        <ChevronRight className="size-4" />
      </button>
      <span className="tictac-control" aria-hidden>
        <PanelLeft className="size-4" />
      </span>
      <p
        aria-label={o.address}
        className="mx-auto flex h-7 w-full max-w-[460px] items-center justify-center gap-1.5 rounded-md bg-[var(--tt-control)] px-3 text-[12px] text-[var(--tt-ink-2)]"
      >
        <Lock className="size-3" />
        <span className="truncate">
          {host}/work/{slug ?? ""}
        </span>
        <RotateCw className="ml-auto size-3 opacity-60" />
      </p>
    </div>
  );
}

/**
 * Orchard, the browser (R2.3). Part 1: the window and its address bar with the project's title
 * and summary; part 2 puts the existing case-study page inside, scrolling in the window.
 */
export function OrchardApp({ slug }: { slug?: string }) {
  const project = projects.find((p) => p.slug === slug);
  return (
    <div
      className="flex size-full flex-col gap-3 overflow-y-auto border-t border-[var(--tt-hairline)] px-12 py-10"
      data-lenis-prevent
    >
      {project ? (
        <>
          <h2 className="text-[34px] font-bold tracking-[-0.02em]">
            {project.title}
          </h2>
          <p className="max-w-xl text-[15px] text-[var(--tt-ink-2)]">
            {project.summary}
          </p>
        </>
      ) : null}
      <p className="mt-6 text-[13px] text-[var(--tt-ink-3)]">{o.soon}</p>
    </div>
  );
}
