/*
 * The desk on Home (R2.1, Home v3 board: stuff/reference/r2/R2.1-R2.7_home_*). One entry per
 * node in public/models/desk.glb, in a fixed order: an object's index here is its `aObject` id
 * (0–12) in the canvas (`aRoom.x`). Shares are of all the particles; with the ambience they add
 * up to 1.
 *
 * Geometry numbers are in the model's own units (Y up, the desk at y = 0, about 13 × 5.7, the
 * wall at z ≈ −2.6); canvas/shapes/room.ts fits the whole desk into the view afterwards.
 */
import type { PageId } from "./chapters";

export type RoomObjectId =
  | "laptop"
  | "lamp"
  | "speaker"
  | "camera"
  | "controller"
  | "phone"
  | "can"
  | "keyboard"
  | "mouse"
  | "poster1"
  | "poster2"
  | "poster3"
  | "plant";

/**
 * What clicking the object does: a page (until each device's interface exists, R2.2+), or an
 * in-place action. `none`: decorative (the mouse; the posters until their cards, R2.5).
 */
export type RoomOpens =
  | { kind: "page"; page: PageId }
  | { kind: "music" | "theme" | "now" | "plant" | "hand" | "terminal" | "none" };

/** The faint label at rest: its prefix ("03·04", "T", "H"; "" for none) and where it sits. */
export type RoomTag = { prefix: string; place: "above" | "below" | "right" };

/**
 * Where an object stands in the phone layout: its centre on the desk (x, z), a scale, and for
 * objects on the wall the height its bottom sits at (`y`; default: on the desk).
 */
export type PhonePlace = { x: number; z: number; scale: number; y?: number };

/** A flat face drawn from an image (R2.1): bottom-left corner, the right and up edges. */
export type Face = {
  origin: readonly [number, number, number];
  right: readonly [number, number, number];
  up: readonly [number, number, number];
  /** Unit normal, out of the face: the drawn points sit a little in front of it. */
  normal: readonly [number, number, number];
};

export type RoomObject = {
  id: RoomObjectId;
  /** The node's name in desk.glb. */
  node: string;
  /** The interface it opens (or what it is); null: no label (the plant, the mouse). */
  label: string | null;
  /** How the tag reads and where it sits (null: no tag). */
  tag: RoomTag | null;
  /** The thing itself, for "Or tap the phone again" on phones. */
  noun: string;
  /** For objects that don't open a page: one line on the hover card and phone sheet. */
  action: string | null;
  opens: RoomOpens;
  /** Other pages that belong to this device (the focus morph runs from it for them too). */
  alsoPages?: readonly PageId[];
  /** Its keyboard shortcut, if any. */
  key: string | null;
  /** Share of all the particles (0–1), its image face included. */
  share: number;
  /**
   * An image drawn on a face (deskTextures.ts): the laptop's mini desktop, the phone's lock
   * screen, each poster. `faceShare` of the object's points form the image; the rest are
   * sampled from the model (all of a poster is image: its node is a bare quad).
   */
  face?: { image: DeskImage; at: Face; faceShare: number };
  /** Phone layout (under 768 px); null = not on the phone desk (its points become dust). */
  phone: PhonePlace | null;
};

/** The images drawn in canvas/shapes/deskTextures.ts. */
export type DeskImage = "desktop" | "lockscreen" | "frantz" | "modalSoul" | "entergalactic";

/** The three posters: their quads in desk.glb (front face at z = −2.58). */
const poster = (x0: number, x1: number, y0: number, y1: number): Face => ({
  origin: [x0, y0, -2.575],
  right: [x1 - x0, 0, 0],
  up: [0, y1 - y0, 0],
  normal: [0, 0, 1],
});

