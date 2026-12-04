"use client";

import { BatteryFull, Search, SlidersHorizontal, Wifi } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CherryMark } from "@/components/media/icons/CherryMark";
import { tracks } from "@/content/music";
import { profile } from "@/content/profile";
import { tictacCopy } from "@/content/tictacos";
import { closeDevice } from "@/lib/devices";
import {
  setHandMode,
  toggleMusic,
  toggleSound,
  toggleTheme,
} from "@/lib/shortcuts";
import { useStore } from "@/lib/store";
import { MenuStrip, type MenuItem, type MenuSpec } from "./Menus";
import { TictacIcon } from "./TictacIcon";
import { minimiseFront } from "./actions";
import {
  getFiles,
  getServerFiles,
  setFilesPlace,
  setFilesView,
  subscribeFiles,
  type FilesPlace,
} from "./filesState";
import {
  bringAllToFront,
  closeAll,
  openWindow,
  closeWindow,
  focusWindow,
  toggleZoom,
  type TictacAppId,
  type Windows,
} from "./windows";

const t = tictacCopy;

/**
 * The menu bar (R2.3, board: "Desktop — Files is Work"): the cherry menu, the front app's name in
 * bold and its menus, then the status items: what's playing, battery, Wi-Fi, Spotlight, Control
 * Centre and the clock. 13 px, a blurred, saturated bar over the wallpaper. Items do what they
 * say or are disabled when there's nothing behind them yet.
 */
