/*
 * Each device's open and close move (R2.2 part 2), the DOM half: GSAP timelines over the shell's
 * content (the page, its opaque screen and the device bar) and its stage (the bezel, the boot, the
 * phone, the grow surface; components/devices/tictacos/LaptopStage, cherryos/PhoneStage). The
 * stage sits under the content and over the canvas, so fading the content out on close reveals
 * the stage exactly where the open left it. Transforms and opacity only (CLAUDE.md §6).
 *
 * The canvas half runs from the route (canvas/RouteMorph.tsx): the laptop's camera dolly
 * (0–600 ms) and the phone's particles fading as it lifts. Timings are the frames':
 * stuff/reference/r2/R2.3_tictacOS_01, R2.4_cherryOS_01, R2.12_tony_01, R2.6_joystation_01 and
 * R2.5_smokify_01.
 */
import { faceAspect, roomObjects } from "@/content/room";
import { LAPTOP_SCREEN_FILL, type DeviceId } from "@/content/devices";
import { gsap } from "@/lib/motion/gsap";
import { useStore } from "@/lib/store";

/**
 * Each device's own move (desktop), the shared grow below 768 px, or a plain fade (reduced
 * motion, for the camera's overlay: routes get the template's fade there).
 */
export type MoveKind = "laptop" | "phone" | "camera" | "controller" | "speaker" | "grow" | "fade";

/** Phones (below md), the room's phone layout breakpoint. */
const PHONE_QUERY = "(max-width: 47.99rem)";

export function moveKind(device: DeviceId): MoveKind {
  if (window.matchMedia(PHONE_QUERY).matches) return "grow";
  return device;
}

/** The first visit's boot is remembered here (tictacOS board: "First visit only"). */
export const BOOT_KEY = "tictacos-booted";

/** In seconds, from the frames. */
export const LAPTOP = {
  /** The bezel fades in as the dolly ends (0.6 s), then pushes past the edges. */
  bezelIn: 0.5,
  bezelFade: 0.1,
  bezelAt: 0.6,
  bezel: 0.25,
  /** 850–1900 ms: the boot's bar. */
  bootAt: 0.85,
  boot: 1.05,
  reveal: 0.25,
  /** Close: the page fades, the bezel shrinks back onto the particle screen, then hands over. */
  closeFade: 0.15,
  closeBezel: 0.25,
  closeHandOff: 0.12,
};

export const PHONE = {
  /** 0–700 ms: lift, turn upright, fly to the centre. */
  fly: 0.7,
  /** 400–700 ms: the desk blurs to 10 px under a 45% scrim. */
  blurAt: 0.4,
  blur: 0.3,
  /** 700 ms: the screen wakes. */
  wakeAt: 0.7,
  wake: 0.2,
  /**
   * R2.4: at the wake the live cherryOS phone (the shell's content, same place and scale) fades in
   * over the stage's still copy, and its own blurred backdrop takes over from the stage's scrim.
   */
  handOff: 0.2,
  closeFade: 0.15,
  /** On the stand: tipped back and leaning, as on the desk. */
  standTiltX: 24,
  standLean: 9,
};

export const CAMERA = {
  /** 0–650 ms: the eyecup tightens from past the corners to a pinhole, then black. */
  tighten: 0.55,
  black: 0.1,
  /** The eyecup's scale: open (only the corners dark) and a pinhole (tony.css). */
  open: 35,
  shut: 1.7,
  /** The viewfinder after (the TONY wordmark goes here in R2.12). */
  content: 0.25,
  closeFade: 0.15,
  closeOpen: 0.5,
};

export const CONTROLLER = {
  /** 0–500 ms: the glow blooms where the controller sits and swells as the camera zooms past. */
  glowIn: 0.2,
  swell: 0.5,
  /** The console's navy as the desk passes (from 0.35 s). */
  navyAt: 0.35,
  navy: 0.2,
  /** 500–1300 ms: the streaks race in, each within its own window. */
  streaksAt: 0.5,
  streaksSpan: 0.8,
  streak: 0.45,
  contentAt: 1.3,
  content: 0.25,
  closeFade: 0.15,
  closeBurst: 0.45,
  closeNavy: 0.25,
};

