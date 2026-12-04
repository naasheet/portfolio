"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { tictacCopy } from "@/content/tictacos";
import { closeDevice } from "@/lib/devices";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { gsap } from "@/lib/motion/gsap";
import { openApp, openOutside } from "./actions";
import type { TictacIconId } from "./apps";
import { TictacIcon } from "./TictacIcon";
import type { TictacAppId, Windows } from "./windows";

/** Icon edge, the slot it sits in, and the board's magnification (up to 1.55×, 2-icon falloff). */
const ICON = 50;
const SLOT = 58;
const MAX = 0.55;
const REACH = 2;

type DockItem =
  | {
      kind: "app";
      id: string;
      icon: TictacIconId;
      label: string;
      app: TictacAppId;
    }
  | {
      kind: "link";
      id: string;
      icon: TictacIconId;
      label: string;
      run:
        "cv" | "mail" | "smokify" | "joystation" | "tony" | "putDown" | "trash";
    }
  | { kind: "divider"; id: string };

const d = tictacCopy.dock;
const ITEMS: DockItem[] = [
  {
    kind: "app",
    id: "files",
    icon: "files",
    label: tictacCopy.apps.files,
    app: "files",
  },
  {
    kind: "app",
    id: "orchard",
    icon: "orchard",
    label: tictacCopy.apps.orchard,
    app: "orchard",
  },
  {
    kind: "app",
    id: "terminal",
    icon: "terminal",
    label: tictacCopy.apps.terminal,
    app: "terminal",
  },
  {
    kind: "app",
    id: "about",
    icon: "skills",
    label: tictacCopy.apps.about,
    app: "about",
  },
  { kind: "link", id: "cv", icon: "cv", label: d.resume, run: "cv" },
  { kind: "link", id: "mail", icon: "mail", label: d.mail, run: "mail" },
  {
    kind: "link",
    id: "smokify",
    icon: "smokify",
    label: d.smokify,
    run: "smokify",
  },
  {
    kind: "link",
    id: "joystation",
    icon: "joystation",
    label: d.joystation,
    run: "joystation",
  },
  { kind: "link", id: "tony", icon: "tony", label: d.tony, run: "tony" },
  { kind: "divider", id: "divider" },
  {
    kind: "link",
    id: "putDown",
    icon: "cherry",
    label: d.putDown,
    run: "putDown",
  },
  { kind: "link", id: "trash", icon: "trash", label: d.trash, run: "trash" },
];

/**
 * The dock (R2.3, board: "Dock magnification"): hover magnifies up to 1.55× with a cosine falloff
 * over two icons, the neighbours making room; labels sit above; running apps get a dot; launching
 * bounces the icon twice (2 × 220 ms). Transforms only: each slot is moved sideways, its icon
 * scaled from the bottom, and the dock's middle stretched while its rounded ends move out. No
 * React state on pointer moves. Reduced motion: no magnification, no bounce.
 */
