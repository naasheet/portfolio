import { roomAmbience, roomGeometry, roomObjects, type Face } from "@/content/room";
import { MAX_PARTICLES, type Box, type ShapePoints } from "./constants";
import { sampleImage } from "./deskTextures";
import { fitTransform } from "./normalize";

/*
 * The desk (R2.1): Home's shape, built from desk.glb's nodes (fromScene), the images on its flat
 * faces (the laptop's mini desktop, the phone's lock screen, the posters: deskTextures.ts) and
 * what the model doesn't have: the ambience (desk dust, the bright front edge, the lamp's light
 * pool and cone, motes).
 *
 * Every point also gets an `aRoom` record (object, kind, tint, extra), fixed per particle index:
 * the shader reads it only while `uRoom` > 0, so other shapes behave as object −1 without any
 * per-morph upload. Both layouts (desktop and phone, under 768 px) are built from the same
 * samples in the same order and shuffled with one permutation, so a particle is the same part
 * of the same object in both, and switching layouts is a plain morph.
 */

/** `aRoom.y`. Must match the kind numbers in particles.vert.glsl. */
export const ROOM_KIND = {
  object: 0,
  /** A drawn face: a screen (its row in aRoom.w, for the intro's typing) or a poster (w 0). */
  screen: 1,
  dust: 3,
  edge: 4,
  pool: 5,
  cone: 6,
  mote: 7,
} as const;

/** `aRoom.z`: 0 the shape's own colour mix, 1 teal, 2 amber, 3 grey (white). */
const TINT = { none: 0 } as const;

/** World-unit boxes the two layouts are fitted into (the view at z = 0 is ~6.7 × 3.8 at 16:9). */
const DESKTOP_BOX: Box = { x: 5.85, y: 4, z: 4 };
const PHONE_BOX: Box = { x: 1.62, y: 4, z: 4 };

/** What the canvas needs to know about a layout, in fitted (shape) units. */
export type RoomLayout = {
  /** The desk plane's height: reflections flip about it. */
  deskY: number;
  /** Light pool: centre x, y, z and radius. */
  pool: [number, number, number, number];
  /**
   * Each object's box in shape units (hit areas), 6 floats per object in content/room.ts
   * order: min x, y, z, max x, y, z. NaN for an object the layout doesn't show.
   */
  boxes: Float32Array;
  /** The lamp's bulb, shape units: where the theme reveal starts. */
  bulb: [number, number, number];
  /**
   * The laptop's screen face (R2.2, the dolly's target), shape units: its centre and its right
   * and up edges (full length). Null on the phone layout (phones don't dolly).
   */
  screen: {
    centre: [number, number, number];
    right: [number, number, number];
    up: [number, number, number];
  } | null;
};

export type Room = {
  desktop: ShapePoints;
  phone: ShapePoints;
  /** aRoom, 4 floats per particle. */
  attr: Float32Array;
  layout: { desktop: RoomLayout; phone: RoomLayout };
};

/** The objects' share of all particles: everything the ambience doesn't take. */
const OBJECTS =
  1 - Object.values(roomAmbience).reduce((sum, s) => sum + s, 0);
const SHARE_SUM = roomObjects.reduce((sum, o) => sum + o.share, 0);

/** Points an object gets in all, and how many of them come from the model (not its face). */
function counts(share: number, faceShare: number) {
  const total = Math.round((share / SHARE_SUM) * OBJECTS * MAX_PARTICLES);
  const face = Math.round(total * faceShare);
  return { total, face, model: total - face };
}

/** How many particles each node gets from the model (faces are drawn, not sampled). */
export function roomNodeCounts(): { node: string; count: number }[] {
  return roomObjects
    .map((o) => ({ node: o.node, count: counts(o.share, o.face?.faceShare ?? 0).model }))
    .filter((c) => c.count > 0);
}

type Vec3 = readonly [number, number, number];

/** A point on a face at (u, v), lifted a little off it so it never sinks in. */
const onFace = (f: Face, u: number, v: number, lift: number): Vec3 => [
  f.origin[0] + f.right[0] * u + f.up[0] * v + f.normal[0] * lift,
  f.origin[1] + f.right[1] * u + f.up[1] * v + f.normal[1] * lift,
  f.origin[2] + f.right[2] * u + f.up[2] * v + f.normal[2] * lift,
];

/** The laptop's screen face through a layout's fit (R2.2: where the dolly ends). */
function laptopScreen(fit: {
  map: (p: Vec3) => [number, number, number];
  scale: number;
}): RoomLayout["screen"] {
  const at = roomObjects.find((o) => o.id === "laptop")?.face?.at;
  if (!at) return null;
  const mid = (a: 0 | 1 | 2) => at.origin[a] + at.right[a] / 2 + at.up[a] / 2;
  const centre: Vec3 = [mid(0), mid(1), mid(2)];
  const scaled = (v: readonly [number, number, number]): [number, number, number] => [
    v[0] * fit.scale,
    v[1] * fit.scale,
    v[2] * fit.scale,
  ];
  return { centre: fit.map(centre), right: scaled(at.right), up: scaled(at.up) };
}

