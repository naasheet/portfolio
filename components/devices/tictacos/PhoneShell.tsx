"use client";

import { AnimatePresence, m } from "framer-motion";
import { BatteryFull, Lock, Minus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CherryMark } from "@/components/media/icons/CherryMark";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { tictacCopy } from "@/content/tictacos";
import { closeDevice } from "@/lib/devices";
import { navigate } from "@/lib/motion/pageTransition";
import { cn } from "@/lib/utils";
import { AboutApp } from "./AboutApp";
import { openApp } from "./actions";
import { APPS, type TictacIconId } from "./apps";
import { DocTile } from "./FilesApp";
import { FilesPhone } from "./FilesPhone";
import { OrchardApp } from "./OrchardApp";
import { Storage } from "./SettingsApp";
import { TerminalApp } from "./TerminalApp";
import { TictacIcon } from "./TictacIcon";
import {
  closeWindow,
  minimiseWindow,
  type TictacAppId,
  type Windows,
} from "./windows";

const ph = tictacCopy.phone;

/** The phone dock's five apps (board: "Files on a phone"). */
const DOCK: {
  id: string;
  icon: TictacIconId;
  label: string;
  app?: TictacAppId;
  route?: string;
}[] = [
  { id: "files", icon: "files", label: tictacCopy.apps.files, app: "files" },
  {
    id: "orchard",
    icon: "orchard",
    label: tictacCopy.apps.orchard,
    app: "orchard",
  },
  {
    id: "terminal",
    icon: "terminal",
    label: tictacCopy.apps.terminal,
    app: "terminal",
  },
  { id: "about", icon: "skills", label: tictacCopy.apps.about, app: "about" },
  {
    id: "smokify",
    icon: "smokify",
    label: tictacCopy.dock.smokify,
    route: "/music",
  },
];

/** What each window is called on the phone (Files shows its folder, Settings its pane). */
const TITLE: Record<TictacAppId, string> = {
  files: tictacCopy.files.title,
  orchard: tictacCopy.apps.orchard,
  about: tictacCopy.apps.about,
  settings: tictacCopy.settings.panes.storage,
  terminal: tictacCopy.apps.terminal,
};

/** How far up a drag must go to count as a swipe (px). */
const SWIPE = 56;

/**
 * tictacOS on a phone (R2.3, board: "Phone 390"): no desktop. A status row (the cherry, which puts
 * the laptop down; the app's name; battery and time), one window at a time, full width, and the
 * dock at the bottom with five apps. Swiping up from the dock (or tapping the grabber above it)
 * shows the open windows as a stack: swipe a window up to close it, tap one to go back to it.
 * `live` is false on wider screens, where nothing here mounts an app (the desktop has them).
 */
