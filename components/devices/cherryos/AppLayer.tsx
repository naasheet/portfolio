"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { cherryCopy } from "@/content/cherryos";
import { gsap } from "@/lib/motion/gsap";
import type { CherryScreenId } from "./apps";
import { frameIn } from "./apps";
import { CalendarApp } from "./apps/CalendarApp";
import { ContactsApp } from "./apps/ContactsApp";
import { IndoreApp } from "./apps/IndoreApp";
import { LinksApp } from "./apps/LinksApp";
import { MessagesApp } from "./apps/MessagesApp";
import { PhotosApp } from "./apps/PhotosApp";
import { ResumeApp } from "./apps/ResumeApp";
import { SettingsApp } from "./apps/SettingsApp";
import {
  getPhone,
  getServerPhone,
  subscribePhone,
  takeOrigin,
  takeQuiet,
  type Frame,
} from "./phoneState";

/** The motion card: open 420 ms (board), close a little quicker. */
const OPEN = { duration: 0.42, ease: "expo.out", fade: 0.14 };
const CLOSE = { duration: 0.36, ease: "power3.inOut", fade: 0.14 };

function screenOf(app: CherryScreenId) {
  switch (app) {
    case "contacts":
      return <ContactsApp />;
    case "messages":
      return <MessagesApp />;
    case "photos":
      return <PhotosApp />;
    case "indore":
      return <IndoreApp />;
    case "calendar":
      return <CalendarApp />;
    case "settings":
      return <SettingsApp />;
    case "links":
      return <LinksApp />;
    case "resume":
      return <ResumeApp />;
  }
}

/** The transform that puts the full-screen layer over a frame (uniform scale, centres matched). */
function toFrame(el: HTMLElement, f: Frame) {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  return {
    x: f.x + f.w / 2 - w / 2,
    y: f.y + f.h / 2 - h / 2,
    scale: Math.max(0.05, f.w / w),
  };
}

/**
 * The open app (R2.4, board "Open an app"): it grows out of its icon (scale from the icon's frame
 * on a quick spring-like ease, 420 ms; the layer's corners match the screen's, so they read as the
 * icon's at the start) and closing shrinks it back into the icon. Transforms and opacity only.
 * Opened without an icon (a route, a key, the lock screen's message): a short fade and rise.
 */
export function AppLayer() {
  const phone = useSyncExternalStore(subscribePhone, getPhone, getServerPhone);
  const layer = useRef<HTMLDivElement>(null);
  // The app on screen: it stays while closing, until it has shrunk into its icon.
  const [shown, setShown] = useState<CherryScreenId | null>(phone.app);
  if (phone.app !== null && phone.app !== shown) setShown(phone.app);
  const prev = useRef<CherryScreenId | null>(phone.app);

  useLayoutEffect(() => {
    const el = layer.current;
    const was = prev.current;
    prev.current = phone.app;
    if (phone.app === was) return;
    // A reset (picked up, landed on directly): shown as it is.
    if (takeQuiet()) {
      if (phone.app) return;
      // Behind the lock screen (picked up again): drop the old app on the next tick.
      const drop = gsap.delayedCall(0, () => setShown(null));
      return () => {
        drop.kill();
      };
    }
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const screen = el.closest<HTMLElement>(".cherry-screen");
    let tween: gsap.core.Timeline | gsap.core.Tween;

    if (phone.app) {
      const from = takeOrigin();
      if (reduced) tween = gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      else if (from) {
        tween = gsap
          .timeline()
          .fromTo(el, toFrame(el, from), { x: 0, y: 0, scale: 1, duration: OPEN.duration, ease: OPEN.ease }, 0)
          .fromTo(el, { opacity: 0 }, { opacity: 1, duration: OPEN.fade, ease: "none" }, 0);
      } else
        tween = gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" },
        );
      // Focus the app's scroller when it has one, so the arrows scroll it.
      (el.querySelector<HTMLElement>("[data-cherry-scroll]") ?? el).focus({ preventScroll: true });
      return () => {
        tween.kill();
        gsap.set(el, { clearProps: "transform,opacity" });
      };
    }

    // Home: shrink back into the icon.
    const icon = screen?.querySelector<HTMLElement>(`[data-cherry-icon="${was}"]`) ?? null;
    const tile = icon?.querySelector(".cherry-tile") ?? icon;
    const to = frameIn(screen ?? null, tile);
    const done = () => {
      gsap.set(el, { clearProps: "transform,opacity" });
      setShown(null);
      icon?.focus({ preventScroll: true });
    };
    if (reduced || !to) tween = gsap.to(el, { opacity: 0, duration: 0.2, onComplete: done });
    else
      tween = gsap
        .timeline({ onComplete: done })
        .to(el, { ...toFrame(el, to), duration: CLOSE.duration, ease: CLOSE.ease }, 0)
        .to(el, { opacity: 0, duration: CLOSE.fade, ease: "none" }, CLOSE.duration - CLOSE.fade);
    return () => {
      tween.kill();
    };
  }, [phone.app]);

  if (!shown) return null;
  return (
    <div
      ref={layer}
      tabIndex={-1}
      role="region"
      aria-label={cherryCopy.apps[shown]}
      className="cherry-app-layer"
    >
      {screenOf(shown)}
    </div>
  );
}