export const roomObjects: readonly RoomObject[] = [
  {
    id: "laptop",
    node: "laptop",
    label: "tictacOS",
    tag: { prefix: "03·04", place: "below" },
    noun: "the laptop",
    action: null,
    opens: { kind: "page", page: "work" },
    alsoPages: ["skills"],
    key: "3",
    share: 0.17,
    // The screen insert (normal 0, 0.14, 0.99): x −3.0…−0.1, y 1.019…2.802.
    face: {
      image: "desktop",
      faceShare: 0.45,
      at: {
        origin: [-3.0, 1.019, -1.735],
        right: [2.9, 0, 0],
        up: [0, 1.783, -0.251],
        normal: [0, 0.14, 0.99],
      },
    },
    phone: { x: -0.7, z: -0.9, scale: 0.82 },
  },
  {
    id: "lamp",
    node: "lamp",
    label: "Lights",
    tag: { prefix: "T", place: "right" },
    noun: "the lamp",
    action: "Switches the lights: dark or light theme.",
    opens: { kind: "theme" },
    key: "T",
    share: 0.07,
    phone: { x: 2.05, z: -1.1, scale: 0.58 },
  },
  {
    id: "speaker",
    node: "speaker",
    label: "Smokify",
    tag: { prefix: "", place: "below" },
    noun: "the speaker",
    action: "What I'm listening to. Plays in the island.",
    opens: { kind: "music" },
    key: null,
    share: 0.06,
    phone: { x: -0.35, z: 1.25, scale: 0.72 },
  },
  {
    id: "camera",
    node: "camera",
    label: "Tony",
    tag: { prefix: "H", place: "below" },
    noun: "the camera",
    action: "Viewfinder starts Hand mode.",
    opens: { kind: "hand" },
    key: "H",
    share: 0.05,
    phone: { x: 1.6, z: 1.3, scale: 0.85 },
  },
  {
    id: "controller",
    node: "controller",
    label: "JoyStation",
    tag: { prefix: "05", place: "below" },
    noun: "the controller",
    action: null,
    opens: { kind: "page", page: "arcade" },
    key: "5",
    share: 0.07,
    phone: { x: 1.75, z: 2.95, scale: 0.72 },
  },
  {
    id: "phone",
    node: "phone",
    label: "cherryOS",
    tag: { prefix: "02·06", place: "below" },
    noun: "the phone",
    action: null,
    opens: { kind: "page", page: "about" },
    alsoPages: ["contact"],
    key: "2",
    share: 0.06,
    // The front face (normal 0, 0.24, 0.97), inset a little from the body's edge.
    face: {
      image: "lockscreen",
      faceShare: 0.55,
      at: {
        origin: [-4.54, 0.27, 0.11],
        right: [0.78, 0, 0],
        up: [0, 1.55, -0.384],
        normal: [0, 0.24, 0.97],
      },
    },
    phone: { x: -2.3, z: 1.2, scale: 0.85 },
  },
  {
    id: "can",
    node: "can",
    label: "Now",
    tag: { prefix: "·", place: "below" },
    noun: "the can",
    action: "What I'm working on right now.",
    opens: { kind: "now" },
    key: null,
    share: 0.025,
    phone: { x: -2.35, z: 2.95, scale: 0.95 },
  },
  {
    id: "keyboard",
    node: "keyboard",
    label: "Terminal",
    tag: null,
    noun: "the keyboard",
    action: "Opens the Terminal.",
    opens: { kind: "terminal" },
    key: "`",
    share: 0.045,
    phone: null,
  },
  {
    id: "mouse",
    node: "mouse",
    label: null,
    tag: null,
    noun: "the mouse",
    action: null,
    opens: { kind: "none" },
    key: null,
    share: 0.01,
    phone: null,
  },
  {
    id: "poster1",
    node: "poster1",
    label: "Frantz",
    tag: { prefix: "", place: "below" },
    noun: "the poster",
    action: null,
    opens: { kind: "none" },
    key: null,
    share: 0.03,
    face: { image: "frantz", faceShare: 1, at: poster(1.67, 2.83, 3.95, 5.55) },
    phone: { x: -0.55, z: -2.6, scale: 0.85, y: 2.75 },
  },
  {
    id: "poster2",
    node: "poster2",
    label: "Modal Soul",
    tag: { prefix: "", place: "below" },
    noun: "the poster",
    action: null,
    opens: { kind: "none" },
    key: null,
    share: 0.03,
    face: { image: "modalSoul", faceShare: 1, at: poster(3.08, 4.22, 4.09, 5.69) },
    phone: { x: 0.75, z: -2.6, scale: 0.85, y: 2.75 },
  },
  {
    id: "poster3",
    node: "poster3",
    label: "Entergalactic",
    tag: { prefix: "", place: "below" },
    noun: "the poster",
    action: null,
    opens: { kind: "none" },
    key: null,
    share: 0.03,
    face: { image: "entergalactic", faceShare: 1, at: poster(4.47, 5.63, 3.95, 5.55) },
    phone: { x: 2.05, z: -2.6, scale: 0.85, y: 2.75 },
  },
  {
    id: "plant",
    node: "plant",
    label: null,
    tag: null,
    noun: "the ivy",
    action: null,
    opens: { kind: "plant" },
    key: null,
    share: 0.1,
    phone: { x: -2.2, z: -2.6, scale: 0.5, y: 2.6 },
  },
];

/**
 * Everything that isn't an object: 25% of the particles (desk dust, the bright front edge,
 * the lamp's light pool and cone, floating motes). Shares are of all the particles.
 */
export const roomAmbience = {
  dust: 0.15,
  edge: 0.025,
  pool: 0.045,
  cone: 0.02,
  motes: 0.01,
} as const;

/** Model-space geometry the ambience is built around. */
export const roomGeometry = {
  /** The desk surface (x and z ranges), at y = 0; the front edge is its +z side. */
  desk: { x: [-6.1, 6.7], z: [-2.5, 3.1] },
  /** Phone desk (two rows and the edge), at y = 0. */
  phoneDesk: { x: [-3, 3], z: [-2.5, 3.7] },
  /**
   * The light pool on the desk under the lamp's head (between the laptop and the speaker), and
   * the shade's mouth above it.
   */
  pool: { centre: [1.45, 0, -1.0], radius: 1.25 },
  shade: { centre: [1.75, 2.85, -1.65], radius: 0.32 },
  /** The bulb inside the shade: where the theme reveal starts. */
  bulb: [1.8, 3.0, -1.65],
} as const;

/**
 * Tab order through the desk: left to right on screen. Not the plant (a secret), the mouse or
 * the posters (decorative until their cards).
 */
export const roomTabOrder: readonly RoomObjectId[] = [
  "can",
  "phone",
  "laptop",
  "keyboard",
  "speaker",
  "lamp",
  "camera",
  "controller",
];

/** The object that opens `page` (or holds it: the laptop has Skills too), if any. */
export function roomObjectForPage(page: string): RoomObject | undefined {
  return roomObjects.find(
    (o) =>
      (o.opens.kind === "page" && o.opens.page === page) ||
      o.alsoPages?.some((p) => p === page),
  );
}