export function buildRoom(nodes: Map<string, Float32Array>, rand: () => number): Room {
  const n = MAX_PARTICLES;
  const desk = new Float32Array(n * 3); // model space, desktop placement
  const phone = new Float32Array(n * 3);
  const attr = new Float32Array(n * 4);
  let i = 0;

  const put = (p: Vec3, q: Vec3, object: number, kind: number, tint: number, extra: number) => {
    desk.set(p, i * 3);
    phone.set(q, i * 3);
    attr.set([object, kind, tint, extra], i * 4);
    i++;
  };

  const g = roomGeometry;
  const rnd = (a: number, b: number) => a + rand() * (b - a);
  const phoneDust = (): Vec3 => [
    rnd(g.phoneDesk.x[0], g.phoneDesk.x[1]),
    rnd(0, 0.02),
    rnd(g.phoneDesk.z[0], g.phoneDesk.z[1]),
  ];

  // The lamp's phone placement, for the pool and cone (they move with it).
  let lampToPhone: (p: Vec3) => Vec3 = phoneDust;
  let lampScale = 1;

  roomObjects.forEach((o, index) => {
    const c = counts(o.share, o.face?.faceShare ?? 0);
    const model = nodes.get(o.node) ?? new Float32Array(0);
    if (model.length / 3 !== c.model) throw new Error(`desk: no samples for ${o.node}`);
    const face = o.face ? sampleImage(o.face.image, c.face, rand) : new Float32Array(0);
    const facePoints: Vec3[] = [];
    for (let k = 0; k < c.face; k++) {
      facePoints.push(onFace(o.face!.at, face[k * 4]!, face[k * 4 + 1]!, 0.02));
    }

    // Phone placement: about the object's footprint centre; wall objects keep their own bottom.
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    const grow = (x: number, y: number, z: number) => {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
    };
    for (let k = 0; k < model.length; k += 3) grow(model[k]!, model[k + 1]!, model[k + 2]!);
    for (const p of facePoints) grow(p[0], p[1], p[2]);
    const cx = (minX + maxX) / 2,
      cz = (minZ + maxZ) / 2;
    const place = o.phone;
    const baseY = place?.y === undefined ? 0 : minY;
    const toPhone = (p: Vec3): Vec3 =>
      place
        ? [
            place.x + (p[0] - cx) * place.scale,
            (place.y ?? 0) + (p[1] - baseY) * place.scale,
            place.z + (p[2] - cz) * place.scale,
          ]
        : phoneDust();
    if (o.id === "lamp") {
      lampToPhone = toPhone;
      lampScale = place?.scale ?? 1;
    }
    // Not on the phone desk (keyboard, mouse): its points become desk dust there (aRoom.w = 1).
    const extra = place ? 0 : 1;
    for (let k = 0; k < model.length; k += 3) {
      const p: Vec3 = [model[k]!, model[k + 1]!, model[k + 2]!];
      put(p, toPhone(p), index, ROOM_KIND.object, TINT.none, extra);
    }
    // Screens type in by row during the intro; posters are always there (row 0).
    const typed = o.face?.image === "desktop" || o.face?.image === "lockscreen";
    facePoints.forEach((p, k) => {
      put(p, toPhone(p), index, ROOM_KIND.screen, face[k * 4 + 2]!, typed ? face[k * 4 + 3]! : 0);
    });
  });

  // Ambience: everything else (the remainder, so the total is exactly MAX_PARTICLES).
  const amb = roomAmbience;
  const [edgeN, poolN, coneN, moteN] = [amb.edge, amb.pool, amb.cone, amb.motes].map((s) =>
    Math.round(s * n),
  ) as [number, number, number, number];
  const dustN = n - i - edgeN - poolN - coneN - moteN;

  for (let k = 0; k < dustN; k++) {
    const p: Vec3 = [rnd(g.desk.x[0], g.desk.x[1]), rnd(0, 0.02), rnd(g.desk.z[0], g.desk.z[1])];
    put(p, phoneDust(), -1, ROOM_KIND.dust, TINT.none, 0);
  }
  for (let k = 0; k < edgeN; k++) {
    const p: Vec3 = [rnd(g.desk.x[0], g.desk.x[1]), rnd(0, 0.03), g.desk.z[1] + rnd(-0.03, 0.03)];
    const q: Vec3 = [
      rnd(g.phoneDesk.x[0], g.phoneDesk.x[1]),
      p[1],
      g.phoneDesk.z[1] + rnd(-0.03, 0.03),
    ];
    put(p, q, -1, ROOM_KIND.edge, TINT.none, 0);
  }
  const pool = g.pool;
  // The pool and cone keep to the desk's surface on phones too (the lamp's own transform would
  // lift them with it): x and z follow the lamp, y stays on the desk.
  const flat = (p: Vec3): Vec3 => {
    const q = lampToPhone(p);
    return [q[0], p[1] * lampScale, q[2]];
  };
  for (let k = 0; k < poolN; k++) {
    // Dense in the middle, soft at the rim.
    const r = pool.radius * Math.min(1.15, Math.sqrt(-2 * Math.log(1 - rand() * 0.999)) * 0.5);
    const a = rand() * Math.PI * 2;
    const p: Vec3 = [
      pool.centre[0] + Math.cos(a) * r,
      rnd(0, 0.02),
      pool.centre[2] + Math.sin(a) * r * 0.85,
    ];
    put(p, flat(p), -1, ROOM_KIND.pool, 2, 0);
  }
  const shade = g.shade;
  for (let k = 0; k < coneN; k++) {
    const t = rand();
    const cc = [0, 1, 2].map((d) => shade.centre[d]! + (pool.centre[d]! - shade.centre[d]!) * t);
    const r = (shade.radius + (pool.radius * 0.8 - shade.radius) * t) * Math.sqrt(rand());
    const a = rand() * Math.PI * 2;
    const p: Vec3 = [cc[0]! + Math.cos(a) * r, cc[1]!, cc[2]! + Math.sin(a) * r];
    put(p, flat(p), -1, ROOM_KIND.cone, 2, 0);
  }
  for (let k = 0; k < moteN; k++) {
    const p: Vec3 = [rnd(g.desk.x[0], g.desk.x[1]), rnd(0.3, 3.2), rnd(g.desk.z[0], g.desk.z[1])];
    const q: Vec3 = [
      rnd(g.phoneDesk.x[0], g.phoneDesk.x[1]),
      p[1] * 0.6,
      rnd(g.phoneDesk.z[0], g.phoneDesk.z[1]),
    ];
    put(p, q, -1, ROOM_KIND.mote, TINT.none, 0);
  }

  // Fit each layout into its box; carry the layout's reference points through the same fit.
  const fit = (points: Float32Array, box: Box) => {
    const t = fitTransform(points, box);
    for (let k = 0; k < points.length; k += 3) {
      points[k] = (points[k]! - t.cx) * t.scale;
      points[k + 1] = (points[k + 1]! - t.cy) * t.scale;
      points[k + 2] = (points[k + 2]! - t.cz) * t.scale;
    }
    return {
      map: (p: Vec3): [number, number, number] => [
        (p[0] - t.cx) * t.scale,
        (p[1] - t.cy) * t.scale,
        (p[2] - t.cz) * t.scale,
      ],
      scale: t.scale,
    };
  };
  // The phone pool and bulb (before the phone points are fitted).
  const phonePool = flat(pool.centre);
  const phoneBulb = lampToPhone(g.bulb);
  const d = fit(desk, DESKTOP_BOX);
  const ph = fit(phone, PHONE_BOX);

  // Per-object boxes (objects and their drawn faces).
  const boxesOf = (points: Float32Array, hidden: (object: number) => boolean) => {
    const count = roomObjects.length;
    const b = new Float32Array(count * 6);
    for (let o = 0; o < count; o++) {
      b.set([Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], o * 6);
    }
    for (let k = 0; k < n; k++) {
      const o = attr[k * 4]!;
      const kind = attr[k * 4 + 1]!;
      if (o < 0 || kind > ROOM_KIND.screen) continue;
      for (let a = 0; a < 3; a++) {
        const v = points[k * 3 + a]!;
        if (v < b[o * 6 + a]!) b[o * 6 + a] = v;
        if (v > b[o * 6 + 3 + a]!) b[o * 6 + 3 + a] = v;
      }
    }
    for (let o = 0; o < count; o++) if (hidden(o)) b.fill(NaN, o * 6, o * 6 + 6);
    return b;
  };

  const dPool = d.map(pool.centre);
  const pPool = ph.map(phonePool);
  const layout = {
    desktop: {
      deskY: d.map([0, 0, 0])[1],
      pool: [dPool[0], dPool[1], dPool[2], pool.radius * d.scale] as RoomLayout["pool"],
      boxes: boxesOf(desk, () => false),
      bulb: d.map(g.bulb),
      screen: laptopScreen(d),
    },
    phone: {
      deskY: ph.map([0, 0, 0])[1],
      pool: [pPool[0], pPool[1], pPool[2], pool.radius * lampScale * ph.scale] as RoomLayout["pool"],
      boxes: boxesOf(phone, (o) => roomObjects[o]?.phone === null),
      bulb: ph.map(phoneBulb),
      screen: null,
    },
  };

  // One permutation for both layouts and the records, so any prefix (the tier's draw range)
  // covers the whole desk.
  for (let a = n - 1; a > 0; a--) {
    const b = Math.floor(rand() * (a + 1));
    for (const [arr, w] of [
      [desk, 3],
      [phone, 3],
      [attr, 4],
    ] as const) {
      for (let k = 0; k < w; k++) {
        const t = arr[a * w + k]!;
        arr[a * w + k] = arr[b * w + k]!;
        arr[b * w + k] = t;
      }
    }
  }

  return { desktop: desk, phone, attr, layout };
}
