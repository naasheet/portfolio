"use client";

import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Folder,
  LayoutGrid,
  Laptop,
  List,
  Search,
  Share,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, type CSSProperties } from "react";
import { projects, type Project } from "@/content/projects";
import { tictacCopy } from "@/content/tictacos";
import { cn } from "@/lib/utils";
import { openApp } from "./actions";

const f = tictacCopy.files;

/** The sidebar's width: the Window paints its blurred strip under the traffic lights too. */
export const FILES_SIDEBAR = 200;

type Place = "all" | "studies" | "side" | `tag:${string}`;

/** Tag dot colours, in the order the domains first appear (the board's red, blue, purple, green). */
const TAG_COLOURS = [
  "var(--tt-red)",
  "var(--tt-highlight)",
  "var(--tt-doc-5)",
  "var(--tt-green)",
];

const domains = [...new Set(projects.map((p) => p.domain))];

/**
 * Files (R2.3, board: "Desktop — Files is Work"): the Projects folder. Every project is a document;
 * the sidebar filters by kind (case study or side project) and by tag (each project's domain).
 * Click selects, double-click (or Return) opens: a case study in Orchard, anything else at its
 * live site or repo. Part 1: the grid; the list view, keyboard selection, Quick Look on Space and
 * Recents arrive in part 2. Real projects only (content/projects.ts).
 */
export function FilesToolbar() {
  return (
    <div
      className="flex flex-1 items-center gap-2"
      style={{ marginLeft: FILES_SIDEBAR - 72 }}
    >
      <button
        type="button"
        className="tictac-control"
        aria-label={f.back}
        disabled
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        className="tictac-control"
        aria-label={f.forward}
        disabled
      >
        <ChevronRight className="size-4" />
      </button>
      <h2 className="ml-1 text-[15px] font-semibold">{f.title}</h2>
      <div className="ml-auto flex items-center gap-1">
        <div className="flex rounded-md bg-[var(--tt-control)] p-0.5">
          <button
            type="button"
            className="tictac-control h-6 min-w-7"
            aria-label={f.grid}
            aria-pressed="true"
          >
            <LayoutGrid className="size-3.5" />
          </button>
          <button
            type="button"
            className="tictac-control h-6 min-w-7"
            aria-label={f.list}
            aria-pressed="false"
            disabled
          >
            <List className="size-3.5" />
          </button>
        </div>
        <button
          type="button"
          className="tictac-control"
          aria-label={f.share}
          disabled
        >
          <Share className="size-4" />
        </button>
        <button
          type="button"
          className="tictac-control"
          aria-label={f.search}
          disabled
        >
          <Search className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function FilesApp() {
  const router = useRouter();
  const [place, setPlace] = useState<Place>("all");
  const [selected, setSelected] = useState<string | null>(null);

  const shown = useMemo(
    () =>
      projects.filter((p) =>
        place === "all"
          ? true
          : place === "studies"
            ? p.hasCaseStudy
            : place === "side"
              ? !p.hasCaseStudy
              : p.domain === place.slice(4),
      ),
    [place],
  );
  const studies = shown.filter((p) => p.hasCaseStudy).length;

  const open = (p: Project) => {
    if (p.hasCaseStudy) openApp(router, "orchard", p.slug);
    else {
      const url = p.links.live ?? p.links.repo;
      if (url) window.open(url, "_blank", "noopener");
    }
  };

  return (
    <div className="flex size-full">
      <nav
        aria-label={f.title}
        className="flex shrink-0 flex-col gap-4 overflow-y-auto px-2.5 pt-1 pb-4 text-[13px]"
        style={{ width: FILES_SIDEBAR }}
      >
        <SideGroup label={f.favourites}>
          <SideItem
            icon={<Folder />}
            label={f.title}
            active={place === "all"}
            onClick={() => setPlace("all")}
          />
          <SideItem
            icon={<FileText />}
            label={tictacCopy.items.caseStudies}
            active={place === "studies"}
            onClick={() => setPlace("studies")}
          />
          <SideItem
            icon={<Folder />}
            label={tictacCopy.items.sideProjects}
            active={place === "side"}
            onClick={() => setPlace("side")}
          />
          <SideItem icon={<Clock />} label={f.recents} disabled />
          <SideItem icon={<Download />} label={f.downloads} disabled />
        </SideGroup>
        <SideGroup label={f.locations}>
          <SideItem
            icon={<Laptop />}
            label={f.laptop}
            onClick={() => setPlace("all")}
          />
        </SideGroup>
        <SideGroup label={f.tags}>
          {domains.map((d, i) => (
            <SideItem
              key={d}
              icon={
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: TAG_COLOURS[i % TAG_COLOURS.length] }}
                />
              }
              label={d}
              active={place === `tag:${d}`}
              onClick={() => setPlace(`tag:${d}`)}
            />
          ))}
        </SideGroup>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col border-l border-[var(--tt-hairline)] bg-[var(--tt-window)]">
        <div
          role="listbox"
          aria-label={f.title}
          className="grid flex-1 content-start gap-x-2 gap-y-5 overflow-y-auto overscroll-contain p-5"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(132px, 1fr))",
          }}
          data-lenis-prevent
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          {shown.length === 0 ? (
            <p className="col-span-full text-[var(--tt-ink-3)]">{f.empty}</p>
          ) : null}
          {shown.map((p) => {
            const index = projects.indexOf(p);
            const isSelected = selected === p.slug;
            return (
              <button
                key={p.slug}
                type="button"
                role="option"
                aria-selected={isSelected}
                className="group flex cursor-default flex-col items-center gap-1.5 rounded-md p-1 outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]"
                onClick={() => setSelected(p.slug)}
                onDoubleClick={() => open(p)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    open(p);
                  }
                }}
                onFocus={() => setSelected(p.slug)}
              >
                <DocTile index={index} selected={isSelected} />
                <span
                  className={cn(
                    "max-w-full truncate rounded px-1.5 text-[12px] leading-[18px]",
                    isSelected
                      ? "bg-[var(--tt-highlight)] text-[var(--tt-white)]"
                      : "text-[var(--tt-ink)]",
                  )}
                >
                  {p.title}
                </span>
                <span className="-mt-1 text-[11px] text-[var(--tt-ink-3)]">
                  {p.hasCaseStudy ? f.caseStudy : f.sideProject}
                </span>
              </button>
            );
          })}
        </div>
        <p className="shrink-0 border-t border-[var(--tt-hairline)] py-1.5 text-center text-[11px] text-[var(--tt-ink-3)]">
          {f.footer(shown.length, studies)}
        </p>
      </div>
    </div>
  );
}

