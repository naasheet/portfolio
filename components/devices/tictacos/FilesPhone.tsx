"use client";

import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { projects, type Project } from "@/content/projects";
import { tictacCopy } from "@/content/tictacos";
import { openApp } from "./actions";
import { DocTile } from "./FilesApp";
import { addRecent } from "./filesState";

const f = tictacCopy.files;

/**
 * Files on a phone (R2.3, board: "Phone 390 · Files on a phone"): the projects as a list, a large
 * document tile, the title and its kind, a chevron. A tap opens a case study in Orchard
 * full-screen (a side project at its live site or repo).
 */
export function FilesPhone() {
  const router = useRouter();
  const open = (p: Project) => {
    addRecent(p.slug);
    if (p.hasCaseStudy) openApp(router, "orchard", p.slug);
    else {
      const url = p.links.live ?? p.links.repo;
      if (url) window.open(url, "_blank", "noopener");
    }
  };
  return (
    <ul
      aria-label={f.title}
      className="size-full overflow-y-auto overscroll-contain border-t border-[var(--tt-hairline)] px-4"
      data-lenis-prevent
    >
      {projects.map((p, i) => (
        <li key={p.slug} className="border-b border-[var(--tt-hairline)]">
          <button
            type="button"
            aria-label={tictacCopy.phone.openRow(p.title)}
            className="flex w-full items-center gap-3 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]"
            onClick={() => open(p)}
          >
            <DocTile
              index={i}
              selected={false}
              className="!h-[52px] !w-[58px] !gap-1 !p-2"
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[17px]">{p.title}</span>
              <span className="text-[13px] text-[var(--tt-ink-3)]">
                {p.hasCaseStudy ? f.caseStudy : f.sideProject}
              </span>
            </span>
            <ChevronRight
              aria-hidden
              className="size-4 shrink-0 text-[var(--tt-ink-3)]"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}