export const SPEAKER = {
  /** Rings from the speaker, staggered. */
  ring: 0.7,
  ringGap: 0.12,
  /** The sheet rises after the first ring: 450 ms on a springy ease (a small overshoot). */
  sheetAt: 0.2,
  sheet: 0.45,
  sheetEase: "back.out(1.1)",
  closeSheet: 0.35,
};

export const GROW = { grow: 0.45, contentAt: 0.4, content: 0.2, closeFade: 0.15, shrink: 0.4 };

const FADE = { open: 0.3, close: 0.2 };
/** Reduced motion: a plain 200 ms cross-fade (CLAUDE.md §10). */
export const REDUCED_FADE = 0.2;

export type MoveContext = {
  content: HTMLElement;
  stage: HTMLElement;
  device: DeviceId;
  /** Play the laptop's boot (first visit). */
  boot: boolean;
  /** A plain fade's length (the reduced-motion overlay uses REDUCED_FADE). */
  fade?: number;
  /** Called once the device's screen covers the whole view (the canvas can stop drawing). */
  onCovered: () => void;
};

const part = (stage: HTMLElement, name: string) =>
  stage.querySelector<HTMLElement>(`[data-move="${name}"]`);

/** The view, as the fixed layers see it (clientWidth / clientHeight: see SmoothScroll). */
function view() {
  const root = document.documentElement;
  return { w: root.clientWidth, h: root.clientHeight };
}

/** The device's object on the desk, as the canvas last projected it (CSS px), or null. */
function objectRect(device: DeviceId) {
  const index = roomObjects.findIndex((o) => o.id === device);
  const { shown, boxes } = useStore.getState().room.view;
  const b = index * 5;
  const x0 = boxes[b];
  if (index < 0 || shown <= 0 || x0 === undefined || Number.isNaN(x0)) return null;
  return { x0, y0: boxes[b + 1]!, x1: boxes[b + 2]!, y1: boxes[b + 3]! };
}

/** The laptop's screen where the dolly stops: centred, LAPTOP_SCREEN_FILL of the view. */
function laptopScreen() {
  const { w: vw, h: vh } = view();
  const aspect = faceAspect("laptop");
  const w = Math.min(LAPTOP_SCREEN_FILL * vw, LAPTOP_SCREEN_FILL * vh * aspect);
  const h = w / aspect;
  // The bezel grows until the screen alone covers the view (its frame is past the edges).
  const cover = Math.max(vw / w, vh / h) * 1.04;
  return { w, h, cover };
}

function sizeBezel(bezel: HTMLElement) {
  const { w, h, cover } = laptopScreen();
  const frame = Math.round(w * 0.018);
  bezel.style.width = `${w}px`;
  bezel.style.height = `${h}px`;
  bezel.style.setProperty("--bezel-width", `${frame}px`);
  bezel.style.setProperty("--bezel-radius", `${Math.round(frame * 1.6)}px`);
  gsap.set(bezel, { xPercent: -50, yPercent: -50 });
  return cover;
}

/**
 * The phone's scale in hand: its 426 × 898 frame fits 86% of the view (R2.4: cherryOS's live
 * phone uses the same number, so the stage's phone hands over in place).
 */
export function phoneHandScale(): number {
  const { w: vw, h: vh } = view();
  return Math.min((0.86 * vh) / 898, (0.86 * vw) / 426);
}

/** Where the phone stands on the desk, relative to the view's centre, and its scale there. */
function phoneOnStand(device: DeviceId) {
  const { w: vw, h: vh } = view();
  const r = objectRect(device);
  if (!r) return { x: 0, y: vh * 0.6, scale: phoneHandScale() * 0.5 };
  return {
    x: (r.x0 + r.x1) / 2 - vw / 2,
    y: (r.y0 + r.y1) / 2 - vh / 2,
    scale: Math.max(0.05, (r.y1 - r.y0) / 898),
  };
}