/** A project's document: a coloured page with a title bar and a block (the board's tiles). */
function DocTile({ index, selected }: { index: number; selected: boolean }) {
  return (
    <span
      aria-hidden
      data-selected={selected ? "true" : "false"}
      className="tictac-doc flex h-[88px] w-[116px] flex-col gap-1.5 p-3"
      style={{ "--doc": `var(--tt-doc-${(index % 6) + 1})` } as CSSProperties}
    >
      <span className="h-1.5 w-3/5 rounded-full bg-[var(--tt-white-70)]" />
      <span className="h-1 w-2/5 rounded-full bg-[var(--tt-white-40)]" />
      <span className="mt-auto h-6 rounded bg-[var(--tt-black-25)]" />
    </span>
  );
}

function SideGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-px">
      <p className="px-2 pb-1 text-[11px] font-semibold text-[var(--tt-ink-3)]">
        {label}
      </p>
      {children}
    </div>
  );
}

function SideItem({
  icon,
  label,
  active,
  disabled,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-current={active || undefined}
      className={cn(
        "flex h-7 cursor-default items-center gap-2 rounded-md px-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)] [&_svg]:size-4 [&_svg]:text-[var(--tt-highlight)]",
        active && "bg-[var(--tt-control-on)]",
        disabled && "opacity-50",
      )}
      onClick={onClick}
    >
      <span className="flex w-4 justify-center">{icon}</span>
      <span className="truncate">{label}</span>
    </button>
  );
}
