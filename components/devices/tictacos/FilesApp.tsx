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
import {
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { projects, type Project } from "@/content/projects";
import { tictacCopy } from "@/content/tictacos";
import { cn } from "@/lib/utils";
import { openApp } from "./actions";
import {
  addRecent,
  getFiles,
  getServerFiles,
  setFilesPlace,
  setFilesView,
  subscribeFiles,
  type FilesPlace,
} from "./filesState";
import { QuickLook, quickLookSpot } from "./QuickLook";

const f = tictacCopy.files;

/** The sidebar's width: the Window paints its blurred strip under the traffic lights too. */
export const FILES_SIDEBAR = 200;

/** Tag dot colours, in the order the domains first appear (the board's red, blue, purple, green). */
const TAG_COLOURS = [
  "var(--tt-red)",
  "var(--tt-highlight)",
  "var(--tt-doc-5)",
  "var(--tt-green)",
];

const domains = [...new Set(projects.map((p) => p.domain))];

const useFiles = () =>
  useSyncExternalStore(subscribeFiles, getFiles, getServerFiles);

/** What the folder shows for a place. */
function projectsIn(place: FilesPlace, recents: readonly string[]): Project[] {
  if (place === "recents")
    return recents
      .map((s) => projects.find((p) => p.slug === s))
      .filter((p): p is Project => p !== undefined);
  return projects.filter((p) =>
    place === "all"
      ? true
      : place === "studies"
        ? p.hasCaseStudy
        : place === "side"
          ? !p.hasCaseStudy
          : p.domain === place.slice(4),
  );
}

const placeTitle = (place: FilesPlace) =>
  place === "all"
    ? f.title
    : place === "studies"
      ? tictacCopy.items.caseStudies
      : place === "side"
        ? tictacCopy.items.sideProjects
        : place === "recents"
          ? f.recents
          : place.slice(4);

/** The toolbar in Files' title bar: back / forward, the place, icons / list, share, search. */
export function FilesToolbar() {
  const { view, place } = useFiles();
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
      <h2 className="ml-1 text-[15px] font-semibold">{placeTitle(place)}</h2>
      <div className="ml-auto flex items-center gap-1">
        <div className="flex rounded-md bg-[var(--tt-control)] p-0.5">
          <button
            type="button"
            className="tictac-control h-6 min-w-7"
            aria-label={f.grid}
            aria-pressed={view === "icons"}
            onClick={() => setFilesView("icons")}
          >
            <LayoutGrid className="size-3.5" />
          </button>
          <button
            type="button"
            className="tictac-control h-6 min-w-7"
            aria-label={f.list}
            aria-pressed={view === "list"}
            onClick={() => setFilesView("list")}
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

/**
 * Files (R2.3, board: "Desktop — Files is Work"): the Projects folder. Every project is a document.
 * The sidebar filters by kind, by tag (each project's domain) and Recents (projects opened from
 * here). Icons or list (the toolbar, View ⌘1 / ⌘2). Keyboard like the real thing: arrows move the
 * selection (by row and column in icons), Return opens, Space toggles Quick Look. Opening a case
 * study shows it in Orchard; anything else goes to its live site or repo. Real projects only.
 */
export function FilesApp() {
  const router = useRouter();
  const { view, place, recents } = useFiles();
  const [selected, setSelected] = useState<string | null>(null);
  /** Quick Look's top-left corner while it's open (measured when Space opens it). */
  const [look, setLook] = useState<{ x: number; y: number } | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  const shown = useMemo(() => projectsIn(place, recents), [place, recents]);
  const studies = shown.filter((p) => p.hasCaseStudy).length;
  const current = shown.find((p) => p.slug === selected) ?? null;

  const open = (p: Project) => {
    setLook(null);
    addRecent(p.slug);
    if (p.hasCaseStudy) openApp(router, "orchard", p.slug);
    else {
      const url = p.links.live ?? p.links.repo;
      if (url) window.open(url, "_blank", "noopener");
    }
  };

  const select = (slug: string) => {
    setSelected(slug);
    grid.current?.querySelector<HTMLElement>(`[data-slug="${slug}"]`)?.focus();
  };

  /** How many documents sit in a row of the icon grid. */
  const columns = () => {
    const el = grid.current;
    if (!el || view === "list") return 1;
    return getComputedStyle(el).gridTemplateColumns.split(" ").length || 1;
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = shown.findIndex((p) => p.slug === selected);
    const step: Record<string, number> = {
      ArrowRight: view === "icons" ? 1 : 0,
      ArrowLeft: view === "icons" ? -1 : 0,
      ArrowDown: columns(),
      ArrowUp: -columns(),
    };
    if (e.key in step) {
      e.preventDefault();
      const to =
        i < 0
          ? 0
          : Math.min(shown.length - 1, Math.max(0, i + (step[e.key] ?? 0)));
      const next = shown[to];
      if (next) select(next.slug);
    } else if (e.key === "Enter" && current) {
      e.preventDefault();
      open(current);
    } else if (e.key === " " && current) {
      e.preventDefault();
      setLook(look ? null : quickLookSpot(grid.current));
    }
  };

  const item = (p: Project, children: ReactNode, className: string) => {
    const isSelected = selected === p.slug;
    return (
      <button
        key={p.slug}
        type="button"
        role="option"
        data-slug={p.slug}
        aria-selected={isSelected}
        tabIndex={isSelected || (!current && p === shown[0]) ? 0 : -1}
        className={cn("cursor-default outline-none", className)}
        onClick={() => setSelected(p.slug)}
        onDoubleClick={() => open(p)}
        onFocus={() => setSelected(p.slug)}
      >
        {children}
      </button>
    );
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
            onClick={() => setFilesPlace("all")}
          />
          <SideItem
            icon={<FileText />}
            label={tictacCopy.items.caseStudies}
            active={place === "studies"}
            onClick={() => setFilesPlace("studies")}
          />
          <SideItem
            icon={<Folder />}
            label={tictacCopy.items.sideProjects}
            active={place === "side"}
            onClick={() => setFilesPlace("side")}
          />
          <SideItem
            icon={<Clock />}
            label={f.recents}
            active={place === "recents"}
            onClick={() => setFilesPlace("recents")}
          />
          <SideItem icon={<Download />} label={f.downloads} disabled />
        </SideGroup>
        <SideGroup label={f.locations}>
          <SideItem
            icon={<Laptop />}
            label={f.laptop}
            onClick={() => setFilesPlace("all")}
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
              onClick={() => setFilesPlace(`tag:${d}`)}
            />
          ))}
        </SideGroup>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col border-l border-[var(--tt-hairline)] bg-[var(--tt-window)]">
        {view === "list" ? (
          <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_120px_64px_100px] gap-3 border-b border-[var(--tt-hairline)] px-4 py-1 text-[11px] font-semibold text-[var(--tt-ink-2)]">
            <span>{f.name}</span>
            <span>{f.kind}</span>
            <span>{f.year}</span>
            <span>{f.tag}</span>
          </div>
        ) : null}
        <div
          ref={grid}
          role="listbox"
          aria-label={placeTitle(place)}
          className={cn(
            "flex-1 overflow-y-auto overscroll-contain",
            view === "icons"
              ? "grid content-start gap-x-2 gap-y-5 p-5"
              : "flex flex-col py-1",
          )}
          style={
            view === "icons"
              ? { gridTemplateColumns: "repeat(auto-fill, minmax(132px, 1fr))" }
              : undefined
          }
          data-lenis-prevent
          onKeyDown={onKey}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          {shown.length === 0 ? (
            <p className="col-span-full px-4 text-[var(--tt-ink-3)]">
              {f.empty}
            </p>
          ) : null}
          {shown.map((p, row) => {
            const index = projects.indexOf(p);
            const isSelected = selected === p.slug;
            const kind = p.hasCaseStudy ? f.caseStudy : f.sideProject;
            if (view === "icons")
              return item(
                p,
                <>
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
                    {kind}
                  </span>
                </>,
                "group flex flex-col items-center gap-1.5 rounded-md p-1 focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]",
              );
            return item(
              p,
              <>
                <span className="flex min-w-0 items-center gap-2">
                  <DocTile index={index} selected={false} small />
                  <span className="truncate">{p.title}</span>
                </span>
                <span className={cn(!isSelected && "text-[var(--tt-ink-2)]")}>
                  {kind}
                </span>
                <span
                  className={cn(
                    "tabular-nums",
                    !isSelected && "text-[var(--tt-ink-2)]",
                  )}
                >
                  {p.year}
                </span>
                <span className={cn(!isSelected && "text-[var(--tt-ink-2)]")}>
                  {p.domain}
                </span>
              </>,
              cn(
                "mx-2 grid h-7 shrink-0 grid-cols-[minmax(0,1fr)_120px_64px_100px] items-center gap-3 rounded-md px-2 text-left text-[13px]",
                isSelected
                  ? "bg-[var(--tt-highlight)] text-[var(--tt-white)]"
                  : row % 2 === 1 && "bg-[var(--tt-selection)]",
              ),
            );
          })}
        </div>
        <p className="shrink-0 border-t border-[var(--tt-hairline)] py-1.5 text-center text-[11px] text-[var(--tt-ink-3)]">
          {f.footer(shown.length, studies)}
        </p>
      </div>

      {look && current ? (
        <QuickLook
          project={current}
          index={projects.indexOf(current)}
          spot={look}
          onClose={() => setLook(null)}
          onOpen={() => open(current)}
        />
      ) : null}
    </div>
  );
}

/** A project's document: a coloured page with a title bar and a block (the board's tiles). */
export function DocTile({
  index,
  selected,
  small = false,
  className,
}: {
  index: number;
  selected: boolean;
  small?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      data-selected={selected ? "true" : "false"}
      className={cn(
        "tictac-doc flex shrink-0 flex-col",
        small
          ? "h-4 w-5 gap-0.5 rounded-[3px] p-1"
          : "h-[88px] w-[116px] gap-1.5 p-3",
        className,
      )}
      style={{ "--doc": `var(--tt-doc-${(index % 6) + 1})` } as CSSProperties}
    >
      <span
        className={cn(
          "w-3/5 rounded-full bg-[var(--tt-white-70)]",
          small ? "h-px" : "h-1.5",
        )}
      />
      {small ? null : (
        <span className="h-1 w-2/5 rounded-full bg-[var(--tt-white-40)]" />
      )}
      <span
        className={cn(
          "mt-auto rounded bg-[var(--tt-black-25)]",
          small ? "h-1" : "h-6",
        )}
      />
    </span>
  );
}

function SideGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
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
  icon: ReactNode;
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
