"use client";

import {
  ChevronLeft,
  ChevronRight,
  Hand,
  HardDrive,
  Info,
  Settings,
  SunMoon,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { CSSProperties } from "react";
import { profile } from "@/content/profile";
import { skillAreas } from "@/content/skills";
import { tictacCopy } from "@/content/tictacos";
import { setHandMode, toggleSound, toggleTheme } from "@/lib/shortcuts";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { openApp } from "./actions";
import { openWindow, type SettingsPane } from "./windows";

const s = tictacCopy.settings;

/** The sidebar's width (the Window paints its blurred strip under the traffic lights too). */
export const SETTINGS_SIDEBAR = 220;

const PANES: { id: SettingsPane; Icon: LucideIcon; tile: string }[] = [
  { id: "general", Icon: Settings, tile: "var(--tt-icon-graphite-b)" },
  { id: "about", Icon: Info, tile: "var(--tt-icon-graphite-b)" },
  { id: "storage", Icon: HardDrive, tile: "var(--tt-icon-graphite-b)" },
  { id: "appearance", Icon: SunMoon, tile: "var(--tt-icon-dark-b)" },
  { id: "hand", Icon: Hand, tile: "var(--tt-area-1)" },
  { id: "sound", Icon: Volume2, tile: "var(--tt-area-3)" },
];

/** Each area's skills, and its share of all of them (the bar, until the real time split). */
const total = skillAreas.reduce((n, a) => n + a.skills.length, 0);
const areas = skillAreas.map((a, i) => ({
  ...a,
  colour: `var(--tt-area-${(i % 5) + 1})`,
  share: total ? Math.round((a.skills.length / total) * 100) : 0,
  /** The area's level: the average of its rated skills, or null while none is rated. */
  level: (() => {
    const rated = a.skills.filter((k) => k.level !== undefined);
    if (!rated.length) return null;
    return Math.round(
      rated.reduce((n, k) => n + (k.level ?? 0), 0) / rated.length,
    );
  })(),
}));

const showPane = (pane: SettingsPane) => openWindow("settings", { pane });

export function SettingsToolbar({ pane }: { pane: SettingsPane }) {
  return (
    <div
      className="flex flex-1 items-center gap-2"
      style={{ marginLeft: SETTINGS_SIDEBAR - 72 }}
    >
      <button
        type="button"
        className="tictac-control"
        aria-label={tictacCopy.items.back}
        disabled
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        className="tictac-control"
        aria-label={tictacCopy.items.forward}
        disabled
      >
        <ChevronRight className="size-4" />
      </button>
      <h2 className="ml-1 text-[15px] font-semibold">{s.panes[pane]}</h2>
    </div>
  );
}

/**
 * System Settings (R2.3, board: "Storage = how my time splits"): the sidebar (search, my account,
 * the panes) and the pane. Storage is the Skills page as a storage bar: each area a coloured slice,
 * rows below with the skills and their level. Until the real time split exists (TODO(content) in
 * content/skills.ts) a slice is the area's share of my skills, and the label says so; the level
 * dashes stay empty until skills are rated (never a made-up rating). Appearance, Hand mode and
 * Sound are the site's real switches; About opens About This Cherry.
 */
export function SettingsApp({ pane }: { pane: SettingsPane }) {
  const router = useRouter();
  return (
    <div className="flex size-full">
      <nav
        aria-label={tictacCopy.apps.settings}
        className="flex shrink-0 flex-col gap-3 overflow-y-auto px-2.5 pt-1 pb-4 text-[13px]"
        style={{ width: SETTINGS_SIDEBAR }}
      >
        <span className="flex h-7 items-center rounded-md bg-[var(--tt-control)] px-2 text-[12px] text-[var(--tt-ink-3)]">
          {s.search}
        </span>
        <div className="flex items-center gap-2.5 px-1 py-1">
          <span aria-hidden className="tictac-avatar size-9 rounded-full" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-semibold">{profile.name}</span>
            <span className="text-[11px] text-[var(--tt-ink-3)]">
              {s.account}
            </span>
          </span>
        </div>
        <ul className="flex flex-col gap-px">
          {PANES.map(({ id, Icon, tile }) => (
            <li key={id}>
              <button
                type="button"
                aria-current={pane === id || undefined}
                className={cn(
                  "flex h-7 w-full cursor-default items-center gap-2 rounded-md px-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]",
                  pane === id && "bg-[var(--tt-control-on)]",
                )}
                onClick={() =>
                  id === "about" ? openApp(router, "about") : showPane(id)
                }
              >
                <span
                  aria-hidden
                  className="flex size-5 items-center justify-center rounded-[5px] text-[var(--tt-white)]"
                  style={{ background: tile }}
                >
                  <Icon className="size-3" />
                </span>
                {s.panes[id]}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div
        className="min-w-0 flex-1 overflow-y-auto overscroll-contain border-l border-[var(--tt-hairline)] bg-[var(--tt-window)] p-5"
        data-lenis-prevent
      >
        {pane === "storage" ? (
          <Storage />
        ) : pane === "appearance" ? (
          <Appearance />
        ) : pane === "hand" ? (
          <HandPane />
        ) : pane === "sound" ? (
          <SoundPane />
        ) : (
          <p className="text-[var(--tt-ink-3)]">{s.general}</p>
        )}
      </div>
    </div>
  );
}

/** The Storage pane on its own (the phone layout shows only this). */
export function Storage() {
  const first = profile.name.split(" ")[0] ?? profile.name;
  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-[10px] bg-[var(--tt-card)] p-4">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h3 className="text-[13px] font-semibold">{s.storageTitle(first)}</h3>
          <p className="text-[11px] text-[var(--tt-ink-3)]">{s.storageLabel}</p>
        </div>
        <div
          className="flex h-3.5 overflow-hidden rounded-[4px]"
          role="img"
          aria-label={areas.map((a) => `${a.name} ${a.share}%`).join(", ")}
        >
          {areas.map((a) => (
            <span
              key={a.name}
              className="h-full"
              style={{ width: `${a.share}%`, background: a.colour }}
            />
          ))}
        </div>
        <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--tt-ink-2)]">
          {areas.map((a) => (
            <li key={a.name} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ background: a.colour }}
              />
              {a.name}
            </li>
          ))}
        </ul>
      </section>
      <ul className="flex flex-col overflow-hidden rounded-[10px] bg-[var(--tt-card)]">
        {areas.map((a) => (
          <li
            key={a.name}
            className="flex items-center gap-3 border-b border-[var(--tt-hairline)] px-4 py-3 last:border-b-0"
          >
            <span
              aria-hidden
              className="size-8 shrink-0 rounded-[7px]"
              style={{ background: a.colour }}
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[13px] font-semibold">{a.name}</span>
              <span className="truncate text-[11px] text-[var(--tt-ink-3)]">
                {a.skills.map((k) => k.name).join(" · ")}
              </span>
            </span>
            <span
              role="img"
              aria-label={`${s.level(a.name)} ${a.level ? `${a.level} / 5` : s.unrated}`}
              className="flex gap-1"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  className="h-1 w-4 rounded-full"
                  style={
                    {
                      background:
                        a.level && n <= a.level
                          ? a.colour
                          : "var(--tt-control-on)",
                    } as CSSProperties
                  }
                />
              ))}
            </span>
            <span className="w-16 text-right text-[11px] text-[var(--tt-ink-2)] tabular-nums">
              {a.share}% · {a.skills.length}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row({
  title,
  label,
  note,
  on,
  onToggle,
}: {
  title: string;
  label: string;
  note: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[13px] font-semibold">{title}</h3>
      <div className="flex items-center justify-between gap-4 rounded-[10px] bg-[var(--tt-card)] px-4 py-3">
        <span>{label}</span>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={label}
          className={cn(
            "relative h-[22px] w-[38px] shrink-0 cursor-default rounded-full transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]",
            on ? "bg-[var(--tt-highlight)]" : "bg-[var(--tt-control-on)]",
          )}
          onClick={onToggle}
        >
          <span
            className={cn(
              "absolute top-0.5 left-0.5 size-[18px] rounded-full bg-[var(--tt-white)] shadow transition-transform duration-150",
              on && "translate-x-4",
            )}
          />
        </button>
      </div>
      <p className="px-1 text-[11px] text-[var(--tt-ink-3)]">{note}</p>
    </section>
  );
}

function Appearance() {
  const dark = useStore((st) => st.theme.mode === "dark");
  const a = s.appearance;
  return (
    <Row
      title={a.title}
      label={dark ? a.dark : a.light}
      note={a.note}
      on={dark}
      onToggle={() => toggleTheme()}
    />
  );
}

function HandPane() {
  const on = useStore((st) => st.ar.enabled);
  const h = s.hand;
  return (
    <Row
      title={h.title}
      label={h.on}
      note={h.note}
      on={on}
      onToggle={() => setHandMode(!on)}
    />
  );
}

function SoundPane() {
  const on = useStore((st) => st.ui.soundEnabled);
  const so = s.sound;
  return (
    <Row
      title={so.title}
      label={so.on}
      note={so.note}
      on={on}
      onToggle={toggleSound}
    />
  );
}
