"use client";

import { m } from "framer-motion";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { projects } from "@/content/projects";
import { tictacCopy } from "@/content/tictacos";
import { closeDevice } from "@/lib/devices";
import { navigate } from "@/lib/motion/pageTransition";
import { runLine } from "@/lib/terminal/run";
import { cn } from "@/lib/utils";
import { openApp } from "./actions";
import { DocTile } from "./FilesApp";
import { buildIndex, search, type Hit } from "./spotlightIndex";
import { TictacIcon } from "./TictacIcon";
import { openWindow } from "./windows";

const sp = tictacCopy.spotlight;

/** Pages that live in the laptop open their window; the rest leave for their device. */
const LAPTOP_PAGES: Record<string, Parameters<typeof openApp>[1]> = {
  "/work": "files",
  "/skills": "about",
};

/**
 * Spotlight (R2.3, board: "Spotlight (⌘ Space)"): search across projects, tictacOS's apps, the
 * site's pages, skills and terminal commands. The top hit completes the typed text in grey ("upi
 * fraud GNN — Files"); ↑ ↓ move, Return opens the selected hit (the top one by default), Esc or a
 * click outside closes. Opening: a case study in Orchard (a side project at its site), an app's
 * window, a page (in the laptop, or its device), a skill in Storage, a command in the Terminal.
 */
export function Spotlight({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const index = useMemo(() => buildIndex(), []);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => search(index, query), [index, query]);
  const top = hits[0];
  const selected = hits[Math.min(picked, hits.length - 1)];

  useEffect(() => {
    input.current?.focus();
  }, []);

  const run = (hit: Hit) => {
    onClose();
    switch (hit.kind) {
      case "project": {
        const p = projects.find((x) => x.slug === hit.slug);
        if (hit.caseStudy) openApp(router, "orchard", hit.slug);
        else if (p?.links.live || p?.links.repo)
          window.open(p.links.live ?? p.links.repo, "_blank", "noopener");
        else openApp(router, "files");
        return;
      }
      case "app":
        if (hit.app === "settings") openWindow("settings", { pane: "storage" });
        else openApp(router, hit.app);
        return;
      case "page": {
        const app = LAPTOP_PAGES[hit.route];
        if (app) openApp(router, app);
        else if (hit.route === "/") closeDevice(router);
        else navigate(router, hit.route);
        return;
      }
      case "skill":
        openWindow("settings", { pane: "storage" });
        return;
      case "command":
        openApp(router, "terminal");
        // The Terminal's window mounts first; then the command runs in its session.
        window.setTimeout(() => void runLine(hit.title, router), 60);
        return;
    }
  };

  const completion =
    top && query && top.title.toLowerCase().startsWith(query.toLowerCase())
      ? top.title.slice(query.length)
      : "";

  return (
    <div className="absolute inset-0 z-[1002]" onPointerDown={onClose}>
      <m.div
        role="dialog"
        aria-label={sp.label}
        className="tictac-menu absolute top-[18%] left-1/2 w-[640px] max-w-[calc(100%-32px)] -translate-x-1/2 overflow-hidden !rounded-[14px] p-0"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.12, ease: "easeOut" }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="relative flex h-[52px] items-center gap-3 px-4">
          <Search
            aria-hidden
            className="size-5 shrink-0 text-[var(--tt-ink-2)]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute left-12 text-[22px] whitespace-pre text-[var(--tt-ink-3)]"
          >
            <span className="invisible">{query}</span>
            {completion}
            {top && query ? ` — ${top.sub.split(" · ").pop()}` : ""}
          </span>
          <input
            ref={input}
            role="combobox"
            aria-expanded={hits.length > 0}
            aria-controls="spotlight-results"
            aria-activedescendant={selected ? `spot-${selected.id}` : undefined}
            aria-label={sp.label}
            placeholder={sp.placeholder}
            value={query}
            spellCheck={false}
            autoComplete="off"
            className="relative w-full bg-transparent text-[22px] text-[var(--tt-ink)] outline-none placeholder:text-[var(--tt-ink-3)]"
            onChange={(e) => {
              setQuery(e.target.value);
              setPicked(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setPicked((i) => Math.min(hits.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setPicked((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && selected) {
                e.preventDefault();
                run(selected);
              } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }
            }}
          />
        </div>
        {query ? (
          <ul
            id="spotlight-results"
            role="listbox"
            aria-label={sp.label}
            className="border-t border-[var(--tt-hairline)] p-1.5"
          >
            {hits.length === 0 ? (
              <li className="px-3 py-2 text-[13px] text-[var(--tt-ink-3)]">
                {sp.empty}
              </li>
            ) : null}
            {hits.map((hit) => {
              const on = hit === selected;
              return (
                <li
                  key={hit.id}
                  id={`spot-${hit.id}`}
                  role="option"
                  aria-selected={on}
                  className={cn(
                    "flex h-11 cursor-default items-center gap-3 rounded-[8px] px-2.5",
                    on && "bg-[var(--tt-highlight)] text-[var(--tt-white)]",
                  )}
                  onPointerEnter={() => setPicked(hits.indexOf(hit))}
                  onClick={() => run(hit)}
                >
                  <HitIcon hit={hit} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[13px] font-medium">
                      {hit.title}
                    </span>
                    <span
                      className={cn(
                        "truncate text-[11px]",
                        on ? "opacity-80" : "text-[var(--tt-ink-3)]",
                      )}
                    >
                      {hit.sub}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}
      </m.div>
    </div>
  );
}

function HitIcon({ hit }: { hit: Hit }) {
  switch (hit.kind) {
    case "project":
      return (
        <span className="flex size-7 shrink-0 items-center justify-center">
          <DocTile
            index={hit.index}
            selected={false}
            small
            className="!h-5 !w-7"
          />
        </span>
      );
    case "app":
      return (
        <TictacIcon
          icon={
            hit.app === "files"
              ? "files"
              : hit.app === "orchard"
                ? "orchard"
                : hit.app === "terminal"
                  ? "terminal"
                  : hit.app === "settings"
                    ? "settings"
                    : "skills"
          }
          size={28}
          className="shrink-0"
        />
      );
    case "page":
      return <TictacIcon icon="orchard" size={28} className="shrink-0" />;
    case "skill":
      return <TictacIcon icon="skills" size={28} className="shrink-0" />;
    case "command":
      return <TictacIcon icon="terminal" size={28} className="shrink-0" />;
  }
}
