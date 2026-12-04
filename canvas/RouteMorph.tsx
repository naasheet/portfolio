"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import {
  chapters,
  fallbackMood,
  type Chapter,
  SCATTER_FADE,
  shapePageAt,
} from "@/content/chapters";
import { deviceAt } from "@/content/devices";
import { DOLLY_AIM } from "./particles/dolly";
import { roomObjects } from "@/content/room";
import { SCREEN_ROWS } from "./shapes/deskTextures";
import { gsap } from "@/lib/motion/gsap";
import { finishIntro } from "@/lib/motion/intro";
import { useStore } from "@/lib/store";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import {
  deviceTo,
  fadeTo,
  liveDevice,
  liveRoom,
  moodTo,
  placeTo,
  roomTo,
  stopDevice,
  stopMood,
  stopRoom,
} from "./particles/mood";
import { morphTo, stopMorph, type ParticleMesh } from "./particles/morph";
import {
  getIntroShapes,
  getRoom,
  getShape,
  loadShapes,
  PHONE_SUFFIX,
} from "./shapes/registry";

/** A page shape's default placement: centred, full size (4.3). */
const CENTRED = { x: 0, y: 0, scale: 1 };

/**
 * `particles --explode` (6.5), in seconds: the push out (uExplode 0 -> 1), its settle back to 0,
 * the scatter morph that runs with it, when the page's shape starts re-forming, and how long that takes.
 */
const EXPLODE = { out: 0.25, settle: 1.1, scatter: 0.6, hold: 1.2, back: 0.9 };

/** The room's phone layout below the tablet breakpoint (md, 48rem). */
const PHONE_QUERY = "(max-width: 47.99rem)";

/**
 * Home's intro (R.6), in seconds from its start (the gate's exit): the name forms (0.9 s), holds
 * (0.6 s), bursts outward (0.4 s) and assembles into the room (1.0 s). As the room settles the
 * code types in line by line, the bulb flickers on and the page text fades in (finishIntro).
 */
const INTRO = { name: 0, burst: 1.5, room: 1.9, settle: 2.5 } as const;

/** The room's layout state for roomTo (R.3), from a layout. */
function layoutState(phone: boolean) {
  const room = getRoom();
  if (!room) return null;
  const l = room.layout[phone ? "phone" : "desktop"];
  return {
    room: 1,
    phone: phone ? 1 : 0,
    deskY: l.deskY,
    poolX: l.pool[0],
    poolY: l.pool[1],
    poolZ: l.pool[2],
    poolR: l.pool[3],
  };
}

/** Home: the desk, which also stays behind every open device (R2.2). */
const HOME: Chapter | undefined = chapters.find(
  (c) => c.shape.kind === "room",
);

/**
 * Route → shape (R.2, CLAUDE.md §2). The six pages' own routes morph to their shape and mood;
 * every other route (case studies, /arcade/*, 404, /terminal, /credits, /dev) to the scatter
 * with the calm fallback mood, faded toward the background (uFade SCATTER_FADE). Shape, mood,
 * fade and the room state all tween together over MORPH_DURATION (0.9 s, power3.inOut).
 * morphTo coalesces calls and freezes a running morph before retargeting (3.3), so rapid page
 * switching never pops. A shape that isn't computed yet is morphed to as soon as loadShapes()
 * has it. The first route of a visit starts at its fade (no tween); reduced motion swaps
 * instantly (CLAUDE.md §10).
 *
 * Home is the particle room (R.3): its desktop or phone layout by a live media query, so
 * resizing across 768 px re-morphs without a reload.
 *
 * Devices (R2.2): a route that opens a device (content/devices.ts) keeps the desk at full
 * strength: every device's open move starts from it, and its opaque screen then covers it. The
 * pages' own shapes (sphere, laptop, rings, controller, envelope) and R.4's focus morph are no
 * longer on any route; the shapes stay registered for the terminal's `particles <shape>`.
 */
