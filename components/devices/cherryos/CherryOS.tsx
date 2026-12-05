"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { Kbd } from "@/components/ui/Kbd";
import { DeviceIsland } from "@/components/nav/island/DeviceIsland";
import { cherryCopy } from "@/content/cherryos";
import { closeDevice } from "@/lib/devices";
import { cameFromHome, peekDeskOpen } from "@/lib/motion/pageTransition";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { phoneHandScale } from "../moves";
import { frameIn, launch, screenForApp, toHome } from "./apps";
import { AppLayer } from "./AppLayer";
import { sfRounded } from "./fonts";
import { HomeIndicator } from "./HomeIndicator";
import { HomeScreen } from "./HomeScreen";
import { LockScreen } from "./LockScreen";
import { SearchSheet } from "./SearchSheet";
import {
  getPhone,
  getServerPhone,
  goHome,
  openScreen,
  resetPhone,
  showNotification,
  subscribePhone,
  unlockPhone,
} from "./phoneState";
import { StatusBar } from "./StatusBar";
import { Wallpaper } from "./Wallpaper";
import "./cherryos.css";

/** The message slides in at 900 ms after the pick-up starts (board: "900 · notification"). */
const NOTIFY_MS = 900;

const t = cherryCopy.hints;

/** Beside the phone in hand, from 1024 px (board "In hand · 700 ms+": hints either side). */
function SideHints() {
  return (
    <>
      <div className="cherry-hint cherry-hint--left">
        <p className="text-caption-2 font-mono tracking-wide text-text-secondary uppercase">
          {t.eyebrow}
        </p>
        <p className="mt-2 text-title-2 font-semibold text-text-primary">
          {t.title.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <p className="mt-2 text-footnote text-text-secondary">{t.body}</p>
      </div>
      <ul aria-hidden className="cherry-hint cherry-hint--right">
        {t.keys.map((k) => (
          <li
            key={k.key}
            className="flex items-center gap-3 text-footnote text-text-secondary"
          >
            <Kbd className="min-w-8 justify-center">{k.key}</Kbd>
            {k.label}
          </li>
        ))}
      </ul>
    </>
  );
}

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/**
 * cherryOS (R2.4): the phone's interface, mounted once in the phone's layout inside its
 * DeviceShell, so it outlives /about ↔ /contact. One tree, split by CSS (cherryos.css):
 *
 * - **In hand** (768 px and up): the phone's 402 × 874 screen in its frame, at the stage phone's
 *   scale (the pick-up hands over to it at 700 ms), over the blurred desk; Esc or a click outside
 *   puts it down; the hints either side from 1024 px.
 * - **On a real phone** (under 768 px): full screen, our status bar and home bar hidden (the
 *   phone's own stay), Home's Search pill becomes Back to the desk.
 *
 * Picked up from the desk it shows the lock screen (the message slides in at 900 ms), then Home or
 * the route's app; landed on directly (a link, a reload) it opens straight on the route's app.
 * Screens with a route follow the URL both ways (apps.ts). Keys: 2 About me, 6 Messages, ↑ unlock
 * or home; Esc is the shell's.
 */
export function CherryOS() {
  const router = useRouter();
  // The new route's path (window.location can still hold the old one in a layout effect).
  const path = usePathname();
  const pathAtMount = useRef(path);
  const phone = useSyncExternalStore(subscribePhone, getPhone, getServerPhone);
  const app = useStore((s) => (s.device.id === "phone" ? s.device.app : null));
  const root = useRef<HTMLDivElement>(null);

  // Picked up (or shown again after a visit elsewhere): locked from the desk, else straight in.
  useLayoutEffect(() => {
    const fresh = useStore.getState().device;
    const screen =
      screenForApp(fresh.id === "phone" ? fresh.app : null) ?? null;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Picked up from the desk. Under reduced motion navigate() doesn't flag a desk open (no move
    // plays), so ask whether the desk pushed this very page: the lock screen still shows.
    const desk =
      peekDeskOpen() || (reduced && cameFromHome(pathAtMount.current));
    resetPhone(desk, screen);
    if (!desk) return;
    if (reduced) {
      showNotification();
      return;
    }
    const timer = window.setTimeout(showNotification, NOTIFY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // The phone in hand at the stage's scale.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const fit = () =>
      el.style.setProperty("--cherry-hand", String(phoneHandScale()));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // The URL → the screen (Back / Forward inside the phone, a link to /contact).
  useEffect(() => {
    const fresh = useStore.getState().device;
    const screen = screenForApp(fresh.id === "phone" ? fresh.app : null);
    if (screen === undefined || screen === getPhone().app) return;
    if (screen === null) goHome();
    else {
      const el =
        root.current?.querySelector(".cherry-live .cherry-screen") ?? null;
      const icon =
        el?.querySelector(`[data-cherry-icon="${screen}"] .cherry-tile`) ??
        null;
      openScreen(screen, frameIn(el as HTMLElement | null, icon));
    }
  }, [app]);

  // 2 About me, 6 Messages, ↑ unlock / home.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.repeat)
        return;
      if (typing(e.target) || document.querySelector("[data-overlay]")) return;
      if (e.key === "2" || e.key === "6") {
        e.preventDefault();
        unlockPhone();
        launch(router, e.key === "2" ? "contacts" : "messages");
      } else if (e.key === "ArrowUp") {
        const inScroller =
          e.target instanceof Element &&
          e.target.closest("[data-cherry-scroll]");
        if (getPhone().lock !== "on" && inScroller) return;
        e.preventDefault();
        toHome(router);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <div
      ref={root}
      className={cn("cherry-tokens cherry-root", sfRounded.variable)}
    >
      {/* A click outside puts the phone down (Esc does too; this is the pointer's way). */}
      <div
        aria-hidden
        className="cherry-backdrop"
        onClick={() => closeDevice(router)}
      />
      <SideHints />
      <div className="cherry-phone cherry-live">
        <div className="cherry-screen">
          <Wallpaper home={phone.lock !== "on"} />
          <HomeScreen />
          <AppLayer />
          {phone.search && phone.lock === "off" ? <SearchSheet /> : null}
          <LockScreen />
          <StatusBar />
          {/* R2.8 part 3: the phone's own Dynamic Island holds the site's activities. */}
          <div className="cherry-island-slot">
            <DeviceIsland device="phone" place="inside" />
          </div>
          <HomeIndicator />
        </div>
      </div>
    </div>
  );
}
