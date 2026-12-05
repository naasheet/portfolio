"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cherryCopy } from "@/content/cherryos";
import { closeDevice } from "@/lib/devices";
import { navigate } from "@/lib/motion/pageTransition";
import { cn } from "@/lib/utils";
import { launch } from "./apps";
import { CherryIcon } from "./CherryIcon";
import { closeSearch } from "./phoneState";
import { buildCherryIndex, searchCherry, type CherryHit } from "./searchIndex";

const t = cherryCopy.search;

/** The phone's own routes: these open inside it instead of leaving. */
const PHONE_ROUTES: Record<string, Parameters<typeof launch>[1]> = {
  "/about": "contacts",
  "/contact": "messages",
};

/**
 * cherryOS's Search (R2.4 part 2): Home's Search pill, Photos' search and a pull down on Home open
 * it. Type to find the phone's apps, my card's fields, the site's pages, projects and links; ↑ ↓
 * pick, Return opens (the top hit by default), Esc or Cancel closes. Over the screen, under the
 * status bar.
 */
export function SearchSheet() {
  const router = useRouter();
  const index = useMemo(() => buildCherryIndex(), []);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const hits = searchCherry(index, query);

  useEffect(() => {
    field.current?.focus({ preventScroll: true });
    // Esc closes Search first (before the shortcut chain puts the phone down).
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      closeSearch();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  const run = (hit: CherryHit) => {
    closeSearch();
    switch (hit.kind) {
      case "app":
        launch(router, hit.app);
        return;
      case "field":
        launch(router, "contacts");
        return;
      case "page": {
        const inside = PHONE_ROUTES[hit.route];
        if (inside) launch(router, inside);
        else if (hit.route === "/") closeDevice(router);
        else navigate(router, hit.route);
        return;
      }
      case "project":
        if (hit.href.startsWith("/")) navigate(router, hit.href);
        else window.open(hit.href, "_blank", "noopener,noreferrer");
        return;
      case "link":
        window.open(hit.url, "_blank", "noopener,noreferrer");
        return;
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAt((i) => Math.min(hits.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAt((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      const hit = hits[at] ?? hits[0];
      if (hit) {
        e.preventDefault();
        run(hit);
      }
    }
  };

  return (
    <div role="dialog" aria-modal aria-label={t.title} className="cherry-search">
      <div className="cherry-search-bar">
        <label className="cherry-glass cherry-glass--dark cherry-search-field">
          <Search className="size-4 shrink-0 opacity-70" />
          <input
            ref={field}
            type="search"
            value={query}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            aria-controls="cherry-search-results"
            aria-activedescendant={hits[at] ? `cherry-hit-${hits[at].id}` : undefined}
            enterKeyHint="go"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent outline-none"
            onChange={(e) => {
              setQuery(e.target.value);
              setAt(0);
            }}
            onKeyDown={onKeyDown}
          />
        </label>
        <button type="button" className="cherry-search-cancel cherry-press" onClick={closeSearch}>
          {t.cancel}
        </button>
      </div>

      <ul id="cherry-search-results" role="listbox" aria-label={t.title} className="cherry-search-list">
        {query.trim() && hits.length === 0 ? (
          <li className="cherry-app-sub px-4">{t.none(query.trim())}</li>
        ) : null}
        {hits.map((hit, i) => (
          <li key={hit.id} id={`cherry-hit-${hit.id}`} role="option" aria-selected={i === at}>
            <button
              type="button"
              tabIndex={-1}
              className={cn("cherry-hit cherry-press", i === at && "cherry-hit--on")}
              onPointerMove={() => setAt(i)}
              onClick={() => run(hit)}
            >
              {hit.kind === "app" ? (
                <CherryIcon app={hit.app} className="cherry-tile--sm" />
              ) : (
                <span aria-hidden className="cherry-hit-kind">
                  {t.kinds[hit.kind].slice(0, 1)}
                </span>
              )}
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-[16px]">{hit.title}</span>
                <span className="block truncate text-[13px] text-[var(--cherry-label)]">{hit.sub}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
