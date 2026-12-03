import type { DeskImage } from "@/content/room";
import { displayFamily } from "./fromText";

/*
 * The desk's flat faces (R2.1): the laptop's mini tictacOS desktop, the phone's lock screen and
 * the three posters, drawn on small offscreen canvases and sampled as points.
 *
 * The canvases are masks, not colours: each pixel's channel says which particle tint it becomes
 * (red = teal, green = amber, blue = grey / white, red + green = the shape's own teal–amber mix),
 * and its alpha is how dense the points are there. The particle colours themselves come from the
 * theme in the shader, so nothing here is a palette value.
 */

/** Tints, matching `aRoom.z` in particles.vert.glsl. */
const TINT = { none: 0, teal: 1, amber: 2, grey: 3 } as const;

const INK = {
  teal: "rgb(255 0 0)",
  amber: "rgb(0 255 0)",
  grey: "rgb(0 0 255)",
  mix: "rgb(255 255 0)",
} as const;

/** Rows the screens type in by during the intro (R.6: `uType` steps through them). */
export const SCREEN_ROWS = 11;

/** Text the images draw; the registry waits for SF Pro Display Bold to cover it first. */
export const DESK_TEXT = "21:44 FRANTZ MODAL SOUL ENTERGALACTIC";

type Ctx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

const SIZE: Record<DeskImage, [number, number]> = {
  desktop: [320, 200],
  lockscreen: [160, 320],
  frantz: [232, 320],
  modalSoul: [232, 320],
  entergalactic: [232, 320],
};

const font = (px: number, weight = 700) => `${weight} ${px}px ${displayFamily()}`;

function rect(ctx: Ctx, ink: string, alpha: number, x: number, y: number, w: number, h: number) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = ink;
  ctx.fillRect(x, y, w, h);
}

function outline(ctx: Ctx, ink: string, alpha: number, x: number, y: number, w: number, h: number, line: number) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = ink;
  ctx.lineWidth = line;
  ctx.strokeRect(x + line / 2, y + line / 2, w - line, h - line);
}