/** The object's centre on screen (or the view's centre) and its width, CSS px. */
function objectCentre(device: DeviceId) {
  const { w: vw, h: vh } = view();
  const r = objectRect(device);
  if (!r) return { x: vw / 2, y: vh / 2, w: Math.min(vw, vh) * 0.15 };
  return { x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2, w: r.x1 - r.x0 };
}

/** A seeded spread for the streaks: angle, start distance, delay (fixed per index). */
function streakPlan(i: number, count: number) {
  const { w: vw, h: vh } = view();
  const jitter = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  const angle = (i / count) * Math.PI * 2 + jitter(1) * 0.4;
  const reach = Math.hypot(vw, vh) * (0.25 + 0.3 * jitter(2));
  return {
    angle,
    x: Math.cos(angle) * reach,
    y: Math.sin(angle) * reach,
    delay: jitter(3) * (CONTROLLER.streaksSpan - CONTROLLER.streak),
  };
}

/** The grow surface's start: the object's box (or a small card in the middle). */
function growFrom(device: DeviceId) {
  const { w: vw, h: vh } = view();
  const r = objectRect(device) ?? {
    x0: vw * 0.35,
    y0: vh * 0.4,
    x1: vw * 0.65,
    y1: vh * 0.6,
  };
  return {
    x: r.x0,
    y: r.y0,
    scaleX: Math.max(0.02, (r.x1 - r.x0) / vw),
    scaleY: Math.max(0.02, (r.y1 - r.y0) / vh),
  };
}

