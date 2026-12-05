"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore, type MouseEvent } from "react";
import { CherryMark } from "@/components/media/icons/CherryMark";
import { cherryCopy } from "@/content/cherryos";
import { profile } from "@/content/profile";
import { closeDevice } from "@/lib/devices";
import { gsap } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";
import { DOCK_APPS, frameIn, HOME_APPS, launch, type CherryAppId } from "./apps";
import { CherryIcon } from "./CherryIcon";
import { getPhone, getServerPhone, openSearch, subscribePhone } from "./phoneState";

const t = cherryCopy.home;

/** A pull this far down (CSS px) on Home opens Search. */
const PULL = 60;

/** Launch from an icon: the app grows out of the tile's frame. */
function useLaunch() {
  const router = useRouter();
  return (app: CherryAppId) => (e: MouseEvent<HTMLElement>) => {
    const screen = e.currentTarget.closest<HTMLElement>(".cherry-screen");
    const tile = e.currentTarget.querySelector(".cherry-tile") ?? e.currentTarget;
    launch(router, app, frameIn(screen, tile));
  };
}

/** My card as a widget (board: "Your card as a widget"); opens Contacts. */
function MeWidget({ onOpen }: { onOpen: (e: MouseEvent<HTMLElement>) => void }) {
  return (
    <button
      type="button"
      data-fly
      data-cherry-icon="contacts"
      aria-label={t.openCard}
      className="cherry-glass cherry-me cherry-press"
      onClick={onOpen}
    >
      <span className="flex items-center gap-3">
        <span className="cherry-avatar size-14" />
        <span className="min-w-0 text-left">
          <span className="block truncate text-[19px] leading-tight font-semibold">
            {profile.name}
          </span>
          <span className="block truncate text-[14px] opacity-80">{profile.title}</span>
        </span>
      </span>
      <span className="mt-auto flex items-center justify-between gap-2 text-[14px]">
        <span className="flex min-w-0 items-center gap-2 truncate">
          {profile.availability.open ? <span className="cherry-dot" /> : null}
          {profile.availability.label} · {profile.location.city}
        </span>
        <span className="opacity-70">{t.contacts}</span>
      </span>
    </button>
  );
}

/**
 * Home (R2.4, board "Home"): my card as a widget, the 12 apps, the Search pill (Back to the desk on
 * a real phone, board "On a real phone") and the glass dock. Hidden while the lock screen is up;
 * as it slides away the icons fly in from the edges (380 ms, a springy ease).
 */
export function HomeScreen() {
  const router = useRouter();
  const phone = useSyncExternalStore(subscribePhone, getPhone, getServerPhone);
  const root = useRef<HTMLDivElement>(null);
  const open = useLaunch();
  const pull = useRef<number | null>(null);

  useEffect(() => {
    const el = root.current;
    if (phone.lock !== "leaving" || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const scale = box.width / (el.offsetWidth || box.width) || 1;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-fly]"));
    const tl = gsap.timeline();
    for (const item of items) {
      const r = item.getBoundingClientRect();
      // Out along the line from the centre: the edges come in from the edges.
      const dx = ((r.left + r.width / 2 - cx) / scale) * 0.5;
      const dy = ((r.top + r.height / 2 - cy) / scale) * 0.5;
      tl.fromTo(
        item,
        { x: dx, y: dy, scale: 1.3, opacity: 0 },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.38,
          ease: "back.out(1.2)",
          clearProps: "transform,opacity",
        },
        0,
      );
    }
    return () => {
      tl.kill();
      gsap.set(items, { clearProps: "transform,opacity" });
    };
  }, [phone.lock]);

  return (
    <div
      ref={root}
      className={cn("cherry-home", phone.lock === "on" && "invisible")}
      aria-hidden={phone.lock === "on" || phone.app !== null}
      inert={phone.lock === "on" || phone.app !== null}
      // Pull down anywhere on Home (not on an app) for Search.
      onPointerDown={(e) => {
        if (e.button !== 0 || (e.target as Element).closest("button, a")) return;
        pull.current = e.clientY;
      }}
      onPointerUp={(e) => {
        const y0 = pull.current;
        pull.current = null;
        if (y0 !== null && e.clientY - y0 > PULL) openSearch();
      }}
      onPointerCancel={() => (pull.current = null)}
    >
      <MeWidget onOpen={open("contacts")} />

      <ul className="cherry-grid">
        {HOME_APPS.map((app) => (
          <li key={app} data-fly>
            <button
              type="button"
              data-cherry-icon={app}
              className="cherry-app cherry-press"
              onClick={open(app)}
            >
              <CherryIcon app={app} />
              <span className="cherry-app-label">{cherryCopy.apps[app]}</span>
            </button>
          </li>
        ))}
      </ul>

      {/* In hand: Search. On a real phone the pill is the way back to the desk, and Search is a
          pull down on Home (as on a phone). */}
      <button
        type="button"
        data-fly
        className="cherry-glass cherry-pill cherry-only-hand cherry-press"
        onClick={openSearch}
      >
        <Search className="size-3.5" strokeWidth={2.5} />
        {t.search}
      </button>
      <button
        type="button"
        data-fly
        className="cherry-glass cherry-pill cherry-pill--back cherry-only-full cherry-press"
        onClick={() => closeDevice(router)}
      >
        <CherryMark className="size-3.5" />
        {t.back}
      </button>

      <ul data-fly className="cherry-glass cherry-dock">
        {DOCK_APPS.map((app) => (
          <li key={app}>
            <button
              type="button"
              aria-label={cherryCopy.apps[app]}
              className="cherry-press block"
              onClick={open(app)}
            >
              <CherryIcon app={app} className="cherry-tile--dock" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