function disc(ctx: Ctx, ink: string, alpha: number, x: number, y: number, r: number) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Text fitted to `maxWidth`, centred on x. */
function text(ctx: Ctx, ink: string, alpha: number, s: string, x: number, y: number, px: number, maxWidth: number) {
  ctx.font = font(px);
  const w = ctx.measureText(s).width;
  if (w > maxWidth) ctx.font = font(Math.floor((px * maxWidth) / w));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

/** A faint even speckle over the whole face, so a screen reads as lit glass. */
function glow(ctx: Ctx, w: number, h: number, alpha: number) {
  rect(ctx, INK.grey, alpha, 0, 0, w, h);
}

/** The cherry (the mark from stuff/CherryOS-Icon, simplified to two fruits, stems and a leaf). */
function cherry(ctx: Ctx, ink: string, x: number, y: number, r: number) {
  disc(ctx, ink, 1, x - r * 0.95, y + r * 0.6, r);
  disc(ctx, ink, 1, x + r * 0.95, y + r * 0.6, r);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(2, r * 0.22);
  ctx.beginPath();
  ctx.moveTo(x - r * 0.9, y);
  ctx.quadraticCurveTo(x - r * 0.3, y - r * 1.6, x, y - r * 2.2);
  ctx.moveTo(x + r * 0.9, y);
  ctx.quadraticCurveTo(x + r * 0.3, y - r * 1.6, x, y - r * 2.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + r * 0.7, y - r * 2.1, r * 0.6, r * 0.28, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = ink;
  ctx.fill();
}

const DRAW: Record<DeskImage, (ctx: Ctx, w: number, h: number) => void> = {
  // tictacOS, small: a menu bar, two windows, a dock of app icons (Home v3 board, the laptop).
  desktop(ctx, w, h) {
    glow(ctx, w, h, 0.03);
    rect(ctx, INK.grey, 0.45, 0, 0, w, 10);
    rect(ctx, INK.grey, 1, 10, 3, 6, 4);
    rect(ctx, INK.grey, 0.8, w - 40, 3, 30, 4);
    // A Files window: title bar, sidebar, rows.
    outline(ctx, INK.teal, 0.9, 56, 36, 104, 84, 3);
    rect(ctx, INK.teal, 0.85, 56, 36, 104, 12);
    rect(ctx, INK.grey, 0.35, 62, 54, 26, 60);
    for (let r = 0; r < 4; r++) rect(ctx, INK.grey, 0.6, 96, 58 + r * 14, 56 - r * 6, 5);
    // A second window, filled.
    rect(ctx, INK.teal, 0.75, 186, 62, 84, 66);
    rect(ctx, INK.grey, 0.7, 194, 74, 50, 5);
    rect(ctx, INK.grey, 0.5, 194, 86, 34, 5);
    // The dock.
    rect(ctx, INK.grey, 0.28, 76, 168, 168, 22);
    for (let i = 0; i < 8; i++) {
      rect(ctx, i % 3 === 0 ? INK.amber : INK.mix, 1, 84 + i * 20, 172, 14, 14);
    }
  },
  // cherryOS lock screen: the time, a date line, the cherry, a widget (Home v3 board, the phone).
  lockscreen(ctx, w, h) {
    glow(ctx, w, h, 0.03);
    rect(ctx, INK.grey, 0.55, w / 2 - 30, 34, 60, 6);
    text(ctx, INK.grey, 1, "21:44", w / 2, 78, 52, w - 20);
    cherry(ctx, INK.grey, w / 2, 182, 12);
    rect(ctx, INK.teal, 0.9, 30, 226, w - 60, 34);
    rect(ctx, INK.grey, 0.7, w / 2 - 26, h - 14, 52, 4);
  },
  // Posters: original typographic designs from the titles (the board: "Hovering a poster").
  frantz(ctx, w, h) {
    outline(ctx, INK.mix, 0.55, 0, 0, w, h, 5);
    rect(ctx, INK.grey, 1, w / 2 - 6, 40, 12, 70);
    disc(ctx, INK.grey, 1, w / 2, 34, 9);
    rect(ctx, INK.grey, 0.9, 40, 124, w - 80, 4);
    rect(ctx, INK.grey, 0.6, 56, 136, w - 112, 3);
    rect(ctx, INK.grey, 0.4, 72, 146, w - 144, 3);
    text(ctx, INK.grey, 1, "FRANTZ", w / 2, 222, 46, w - 40);
    rect(ctx, INK.grey, 0.45, w / 2 - 34, 258, 68, 4);
  },
  modalSoul(ctx, w, h) {
    outline(ctx, INK.mix, 0.55, 0, 0, w, h, 5);
    const cx = w / 2,
      cy = 118;
    for (let ring = 0; ring < 6; ring++) {
      const r = 30 + ring * 9;
      const dots = Math.round(r * 0.9);
      for (let k = 0; k < dots; k++) {
        const a = (k / dots) * Math.PI * 2 + ring;
        disc(ctx, INK.amber, 0.9 - ring * 0.1, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.6);
      }
    }
    disc(ctx, INK.amber, 1, cx, cy, 20);
    text(ctx, INK.amber, 1, "MODAL SOUL", w / 2, 230, 34, w - 36);
    rect(ctx, INK.grey, 0.45, w / 2 - 30, 260, 60, 4);
  },
  entergalactic(ctx, w, h) {
    outline(ctx, INK.mix, 0.55, 0, 0, w, h, 5);
    disc(ctx, INK.teal, 1, w / 2, 112, 32);
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = INK.teal;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(w / 2, 112, 70, 14, -0.18, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 18; k++) {
      disc(ctx, INK.grey, 0.8, 20 + ((k * 53) % (w - 40)), 24 + ((k * 37) % 160), 1.6);
    }
    text(ctx, INK.teal, 1, "ENTERGALACTIC", w / 2, 230, 30, w - 30);
    rect(ctx, INK.grey, 0.45, w / 2 - 30, 260, 60, 4);
  },
};

type Texels = { w: number; h: number; pixel: Uint32Array; tint: Uint8Array; alpha: Uint8Array; count: number };
const cache = new Map<DeskImage, Texels>();

function texels(image: DeskImage): Texels {
  const hit = cache.get(image);
  if (hit) return hit;
  const [w, h] = SIZE[image];
  const canvas: OffscreenCanvas | HTMLCanvasElement =
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(w, h)
      : Object.assign(document.createElement("canvas"), { width: w, height: h });
  const ctx = canvas.getContext("2d", { willReadFrequently: true }) as Ctx | null;
  const out: Texels = { w, h, pixel: new Uint32Array(0), tint: new Uint8Array(0), alpha: new Uint8Array(0), count: 0 };
  if (!ctx) return out;
  // Composite each mark over the previous ones (later marks win where they overlap).
  DRAW[image](ctx, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const pixel = new Uint32Array(w * h);
  const tint = new Uint8Array(w * h);
  const alpha = new Uint8Array(w * h);
  let count = 0;
  for (let p = 0; p < w * h; p++) {
    const a = data[p * 4 + 3]!;
    if (a < 8) continue;
    const r = data[p * 4]!,
      g = data[p * 4 + 1]!,
      b = data[p * 4 + 2]!;
    pixel[count] = p;
    alpha[count] = a;
    tint[count] =
      b > r && b > g ? TINT.grey : r > 2 * g ? TINT.teal : g > 2 * r ? TINT.amber : TINT.none;
    count++;
  }
  const result = { w, h, pixel, tint, alpha, count };
  cache.set(image, result);
  return result;
}

/** The images, for the registry to draw one per idle callback before the desk is built. */
export const DESK_IMAGES: readonly DeskImage[] = [
  "desktop",
  "lockscreen",
  "frantz",
  "modalSoul",
  "entergalactic",
];

/** Draw and read one image now (cached), so buildRoom only samples. */
export function warmDeskImage(image: DeskImage): void {
  texels(image);
}

/**
 * `count` points on an image, 4 floats each: u, v (0–1, v up), tint, and the row (1/n … 1 from
 * the top, for the intro's typing). Denser where the mask is more opaque.
 */
export function sampleImage(image: DeskImage, count: number, rand: () => number): Float32Array {
  const t = texels(image);
  const out = new Float32Array(count * 4);
  if (t.count === 0) return out;
  for (let i = 0; i < count; i++) {
    let k = 0;
    // Rejection by alpha: faint marks get proportionally fewer points.
    for (let tries = 0; tries < 32; tries++) {
      k = Math.floor(rand() * t.count);
      if (rand() * 255 < t.alpha[k]!) break;
    }
    const p = t.pixel[k]!;
    const x = (p % t.w) + rand();
    const y = Math.floor(p / t.w) + rand();
    const row = Math.min(SCREEN_ROWS, Math.floor((y / t.h) * SCREEN_ROWS) + 1) / SCREEN_ROWS;
    out.set([x / t.w, 1 - y / t.h, t.tint[k]!, row], i * 4);
  }
  return out;
}