export function RouteMorph({ pathname }: { pathname: string }) {
  const scene = useThree((s) => s.scene);
  const reduced = useReducedMotion();
  const phone = useMediaQuery(PHONE_QUERY);
  const first = useRef(true);
  const intro = useStore((s) => s.ui.intro);
  const introTimeline = useRef<gsap.core.Timeline | null>(null);
  const override = useStore((s) =>
    s.particles.path === pathname ? s.particles.shape : null,
  );
  const reapply = useRef<(() => void) | null>(null);
  const explodeTimeline = useRef<gsap.core.Timeline | null>(null);

  // Home's intro (R.6): runs once, while ui.intro is "play" on Home.
  useEffect(() => {
    const home = shapePageAt(pathname)?.shape.kind === "room";
    if (!home) {
      // Left Home mid-intro: drop it and show everything.
      if (introTimeline.current) {
        introTimeline.current.kill();
        introTimeline.current = null;
        roomTo({ type: 1, bulb: 1 }, { instant: true });
        finishIntro();
      }
      return;
    }
    if (intro !== "play" || introTimeline.current) return;
    let cancelled = false;
    void loadShapes().then(() => {
      if (cancelled || introTimeline.current) return;
      const mesh = scene.getObjectByName("particles") as ParticleMesh | undefined;
      const shapes = getIntroShapes(phone ? "phone" : "desktop");
      const roomShape = getShape("home" + (phone ? PHONE_SUFFIX : ""));
      const state = layoutState(phone);
      const mood = shapePageAt(pathname)?.mood;
      if (!mesh || !shapes || !roomShape || !state || !mood) {
        finishIntro();
        return;
      }
      moodTo(mood, { instant: true });
      roomTo({ room: 0, type: 0, bulb: 0 }, { instant: true });
      introTimeline.current = gsap
        .timeline()
        .call(() => morphTo(mesh, shapes.name, { duration: 0.9 }), [], INTRO.name)
        .call(
          () => morphTo(mesh, shapes.burst, { duration: 0.4, ease: "power2.out" }),
          [],
          INTRO.burst,
        )
        .call(
          () => {
            morphTo(mesh, roomShape, { duration: 1 });
            roomTo(state, { duration: 1 });
          },
          [],
          INTRO.room,
        )
        .call(finishIntro, [], INTRO.settle)
        .to(
          liveRoom,
          { type: 1, duration: 0.5, ease: `steps(${SCREEN_ROWS})` },
          INTRO.settle,
        )
        .to(
          liveRoom,
          { keyframes: { bulb: [0, 1, 0.15, 0.9, 0.35, 1] }, duration: 0.5, ease: "none" },
          INTRO.settle,
        );
    });
    return () => {
      cancelled = true;
    };
  }, [intro, pathname, phone, scene]);

  useEffect(() => {
    let cancelled = false;
    const device = deviceAt(pathname)?.device ?? null;
    const current = device ? HOME : shapePageAt(pathname);
    fadeTo(current ? 0 : SCATTER_FADE, {
      instant: reduced || first.current,
    });
    first.current = false;

    // Home before its intro has finished: the intro effect above drives the particles.
    if (current?.shape.kind === "room" && intro !== "done") return;
    // The terminal's `particles <shape>` (6.5) replaces the page's shape while you stay here.
    const isRoom = override
      ? override === "home"
      : current?.shape.kind === "room";
    const base = override ?? (current ? current.id : "scatter");
    const id = base + (isRoom && phone ? PHONE_SUFFIX : "");
    const apply = () => {
      if (cancelled) return;
      const mesh = scene.getObjectByName("particles") as
        ParticleMesh | undefined;
      const shape = getShape(id);
      if (!mesh || !shape) return;
      morphTo(mesh, shape, { instant: reduced });
      moodTo(current?.mood ?? fallbackMood, { instant: reduced });
      // The room is laid out for the whole view: centred when it's an override on another page.
      const place =
        isRoom && override ? CENTRED : current?.place?.[phone ? "phone" : "desktop"];
      placeTo(place ?? CENTRED, { instant: reduced });
      const state = isRoom ? layoutState(phone) : null;
      if (state) {
        roomTo(state, { instant: reduced });
      } else {
        roomTo({ room: 0 }, { instant: reduced });
      }
    };
    // `particles --explode` returns here.
    reapply.current = () => {
      if (cancelled) return;
      const mesh = scene.getObjectByName("particles") as
        ParticleMesh | undefined;
      const shape = getShape(id);
      if (!mesh || !shape) return;
      morphTo(mesh, shape, { duration: EXPLODE.back });
      const state = isRoom ? layoutState(phone) : null;
      roomTo(state ?? { room: 0 }, { duration: EXPLODE.back });
    };
    if (getShape(id)) apply();
    else void loadShapes().then(apply);
    return () => {
      cancelled = true;
    };
  }, [scene, pathname, reduced, phone, intro, override]);

  // Opening a device from the desk (R2.2 parts 2–3), desktop layout only (phones grow a DOM
  // surface from the object instead): the laptop's dolly into its screen (0.6 s, the tictacOS
  // board's 0–600 ms; the DOM bezel takes over where it stops), the camera's into its lens
  // (0.65 s, Tony's "To your eye"; its eyecup vignette closes over it), the controller's straight
  // past it (0.5 s, JoyStation's "Pick up"), the phone's particles fading as its DOM twin lifts
  // off. The speaker has no canvas move (rings and a sheet, all DOM). Leaving reverses, so
  // browser Back gets this half of the close too. The first route of a visit (a direct load) and
  // reduced motion set it at once.
  const overlay = useStore((s) => s.device.overlay);
  const firstDevice = useRef(true);
  useEffect(() => {
    const device = deviceAt(pathname)?.device ?? overlay;
    const instant = reduced || firstDevice.current;
    firstDevice.current = false;
    const index = (id: string) => roomObjects.findIndex((o) => o.id === id);
    const dolly = (id: string, aim: number, duration: number, ease: string) =>
      deviceTo({ object: index(id), aim, dolly: 1, lift: 0 }, { instant, duration, ease });
    if (phone || !device) {
      deviceTo(
        { dolly: 0, lift: 0 },
        liveDevice.dolly > 0
          ? { instant }
          : { instant, duration: 0.15, ease: "power1.out" },
      );
    } else if (device === "laptop") {
      dolly("laptop", DOLLY_AIM.screen, 0.6, "power2.inOut");
    } else if (device === "camera") {
      dolly("camera", DOLLY_AIM.lens, 0.65, "power2.in");
    } else if (device === "controller") {
      dolly("controller", DOLLY_AIM.past, 0.5, "power2.in");
    } else if (device === "phone") {
      deviceTo(
        { object: index("phone"), dolly: 0, lift: 1 },
        { instant, duration: 0.25, ease: "power1.out" },
      );
    } else {
      deviceTo({ dolly: 0, lift: 0 }, { instant });
    }
  }, [pathname, overlay, phone, reduced]);

  // `particles --explode` (6.5): a big push outward (uExplode) while the particles scatter, then
  // back to whatever the page shows. Not under reduced motion (no shake, §10), nor mid-intro.
  useEffect(
    () =>
      useStore.subscribe(
        (s) => s.particles.explodes,
        () => {
          if (reduced || useStore.getState().ui.intro === "play") return;
          const mesh = scene.getObjectByName("particles") as
            ParticleMesh | undefined;
          const scatter = getShape("scatter");
          const uExplode = mesh?.material.uniforms.uExplode;
          if (!mesh || !scatter || !uExplode) return;
          explodeTimeline.current?.kill();
          morphTo(mesh, scatter, { duration: EXPLODE.scatter, ease: "power2.out" });
          roomTo({ room: 0 }, { duration: EXPLODE.scatter });
          explodeTimeline.current = gsap
            .timeline()
            .to(uExplode, { value: 1, duration: EXPLODE.out, ease: "power2.out" })
            .to(uExplode, { value: 0, duration: EXPLODE.settle, ease: "power2.inOut" })
            .call(() => reapply.current?.(), [], EXPLODE.hold);
        },
      ),
    [scene, reduced],
  );

  useEffect(
    () => () => {
      introTimeline.current?.kill();
      explodeTimeline.current?.kill();
      stopMorph();
      stopDevice();
      stopMood();
      stopRoom();
    },
    [],
  );

  return null;
}