export function Dock({ windows }: { windows: Windows }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const row = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);
  const capL = useRef<HTMLDivElement>(null);
  const capR = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = row.current;
    if (!el || reduced) return;
    const slots = [...el.querySelectorAll<HTMLElement>("[data-slot]")];
    let centres: number[] = [];
    const measure = () => {
      centres = slots.map((s) => s.offsetLeft + s.offsetWidth / 2);
    };
    measure();
    const state = { x: 0, k: 0 };
    const apply = () => {
      let total = 0;
      const extra = slots.map((s, i) => {
        if (s.dataset.slot === "divider") return 0;
        const dist = Math.abs(state.x - centres[i]!) / SLOT;
        const f =
          dist < REACH ? (Math.cos((Math.PI * dist) / REACH) + 1) / 2 : 0;
        const scale = 1 + MAX * f * state.k;
        s.style.setProperty("--s", String(scale));
        const e = (scale - 1) * SLOT;
        total += e;
        return e;
      });
      let before = 0;
      slots.forEach((s, i) => {
        const e = extra[i]!;
        s.style.transform = `translateX(${before + e / 2 - total / 2}px)`;
        before += e;
      });
      const width = mid.current?.offsetWidth ?? 1;
      if (mid.current)
        mid.current.style.transform = `scaleX(${(width + total) / width})`;
      if (capL.current)
        capL.current.style.transform = `translateX(${-total / 2}px)`;
      if (capR.current)
        capR.current.style.transform = `translateX(${total / 2}px)`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      state.x = e.clientX - el.getBoundingClientRect().left;
      if (state.k < 1)
        gsap.to(state, {
          k: 1,
          duration: 0.12,
          ease: "power2.out",
          onUpdate: apply,
          overwrite: true,
        });
      else apply();
    };
    const onLeave = () =>
      gsap.to(state, {
        k: 0,
        duration: 0.22,
        ease: "power2.out",
        onUpdate: apply,
        overwrite: true,
      });
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
      gsap.killTweensOf(state);
    };
  }, [reduced]);

  const bounce = (target: HTMLElement | null) => {
    if (!target || reduced) return;
    gsap.fromTo(
      target,
      { y: 0 },
      {
        keyframes: { y: [0, -22, 0, -14, 0] },
        duration: 0.44,
        ease: "power1.inOut",
      },
    );
  };

  const run = (item: DockItem, el: HTMLElement | null) => {
    if (item.kind === "app") {
      if (windows[item.app].state === "closed") bounce(el);
      openApp(router, item.app);
    } else if (item.kind === "link") {
      if (item.run === "putDown") closeDevice(router);
      else if (item.run === "trash") bounce(el);
      else {
        bounce(el);
        openOutside(router, item.run);
      }
    }
  };

  return (
    <nav
      aria-label={d.label}
      className="pointer-events-none absolute inset-x-0 bottom-2 z-[1000] flex justify-center"
    >
      <div className="pointer-events-auto relative px-1.5 pt-1.5 pb-1">
        {/* The dock's glass: rounded ends that move out, a middle that stretches. */}
        <div aria-hidden className="absolute inset-0 flex">
          <div ref={capL} data-part="left" className="tictac-dock w-6" />
          <div
            ref={mid}
            data-part="mid"
            className="tictac-dock -mx-px flex-1"
          />
          <div ref={capR} data-part="right" className="tictac-dock w-6" />
        </div>
        <div ref={row} className="relative flex items-end">
          {ITEMS.map((item) =>
            item.kind === "divider" ? (
              <div
                key={item.id}
                data-slot="divider"
                aria-hidden
                className="mx-1 h-12 w-px self-center bg-[var(--tt-dock-edge)]"
              />
            ) : (
              <div
                key={item.id}
                data-slot={item.id}
                className="group relative flex flex-col items-center"
                style={{ width: SLOT }}
              >
                <span
                  aria-hidden
                  className="tictac-tooltip pointer-events-none invisible absolute left-1/2 -translate-x-1/2 px-2.5 py-1 whitespace-nowrap opacity-0 transition-opacity duration-100 group-hover:visible group-hover:opacity-100"
                  style={{ bottom: `calc(var(--s, 1) * ${ICON}px + 18px)` }}
                >
                  {item.label}
                </span>
                <button
                  type="button"
                  aria-label={item.label}
                  data-dock-icon={item.kind === "app" ? item.app : item.id}
                  className="cursor-default rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]"
                  style={{
                    transform: "scale(var(--s, 1))",
                    transformOrigin: "50% 100%",
                  }}
                  onClick={(e) =>
                    run(
                      item,
                      e.currentTarget.firstElementChild as HTMLElement | null,
                    )
                  }
                >
                  <span className="block">
                    <TictacIcon icon={item.icon} size={ICON} />
                  </span>
                </button>
                <span
                  aria-hidden
                  className="mt-[3px] size-1 rounded-full bg-[var(--tt-ink)]"
                  style={{
                    opacity:
                      item.kind === "app" &&
                      windows[item.app].state !== "closed"
                        ? 0.75
                        : 0,
                  }}
                />
              </div>
            ),
          )}
        </div>
      </div>
    </nav>
  );
}
