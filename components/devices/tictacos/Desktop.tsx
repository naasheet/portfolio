"use client";

import { AnimatePresence } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { tictacCopy } from "@/content/tictacos";
import { useStore } from "@/lib/store";
import { minimiseFront, openApp } from "./actions";
import { windowForApp } from "./apps";
import { AboutApp } from "./AboutApp";
import { Dock } from "./Dock";
import { FILES_SIDEBAR, FilesApp, FilesToolbar } from "./FilesApp";
import { Boot, Login } from "./Login";
import { MenuBar } from "./MenuBar";
import { OrchardApp, OrchardToolbar } from "./OrchardApp";
import {
  clearLogin,
  getLogin,
  getServerLogin,
  requestLogin,
  subscribeLogin,
} from "./session";
import { TerminalApp } from "./TerminalApp";
import { Window, type DesktopSize } from "./Window";
import {
  closeAll,
  closeWindow,
  frontWindow,
  getWindows,
  openWindow,
  stackRanks,
  subscribeWindows,
  type TictacAppId,
} from "./windows";
import { setFilesView } from "./filesState";
import "./tictacos.css";

const ORDER: TictacAppId[] = [
  "files",
  "orchard",
  "about",
  "settings",
  "terminal",
];

/**
 * cherry tictacOS (R2.3): the laptop's desktop, mounted once in the laptop's layout inside its
 * DeviceShell, so it outlives the laptop's routes. The wallpaper, the menu bar, the windows, the
 * dock, and the login / boot / sleep screens.
 *
 * - **Route → window:** a laptop route opens (or brings forward) its window: /work Files,
 *   /work/[slug] Orchard on that case study, /skills About This Cherry, /work?app=terminal Terminal
 *   (the store's device.app). Opening a window from the dock or a menu pushes its route quietly
 *   (actions.ts), so the URL follows the window you open while the others stay open.
 * - **Login:** after the first visit's boot (and Restart), before any window opens; then the
 *   route's window opens with its spring (the board's "2400 · desktop, Files opens").
 * - **Keys:** ⌘W closes the front window, ⌘M minimises it, ⌥⌘⎋ quits everything; Esc is the
 *   shell's (put the laptop down) unless a menu or the sleep screen takes it first.
 */
export function Desktop() {
  const router = useRouter();
  const pathname = usePathname();
  const windows = useSyncExternalStore(
    subscribeWindows,
    getWindows,
    getWindows,
  );
  const login = useSyncExternalStore(subscribeLogin, getLogin, getServerLogin);
  const app = useStore((s) => (s.device.id === "laptop" ? s.device.app : null));
  const front = frontWindow(windows);
  const ranks = stackRanks(windows);
  const area = useRef<HTMLDivElement>(null);
  const [desk, setDesk] = useState<DesktopSize | null>(null);
  const [booting, setBooting] = useState(false);
  const [asleep, setAsleep] = useState(false);

  // The desktop's size, for window frames (and zoom).
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry)
        setDesk({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The route opens its window, once nobody is logging in.
  useEffect(() => {
    if (login || booting) return;
    const win = windowForApp(app);
    if (!win) return;
    if (win === "orchard")
      openWindow("orchard", { slug: pathname.split("/")[2], doc: undefined });
    else openWindow(win);
  }, [app, pathname, login, booting]);

  // ⌘W, ⌘M, ⌥⌘⎋.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.metaKey && !e.ctrlKey) return;
      const key = e.key.toLowerCase();
      const id = frontWindow();
      if (key === "w" && id) {
        e.preventDefault();
        closeWindow(id);
      } else if (key === "m" && id) {
        e.preventDefault();
        minimiseFront();
      } else if ((key === "1" || key === "2") && id === "files") {
        e.preventDefault();
        setFilesView(key === "1" ? "icons" : "list");
      } else if (key === "escape" && e.altKey) {
        e.preventDefault();
        closeAll();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Sleep: any key or click wakes it (and that key does nothing else).
  useEffect(() => {
    if (!asleep) return;
    const wake = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      setAsleep(false);
    };
    window.addEventListener("keydown", wake, true);
    return () => window.removeEventListener("keydown", wake, true);
  }, [asleep]);

  const restart = () => {
    setBooting(true);
  };

  return (
    <div className="tictac-desktop tictac-tokens fixed inset-0 overflow-hidden select-none">
      <div aria-hidden className="tictac-wallpaper" />
      {/* The login and boot screens stand alone, as on the real thing: no bar, no dock. */}
      {login || booting ? null : (
        <MenuBar
          front={front}
          windows={windows}
          openApp={(id) => openApp(router, id)}
          onSleep={() => setAsleep(true)}
          onRestart={restart}
        />
      )}

      <div ref={area} className="absolute inset-0">
        {desk ? (
          <AnimatePresence>
            {ORDER.filter((id) => windows[id].state !== "closed").map((id) => (
              <AppWindow
                key={id}
                id={id}
                desk={desk}
                area={area}
                focused={front === id}
                layer={ranks[id]}
              />
            ))}
          </AnimatePresence>
        ) : null}
      </div>

      {login || booting ? null : <Dock windows={windows} />}

      {booting ? (
        <Boot
          onDone={() => {
            setBooting(false);
            requestLogin(500);
          }}
        />
      ) : null}
      {login ? <Login delayMs={login.delayMs} onDone={clearLogin} /> : null}
      {asleep ? (
        <button
          type="button"
          aria-label={tictacCopy.sleep}
          className="tictac-sleep tictac-menu-in absolute inset-0 z-[1005] cursor-default"
          onClick={() => setAsleep(false)}
        />
      ) : null}
    </div>
  );
}

/** One open (or minimised) app window with its body. */
function AppWindow({
  id,
  desk,
  area,
  focused,
  layer,
}: {
  id: TictacAppId;
  desk: DesktopSize;
  area: React.RefObject<HTMLDivElement | null>;
  focused: boolean;
  layer: number;
}) {
  const win = useSyncExternalStore(
    subscribeWindows,
    () => getWindows()[id],
    () => getWindows()[id],
  );
  const title = tictacCopy.apps[id];
  switch (id) {
    case "files":
      return (
        <Window
          id={id}
          layer={layer}
          win={win}
          focused={focused}
          desk={desk}
          bounds={area}
          title={title}
          titlebar={<FilesToolbar />}
          sidebar={FILES_SIDEBAR}
        >
          <FilesApp />
        </Window>
      );
    case "orchard":
      return (
        <Window
          id={id}
          layer={layer}
          win={win}
          focused={focused}
          desk={desk}
          bounds={area}
          title={title}
          titlebar={<OrchardToolbar slug={win.slug} doc={win.doc} />}
        >
          <OrchardApp slug={win.slug} doc={win.doc} />
        </Window>
      );
    case "about":
      return (
        <Window
          id={id}
          layer={layer}
          win={win}
          focused={focused}
          desk={desk}
          bounds={area}
          title=""
        >
          <AboutApp />
        </Window>
      );
    case "terminal":
      return (
        <Window
          id={id}
          layer={layer}
          win={win}
          focused={focused}
          desk={desk}
          bounds={area}
          title={tictacCopy.terminal.title(110, 28)}
          className="bg-island-bg"
        >
          <TerminalApp />
        </Window>
      );
    case "settings":
      return null;
  }
}