export function openMove(kind: MoveKind, ctx: MoveContext): gsap.core.Timeline {
  const { content, stage } = ctx;
  gsap.set(content, { opacity: 0 });
  const tl = gsap.timeline();

  if (kind === "laptop") {
    const bezel = part(stage, "bezel");
    const boot = part(stage, "boot");
    const bar = part(stage, "boot-bar");
    if (!bezel || !boot || !bar) return tl.to(content, { opacity: 1, duration: FADE.open });
    const cover = sizeBezel(bezel);
    gsap.set(bezel, { autoAlpha: 0, scale: 1 });
    tl.to(bezel, { autoAlpha: 1, duration: LAPTOP.bezelFade, ease: "none" }, LAPTOP.bezelIn)
      .to(bezel, { scale: cover, duration: LAPTOP.bezel, ease: "power2.in" }, LAPTOP.bezelAt)
      .call(ctx.onCovered, [], LAPTOP.bootAt);
    let revealAt: number = LAPTOP.bootAt;
    if (ctx.boot) {
      tl.set(boot, { autoAlpha: 1 }, LAPTOP.bootAt)
        .set(bezel, { autoAlpha: 0 }, LAPTOP.bootAt)
        .fromTo(
          bar,
          { scaleX: 0 },
          { scaleX: 1, duration: LAPTOP.boot, ease: "power1.inOut" },
          LAPTOP.bootAt,
        );
      revealAt = LAPTOP.bootAt + LAPTOP.boot;
    }
    tl.to(content, { opacity: 1, duration: LAPTOP.reveal, ease: "power1.out" }, revealAt).set(
      [bezel, boot],
      { autoAlpha: 0 },
      revealAt + LAPTOP.reveal,
    );
    return tl;
  }

  if (kind === "phone") {
    const phone = part(stage, "phone");
    const scrim = part(stage, "scrim");
    const wake = part(stage, "wake");
    if (!phone || !scrim || !wake) return tl.to(content, { opacity: 1, duration: FADE.open });
    const hand = phoneHandScale();
    const from = phoneOnStand(ctx.device);
    gsap.set(phone, {
      autoAlpha: 1,
      x: from.x,
      y: from.y,
      scale: from.scale,
      rotationX: PHONE.standTiltX,
      rotation: PHONE.standLean,
      transformPerspective: 1400,
    });
    gsap.set(wake, { opacity: 0 });
    gsap.set(scrim, { autoAlpha: 0 });
    const handed = PHONE.wakeAt + PHONE.wake;
    // x and y on different curves: the phone rises off the stand, then swings in (an arc).
    tl.to(phone, { x: 0, duration: PHONE.fly, ease: "power2.inOut" }, 0)
      .to(phone, { y: 0, duration: PHONE.fly, ease: "power3.inOut" }, 0)
      .to(
        phone,
        { scale: hand, rotationX: 0, rotation: 0, duration: PHONE.fly, ease: "power2.inOut" },
        0,
      )
      .to(scrim, { autoAlpha: 1, duration: PHONE.blur, ease: "power1.out" }, PHONE.blurAt)
      .to(wake, { opacity: 1, duration: PHONE.wake, ease: "power1.out" }, PHONE.wakeAt)
      // The hand-off: the live phone over the still one; the two backdrops cross.
      .to(content, { opacity: 1, duration: PHONE.handOff, ease: "power1.out" }, handed)
      .to(scrim, { autoAlpha: 0, duration: PHONE.handOff, ease: "power1.in" }, handed)
      .call(ctx.onCovered, [], handed + PHONE.handOff)
      .set(phone, { autoAlpha: 0 }, handed + PHONE.handOff);
    return tl;
  }

  if (kind === "camera") {
    const eyecup = part(stage, "eyecup");
    const black = part(stage, "black");
    if (!eyecup || !black) return tl.to(content, { opacity: 1, duration: FADE.open });
    gsap.set(eyecup, { autoAlpha: 1, scale: CAMERA.open });
    gsap.set(black, { autoAlpha: 0 });
    tl.to(eyecup, { scale: CAMERA.shut, duration: CAMERA.tighten, ease: "power2.in" }, 0)
      .to(black, { autoAlpha: 1, duration: CAMERA.black, ease: "none" }, CAMERA.tighten)
      .call(ctx.onCovered, [], CAMERA.tighten + CAMERA.black)
      .to(
        content,
        { opacity: 1, duration: CAMERA.content, ease: "power1.out" },
        CAMERA.tighten + CAMERA.black,
      )
      .set([eyecup, black], { autoAlpha: 0 });
    return tl;
  }

  if (kind === "controller") {
    const glow = part(stage, "glow");
    const navy = part(stage, "navy");
    const streaks = [...stage.querySelectorAll<HTMLElement>('[data-move="streak"]')];
    if (!glow || !navy) return tl.to(content, { opacity: 1, duration: FADE.open });
    const at = objectCentre(ctx.device);
    gsap.set(glow, { autoAlpha: 0, x: at.x, y: at.y, scale: Math.max(0.3, at.w / 260) });
    gsap.set(navy, { autoAlpha: 0 });
    tl.to(glow, { autoAlpha: 1, duration: CONTROLLER.glowIn, ease: "power1.out" }, 0)
      .to(glow, { scale: 8, duration: CONTROLLER.swell, ease: "power2.in" }, 0)
      .to(navy, { autoAlpha: 1, duration: CONTROLLER.navy, ease: "none" }, CONTROLLER.navyAt)
      .set(glow, { autoAlpha: 0 }, CONTROLLER.navyAt + CONTROLLER.navy)
      .call(ctx.onCovered, [], CONTROLLER.navyAt + CONTROLLER.navy);
    streaks.forEach((el, i) => {
      const p = streakPlan(i, streaks.length);
      const start = CONTROLLER.streaksAt + p.delay;
      gsap.set(el, { autoAlpha: 0, x: p.x, y: p.y, rotation: (p.angle * 180) / Math.PI, scaleX: 0.4 });
      tl.to(el, { autoAlpha: 1, duration: 0.08, ease: "none" }, start)
        .to(el, { x: 0, y: 0, scaleX: 1, duration: CONTROLLER.streak, ease: "power3.in" }, start)
        .to(el, { scaleX: 0, autoAlpha: 0, duration: 0.12, ease: "power1.in" }, start + CONTROLLER.streak);
    });
    tl.to(content, { opacity: 1, duration: CONTROLLER.content, ease: "power1.out" }, CONTROLLER.contentAt)
      .set(navy, { autoAlpha: 0 }, CONTROLLER.contentAt + CONTROLLER.content);
    return tl;
  }

  if (kind === "speaker") {
    const rings = [...stage.querySelectorAll<HTMLElement>('[data-move="ring"]')];
    const at = objectCentre(ctx.device);
    const { h: vh } = view();
    rings.forEach((ring, i) => {
      gsap.set(ring, { autoAlpha: 0, x: at.x, y: at.y, scale: Math.max(0.2, at.w / 100) });
      tl.to(ring, { autoAlpha: 0.9, duration: 0.08, ease: "none" }, i * SPEAKER.ringGap)
        .to(
          ring,
          { scale: (at.w / 100) * 5, autoAlpha: 0, duration: SPEAKER.ring, ease: "power2.out" },
          i * SPEAKER.ringGap + 0.08,
        );
    });
    gsap.set(content, { opacity: 1, y: vh });
    tl.to(content, { y: 0, duration: SPEAKER.sheet, ease: SPEAKER.sheetEase }, SPEAKER.sheetAt)
      .call(ctx.onCovered, [], SPEAKER.sheetAt + SPEAKER.sheet)
      .set(content, { clearProps: "transform" }, SPEAKER.sheetAt + SPEAKER.sheet);
    return tl;
  }

  if (kind === "grow") {
    const surface = part(stage, "grow");
    if (!surface) return tl.to(content, { opacity: 1, duration: FADE.open });
    gsap.set(surface, { autoAlpha: 1, transformOrigin: "0 0", ...growFrom(ctx.device) });
    tl.to(surface, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: GROW.grow, ease: "power3.inOut" })
      .call(ctx.onCovered, [], GROW.grow)
      .to(content, { opacity: 1, duration: GROW.content, ease: "power1.out" }, GROW.contentAt)
      .set(surface, { autoAlpha: 0 }, GROW.contentAt + GROW.content);
    return tl;
  }

  return tl.to(content, { opacity: 1, duration: ctx.fade ?? FADE.open, ease: "power1.out" });
}