export function MenuBar({
  front,
  windows,
  openApp,
  onSleep,
  onRestart,
  onSpotlight,
}: {
  front: TictacAppId | null;
  windows: Windows;
  openApp: (app: TictacAppId) => void;
  onSleep: () => void;
  onRestart: () => void;
  onSpotlight: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const app = front ?? "files";
  const k = t.items;
  const files = useSyncExternalStore(subscribeFiles, getFiles, getServerFiles);
  /** Go › a place: Files shows it (opening Files if needed). */
  const goTo = (place: FilesPlace) => {
    setFilesPlace(place);
    openApp("files");
  };

  const windowItems: MenuItem[] = (Object.keys(windows) as TictacAppId[])
    .filter((id) => windows[id].state !== "closed")
    .map((id) => ({
      label: t.apps[id],
      checked: id === front,
      action: () => openApp(id),
    }));

  const menuItems: Record<string, MenuItem[]> = {
    File: [
      { label: k.newWindow, keys: "⌘N", disabled: true },
      { kind: "separator" },
      {
        label: k.closeWindow,
        keys: "⌘W",
        action: front ? () => closeWindow(front) : undefined,
      },
    ],
    Edit: [
      { label: k.undo, keys: "⌘Z", disabled: true },
      { label: k.redo, keys: "⇧⌘Z", disabled: true },
      { kind: "separator" },
      { label: k.cut, keys: "⌘X", disabled: true },
      { label: k.copy, keys: "⌘C", disabled: true },
      { label: k.paste, keys: "⌘V", disabled: true },
      { label: k.selectAll, keys: "⌘A", disabled: true },
    ],
    View: [
      {
        label: k.asIcons,
        keys: "⌘1",
        checked: front === "files" && files.view === "icons",
        action: front === "files" ? () => setFilesView("icons") : undefined,
      },
      {
        label: k.asList,
        keys: "⌘2",
        checked: front === "files" && files.view === "list",
        action: front === "files" ? () => setFilesView("list") : undefined,
      },
      { kind: "separator" },
      {
        label: k.enterFullScreen,
        keys: "⌃⌘F",
        action: front ? () => toggleZoom(front) : undefined,
      },
    ],
    Go: [
      { label: k.projects, keys: "⇧⌘P", action: () => goTo("all") },
      { label: k.caseStudies, action: () => goTo("studies") },
      { label: k.sideProjects, action: () => goTo("side") },
      {
        label: tictacCopy.files.recents,
        keys: "⇧⌘F",
        action: () => goTo("recents"),
      },
    ],
    History: [
      { label: k.back, keys: "⌘[", action: () => window.history.back() },
      { label: k.forward, keys: "⌘]", action: () => window.history.forward() },
      { kind: "separator" },
      { label: k.showHistory, keys: "⌘Y", disabled: true },
    ],
    Bookmarks: [{ label: k.bookmarks, keys: "⌥⌘B", disabled: true }],
    Shell: [
      { label: k.newShellWindow, keys: "⌘N", disabled: true },
      { label: k.clear, keys: "⌘K", disabled: true },
    ],
    Window: [
      {
        label: k.minimise,
        keys: "⌘M",
        action: front ? minimiseFront : undefined,
      },
      { label: k.zoom, action: front ? () => toggleZoom(front) : undefined },
      { kind: "separator" },
      { label: k.bringAll, action: bringAllToFront },
      ...(windowItems.length
        ? [{ kind: "separator" } as const, ...windowItems]
        : []),
    ],
    Help: [
      { label: k.help, disabled: true },
      {
        label: k.shortcuts,
        keys: "?",
        action: () => useStore.getState().ui.toggleShortcuts(),
      },
    ],
  };

  const left: MenuSpec[] = [
    {
      id: "cherry",
      ariaLabel: t.cherry.label,
      label: <CherryMark className="size-[15px]" />,
      items: [
        { label: t.cherry.about, action: () => openApp("about") },
        { kind: "separator" },
        {
          label: t.cherry.settings,
          action: () => openWindow("settings", { pane: "storage" }),
        },
        { label: t.cherry.recent, submenu: true, disabled: true },
        { kind: "separator" },
        { label: t.cherry.forceQuit, keys: "⌥⌘⎋", action: closeAll },
        { kind: "separator" },
        { label: t.cherry.sleep, action: onSleep },
        { label: t.cherry.restart, action: onRestart },
        { kind: "separator" },
        {
          label: t.cherry.putDown,
          keys: "Esc",
          action: () => closeDevice(router),
        },
      ],
    },
    {
      id: "app",
      label: t.apps[app],
      bold: true,
      items: [
        { label: t.cherry.about, action: () => openApp("about") },
        { kind: "separator" },
        {
          label: k.closeWindow,
          keys: "⌘W",
          action: front ? () => closeWindow(front) : undefined,
        },
      ],
    },
    ...t.menus[app].map((name) => ({
      id: name,
      label: name,
      items: menuItems[name] ?? [],
    })),
  ];

  return (
    <div
      className="tictac-menubar absolute inset-x-0 top-0 z-[1001] flex h-7 items-center justify-between px-2"
      onPointerDown={() => front && focusWindow(front)}
    >
      {/* The bar's glass is its own layer: a backdrop-filter on the bar itself would stop its
          menus' blur from seeing the desktop (it would become their backdrop root). */}
      <div
        aria-hidden
        className="tictac-menubar-glass tictac-material absolute inset-0 -z-10"
      />
      <MenuStrip menus={left} open={open} setOpen={setOpen} />
      <StatusItems open={open} setOpen={setOpen} onSpotlight={onSpotlight} />
    </div>
  );
}

/** The right side: now playing, battery, Wi-Fi, Spotlight, Control Centre, the clock. */
function StatusItems({
  open,
  setOpen,
  onSpotlight,
}: {
  open: string | null;
  setOpen: (id: string | null) => void;
  onSpotlight: () => void;
}) {
  const s = t.status;
  const playing = useStore((st) => st.audio.playing);
  const trackIndex = useStore((st) => st.audio.trackIndex);
  const enabled = useStore((st) => st.audio.enabled);
  const sound = useStore((st) => st.ui.soundEnabled);
  const hand = useStore((st) => st.ar.enabled);
  const theme = useStore((st) => st.theme.mode);
  const track = tracks[trackIndex];

  const controls: MenuSpec = {
    id: "control",
    ariaLabel: s.controlCentre,
    align: "right",
    label: <SlidersHorizontal className="size-[14px]" />,
    items: [
      {
        label: s.theme,
        checked: theme === "dark",
        action: () => toggleTheme(),
      },
      { label: s.sound, checked: sound, action: toggleSound },
      { label: s.hand, checked: hand, action: () => setHandMode(!hand) },
    ],
  };

  return (
    <div className="flex items-center gap-0.5">
      {enabled && track ? (
        <button
          type="button"
          className="tictac-bar-button cursor-default"
          aria-label={`${playing ? s.nowPlaying : s.nothingPlaying}: ${track.title}`}
          onClick={toggleMusic}
        >
          <TictacIcon icon="smokify" size={14} className="rounded-[3px]" />
          <span className="max-w-48 truncate">{track.title}</span>
        </button>
      ) : null}
      <span className="tictac-bar-button" role="img" aria-label={s.battery}>
        <BatteryFull className="size-[18px]" />
      </span>
      <span className="tictac-bar-button" role="img" aria-label={s.wifi}>
        <Wifi className="size-[14px]" />
      </span>
      <button
        type="button"
        className="tictac-bar-button cursor-default"
        aria-label={s.spotlight}
        onClick={onSpotlight}
      >
        <Search className="size-[13px]" />
      </button>
      <MenuStrip menus={[controls]} open={open} setOpen={setOpen} />
      <Clock />
    </div>
  );
}

/** "Mon 23 Nov 21:44" where I am, written after mount and on each minute (no re-renders). */
function Clock() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: profile.location.timeZone,
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    let timer = 0;
    const write = () => {
      if (ref.current)
        ref.current.textContent = fmt.format(new Date()).replace(",", "");
      timer = window.setTimeout(write, 60_000 - (Date.now() % 60_000) + 50);
    };
    write();
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <span
      ref={ref}
      aria-label={t.status.clock}
      className="tictac-bar-button tabular-nums"
      suppressHydrationWarning
    />
  );
}