export function PhoneShell({
  windows,
  front,
  live,
}: {
  windows: Windows;
  front: TictacAppId | null;
  live: boolean;
}) {
  const router = useRouter();
  const [stack, setStack] = useState(false);
  const open = (Object.keys(windows) as TictacAppId[]).filter(
    (id) => windows[id].state !== "closed",
  );
  const win = front ? windows[front] : null;

  return (
    <div className="absolute inset-0 flex flex-col">
      <StatusRow title={front ? tictacCopy.apps[front] : tictacCopy.desktop} />

      <div className="relative min-h-0 flex-1 px-2 pb-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {live && front && win ? (
            <m.section
              key={front}
              aria-label={tictacCopy.apps[front]}
              data-window={front}
              data-focused="true"
              className="tictac-window flex size-full flex-col !rounded-[14px]"
              initial={{ opacity: 0, y: 32, scale: 0.96 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { type: "spring", stiffness: 420, damping: 32 },
              }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
            >
              <header className="flex h-[52px] shrink-0 items-center gap-3 px-4">
                <div className="tictac-lights flex items-center gap-2">
                  <button
                    type="button"
                    data-light="close"
                    aria-label={tictacCopy.window.close}
                    className="tictac-light cursor-pointer"
                    onClick={() => closeWindow(front)}
                  >
                    <X />
                  </button>
                  <button
                    type="button"
                    data-light="min"
                    aria-label={tictacCopy.window.minimise}
                    className="tictac-light cursor-pointer"
                    onClick={() => minimiseWindow(front)}
                  >
                    <Minus />
                  </button>
                  <span
                    data-light="zoom"
                    aria-hidden
                    className="tictac-light"
                  />
                </div>
                {front === "orchard" ? (
                  <p className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-md bg-[var(--tt-control)] px-2.5 text-[12px] text-[var(--tt-ink-2)]">
                    <Lock aria-hidden className="size-3 shrink-0" />
                    <span className="truncate">
                      {win.doc === "resume"
                        ? profile.resume
                        : `/work/${win.slug ?? ""}`}
                    </span>
                  </p>
                ) : (
                  <h2 className="truncate text-[17px] font-semibold">
                    {TITLE[front]}
                  </h2>
                )}
              </header>
              <div className="relative min-h-0 flex-1">
                <PhoneBody id={front} win={win} />
              </div>
            </m.section>
          ) : null}
        </AnimatePresence>
        {live && !front ? (
          <p className="absolute inset-x-6 top-1/3 text-center text-[15px] text-[var(--tt-ink-2)]">
            {ph.empty}
          </p>
        ) : null}
      </div>

      <PhoneDock
        windows={windows}
        onStack={() => open.length && setStack(true)}
        onPick={(item) => {
          if (item.app) openApp(router, item.app);
          else if (item.route) navigate(router, item.route);
        }}
      />

      <AnimatePresence>
        {stack ? (
          <WindowStack
            ids={open}
            onPick={(id) => {
              setStack(false);
              openApp(router, id);
            }}
            onClose={() => setStack(false)}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function StatusRow({ title }: { title: string }) {
  const router = useRouter();
  const time = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: profile.location.timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    let timer = 0;
    const write = () => {
      if (time.current) time.current.textContent = fmt.format(new Date());
      timer = window.setTimeout(write, 60_000 - (Date.now() % 60_000) + 50);
    };
    write();
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="flex h-11 shrink-0 items-center gap-2 px-4 pt-[env(safe-area-inset-top)] text-[var(--tt-bar-ink)]">
      <button
        type="button"
        aria-label={ph.backToDesk}
        className="tictac-bar-button -ml-2 h-8 px-2"
        onClick={() => closeDevice(router)}
      >
        <CherryMark className="size-4" />
      </button>
      <span className="truncate text-[15px] font-semibold">{title}</span>
      <span className="ml-auto flex items-center gap-2 text-[15px] font-semibold tabular-nums">
        <BatteryFull
          aria-label={tictacCopy.status.battery}
          className="size-5"
        />
        <span
          ref={time}
          aria-label={tictacCopy.status.clock}
          suppressHydrationWarning
        />
      </span>
    </div>
  );
}

/** The front window's app, laid out for a phone (Files as a list, Settings as Storage only). */
function PhoneBody({
  id,
  win,
}: {
  id: TictacAppId;
  win: Windows[TictacAppId];
}) {
  switch (id) {
    case "files":
      return <FilesPhone />;
    case "orchard":
      return <OrchardApp slug={win.slug} doc={win.doc} />;
    case "about":
      return (
        <div className="size-full overflow-y-auto pt-2">
          <AboutApp />
        </div>
      );
    case "settings":
      return (
        <div
          className="size-full overflow-y-auto overscroll-contain border-t border-[var(--tt-hairline)] p-4"
          data-lenis-prevent
        >
          <Storage />
        </div>
      );
    case "terminal":
      return <TerminalApp />;
  }
}

/**
 * The phone's dock: five apps, running dots, and the grabber above it. Swiping up from it opens
 * the window stack (pointer events, touch or mouse; no React state while moving).
 */
function PhoneDock({
  windows,
  onStack,
  onPick,
}: {
  windows: Windows;
  onStack: () => void;
  onPick: (item: (typeof DOCK)[number]) => void;
}) {
  const start = useRef<number | null>(null);
  return (
    <nav
      aria-label={tictacCopy.dock.label}
      className="flex shrink-0 touch-none flex-col items-center gap-2 pb-[max(10px,env(safe-area-inset-bottom))]"
      onPointerDown={(e) => {
        start.current = e.clientY;
      }}
      onPointerMove={(e) => {
        if (start.current !== null && start.current - e.clientY > SWIPE) {
          start.current = null;
          onStack();
        }
      }}
      onPointerUp={() => {
        start.current = null;
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
    >
      <button
        type="button"
        aria-label={tictacCopy.phone.showWindows}
        className="flex h-5 w-28 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]"
        onClick={onStack}
      >
        <span
          aria-hidden
          className="h-1 w-16 rounded-full bg-[var(--tt-ink-3)]"
        />
      </button>
      <div className="relative flex gap-3 px-3 pt-2.5 pb-2">
        <div
          aria-hidden
          className="tictac-dock absolute inset-0 !rounded-[22px]"
        />
        {DOCK.map((item) => (
          <div key={item.id} className="relative flex flex-col items-center">
            <button
              type="button"
              aria-label={item.label}
              className="rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)] active:scale-95"
              onClick={() => onPick(item)}
            >
              <TictacIcon icon={item.icon} size={48} />
            </button>
            <span
              aria-hidden
              className="mt-1 size-1 rounded-full bg-[var(--tt-ink)]"
              style={{
                opacity:
                  item.app && windows[item.app].state !== "closed" ? 0.75 : 0,
              }}
            />
          </div>
        ))}
      </div>
    </nav>
  );
}

/**
 * The window stack (board: "Window stack · Swipe up from the dock"): the open windows as cards
 * stepping down the screen, the front one last. Swipe a card up to close that window, tap it to
 * go back to it, tap the space around (or Esc) to go back to the window you were in.
 */
function WindowStack({
  ids,
  onPick,
  onClose,
}: {
  ids: TictacAppId[];
  onPick: (id: TictacAppId) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  return (
    <m.div
      role="dialog"
      aria-label={ph.stack}
      className="absolute inset-0 z-[1002] flex flex-col bg-[var(--tt-black-25)] backdrop-blur-[20px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <div className="relative mx-auto mt-[12vh] w-[82%] flex-1">
        <AnimatePresence>
          {ids.map((id, i) => (
            <m.div
              key={id}
              className="tictac-window absolute inset-x-0 h-[320px] !rounded-[14px]"
              style={{ top: i * 140, zIndex: i, left: i * 8, right: -i * 8 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.9, bottom: 0.08 }}
              onDragEnd={(_, info) => {
                if (info.offset.y < -SWIPE * 1.5) closeWindow(id);
              }}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -260, transition: { duration: 0.25 } }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label={tictacCopy.apps[id]}
                className="flex size-full flex-col text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]"
                onClick={() => onPick(id)}
              >
                <span className="flex h-11 shrink-0 items-center gap-2 border-b border-[var(--tt-hairline)] px-3">
                  <TictacIcon icon={APPS[id].icon} size={22} />
                  <span className="text-[13px] font-semibold">
                    {tictacCopy.apps[id]}
                  </span>
                </span>
                <StackPreview id={id} />
              </button>
            </m.div>
          ))}
        </AnimatePresence>
      </div>
      <p className="px-8 pb-[max(24px,env(safe-area-inset-bottom))] text-center text-[13px] text-[var(--tt-ink-2)]">
        {ph.stackHint}
      </p>
    </m.div>
  );
}

/** A still of each window in the stack (light: no app is mounted twice). */
function StackPreview({ id }: { id: TictacAppId }) {
  let body: ReactNode;
  switch (id) {
    case "files":
    case "orchard":
      body = (
        <ul className="flex flex-col">
          {projects.slice(0, 4).map((p, i) => (
            <li
              key={p.slug}
              className="flex items-center gap-2.5 border-b border-[var(--tt-hairline)] py-2 text-[13px]"
            >
              <DocTile
                index={i}
                selected={false}
                className="!h-7 !w-9 !gap-0.5 !p-1"
              />
              {p.title}
            </li>
          ))}
        </ul>
      );
      break;
    case "about":
    case "settings":
      body = (
        <div className="flex flex-col items-center gap-2 pt-6">
          <CherryMark className="size-10 text-[var(--tt-ink)]" />
          <span className="text-[15px] font-semibold">{profile.name}</span>
        </div>
      );
      break;
    case "terminal":
      body = (
        <p className="bg-island-bg p-3 font-mono text-[11px] text-island-text">
          <span className="text-island-accent">nasheet@tictac</span> ~ % whoami
          <br />
          {profile.name}…
        </p>
      );
      break;
  }
  return (
    <span className={cn("block min-h-0 flex-1 overflow-hidden px-3")}>
      {body}
    </span>
  );
}