export function closeMove(kind: MoveKind, ctx: MoveContext): gsap.core.Timeline {
  const { content, stage } = ctx;
  const tl = gsap.timeline();

  if (kind === "laptop") {
    const bezel = part(stage, "bezel");
    const boot = part(stage, "boot");
    if (!bezel) return tl.to(content, { opacity: 0, duration: FADE.close });
    const cover = sizeBezel(bezel);
    if (boot) gsap.set(boot, { autoAlpha: 0 });
    gsap.set(bezel, { autoAlpha: 1, scale: cover });
    return tl
      .to(content, { opacity: 0, duration: LAPTOP.closeFade, ease: "power1.in" })
      .to(bezel, { scale: 1, duration: LAPTOP.closeBezel, ease: "power2.out" })
      .to(bezel, { autoAlpha: 0, duration: LAPTOP.closeHandOff, ease: "none" });
  }

  if (kind === "phone") {
    const phone = part(stage, "phone");
    const scrim = part(stage, "scrim");
    const wake = part(stage, "wake");
    if (!phone || !scrim || !wake) return tl.to(content, { opacity: 0, duration: FADE.close });
    const hand = phoneHandScale();
    const to = phoneOnStand(ctx.device);
    gsap.set(phone, {
      autoAlpha: 1,
      x: 0,
      y: 0,
      scale: hand,
      rotationX: 0,
      rotation: 0,
      transformPerspective: 1400,
    });
    gsap.set(wake, { opacity: 1 });
    gsap.set(scrim, { autoAlpha: 0 });
    // The live phone fades off the still one (locking, as you put it down); the backdrops cross.
    tl.to(content, { opacity: 0, duration: PHONE.closeFade, ease: "power1.in" }, 0).to(
      scrim,
      { autoAlpha: 1, duration: PHONE.closeFade, ease: "power1.out" },
      0,
    );
    const fly = tl.duration();
    tl.to(phone, { x: to.x, duration: PHONE.fly, ease: "power2.inOut" }, fly)
      .to(phone, { y: to.y, duration: PHONE.fly, ease: "power3.inOut" }, fly)
      .to(
        phone,
        {
          scale: to.scale,
          rotationX: PHONE.standTiltX,
          rotation: PHONE.standLean,
          duration: PHONE.fly,
          ease: "power2.inOut",
        },
        fly,
      )
      .to(wake, { opacity: 0, duration: PHONE.wake, ease: "power1.in" }, fly + 0.3)
      .to(scrim, { autoAlpha: 0, duration: PHONE.blur, ease: "power1.in" }, fly + 0.3);
    return tl;
  }

  if (kind === "camera") {
    const eyecup = part(stage, "eyecup");
    const black = part(stage, "black");
    if (!eyecup || !black) return tl.to(content, { opacity: 0, duration: FADE.close });
    gsap.set(black, { autoAlpha: 1 });
    gsap.set(eyecup, { autoAlpha: 1, scale: CAMERA.shut });
    return tl
      .to(content, { opacity: 0, duration: CAMERA.closeFade, ease: "power1.in" })
      .set(black, { autoAlpha: 0 })
      .to(eyecup, { scale: CAMERA.open, duration: CAMERA.closeOpen, ease: "power2.out" })
      .set(eyecup, { autoAlpha: 0 });
  }

  if (kind === "controller") {
    const navy = part(stage, "navy");
    const streaks = [...stage.querySelectorAll<HTMLElement>('[data-move="streak"]')];
    if (!navy) return tl.to(content, { opacity: 0, duration: FADE.close });
    gsap.set(navy, { autoAlpha: 1 });
    tl.to(content, { opacity: 0, duration: CONTROLLER.closeFade, ease: "power1.in" });
    const burst = tl.duration();
    streaks.forEach((el, i) => {
      const p = streakPlan(i, streaks.length);
      gsap.set(el, { autoAlpha: 0, x: 0, y: 0, rotation: (p.angle * 180) / Math.PI, scaleX: 1 });
      tl.to(el, { autoAlpha: 1, duration: 0.06, ease: "none" }, burst + p.delay * 0.3)
        .to(
          el,
          { x: p.x, y: p.y, scaleX: 0.3, autoAlpha: 0, duration: CONTROLLER.closeBurst, ease: "power3.out" },
          burst + p.delay * 0.3,
        );
    });
    return tl.to(navy, { autoAlpha: 0, duration: CONTROLLER.closeNavy, ease: "none" }, burst + 0.15);
  }

  if (kind === "speaker") {
    const { h: vh } = view();
    return tl.to(content, { y: vh, duration: SPEAKER.closeSheet, ease: "power2.in" });
  }

  if (kind === "grow") {
    const surface = part(stage, "grow");
    if (!surface) return tl.to(content, { opacity: 0, duration: FADE.close });
    gsap.set(surface, {
      autoAlpha: 1,
      transformOrigin: "0 0",
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
    });
    return tl
      .to(content, { opacity: 0, duration: GROW.closeFade, ease: "power1.in" })
      .to(surface, { ...growFrom(ctx.device), duration: GROW.shrink, ease: "power3.inOut" })
      .to(surface, { autoAlpha: 0, duration: 0.1, ease: "none" });
  }

  return tl.to(content, { opacity: 0, duration: ctx.fade ?? FADE.close, ease: "power1.in" });
}
