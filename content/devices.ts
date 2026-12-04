/*
 * The devices on the desk and the interfaces they open (R2.2; CLAUDE.md "R2 — the desk"; the Home
 * v3 board's "What each object opens": stuff/reference/r2/R2.1-R2.7_home_05.png). Plain data plus
 * the one path → device rule, shared by the store's writer (DeviceWatcher), the canvas and the
 * inline head script (ThemeScript embeds `deviceRouteTable`), so they can't disagree.
 */

import type { AppIconId } from "./room";

export type DeviceId = "laptop" | "phone" | "camera" | "controller" | "speaker";

export type DeviceApp = { id: string; name: string };

export type Device = {
  /** The interface's name (the brand rule's names). */
  name: string;
  /** Its app icon (components/home/AppIcon.tsx). */
  icon: AppIconId;
  /** Where the desk opens it; null: an overlay with no route (the camera, R2.12). */
  route: string | null;
  /** The apps inside; the first is the default. */
  apps: readonly DeviceApp[];
};

export const devices = {
  laptop: {
    name: "tictacOS",
    icon: "tictacos",
    route: "/work",
    apps: [
      { id: "files", name: "Files" },
      { id: "orchard", name: "Orchard" },
      { id: "cherry", name: "About This Cherry" },
      { id: "terminal", name: "Terminal" },
    ],
  },
  phone: {
    name: "cherryOS",
    icon: "cherryos",
    route: "/about",
    apps: [
      { id: "contacts", name: "Contacts" },
      { id: "messages", name: "Messages" },
      { id: "photos", name: "Photos" },
    ],
  },
  camera: {
    name: "Tony",
    icon: "tony",
    route: null,
    apps: [
      { id: "photo", name: "Photo" },
      { id: "hand", name: "Hand" },
    ],
  },
  controller: {
    name: "JoyStation",
    icon: "joystation",
    route: "/arcade",
    apps: [
      { id: "home", name: "Home" },
      { id: "slice", name: "Slice" },
      { id: "stack", name: "Stack" },
      { id: "trophies", name: "Trophies" },
    ],
  },
  speaker: {
    name: "Smokify",
    icon: "smokify",
    route: "/music",
    apps: [{ id: "player", name: "Player" }],
  },
} as const satisfies Record<DeviceId, Device>;

/**
 * Route → device and app. `nested`: deeper URLs belong to it too, as the app named here
 * ("segment": the next path segment when it's one of the device's apps, as /arcade/slice).
 */
type DeviceRoute = {
  route: string;
  device: DeviceId;
  app: string;
  nested?: string;
};

export const deviceRoutes: readonly DeviceRoute[] = [
  { route: "/work", device: "laptop", app: "files", nested: "orchard" },
  { route: "/skills", device: "laptop", app: "cherry" },
  { route: "/about", device: "phone", app: "contacts" },
  { route: "/contact", device: "phone", app: "messages" },
  { route: "/arcade", device: "controller", app: "home", nested: "segment" },
  { route: "/music", device: "speaker", app: "player" },
];

/** [route, nested, device] for the head script (html[data-device] before first paint). */
export const deviceRouteTable: readonly (readonly [string, boolean, DeviceId])[] =
  deviceRoutes.map((r) => [r.route, r.nested !== undefined, r.device] as const);

const appOf = (device: DeviceId, id: string | null | undefined) =>
  id && devices[device].apps.some((a) => a.id === id) ? id : null;

/**
 * The device and app a URL opens, or null (Home, credits, terminal, dev, 404). `?app=<id>` picks
 * another of the device's apps (/work?app=terminal); an unknown id is ignored.
 */
export function deviceAt(
  path: string,
  search = "",
): { device: DeviceId; app: string } | null {
  for (const r of deviceRoutes) {
    let app: string | null = null;
    if (path === r.route) app = r.app;
    else if (r.nested && path.startsWith(r.route + "/")) {
      app =
        r.nested === "segment"
          ? (appOf(r.device, path.slice(r.route.length + 1).split("/")[0]) ?? r.app)
          : r.nested;
    }
    if (app === null) continue;
    const asked = appOf(r.device, new URLSearchParams(search).get("app"));
    return { device: r.device, app: asked ?? app };
  }
  return null;
}

/**
 * How far the desk is pulled toward the background behind an open device (uFade): the device
 * is what you're reading, the desk stays as a dim backdrop. Not for the laptop and the phone
 * (R2.2 part 2): their screens are opaque, and their own open move does the dimming (the dolly's
 * out-of-focus desk, the phone's blurred backdrop), so the canvas keeps full strength for it.
 */
export const DEVICE_FADE = 0.8;

/** The desk's fade behind each device. */
export function deskFade(device: DeviceId): number {
  return device === "laptop" || device === "phone" ? 0 : DEVICE_FADE;
}

/**
 * The laptop's dolly (R2.2): the camera stops with the screen centred, filling this share of the
 * view's width (or height, whichever limits first). The canvas and the DOM bezel both use it,
 * so the bezel lands exactly on the particle screen.
 */
export const LAPTOP_SCREEN_FILL = 0.86;

/** The shell's own strings. */
export const deviceCopy = {
  /** The close button's name (cherryOS board: "Esc · put it down"). */
  close: (name: string) => `Put ${name} down and go back to the desk`,
  closeHint: "put it down",
  /** The music placeholder until Smokify (R2.5). TODO(content): review. */
  music: {
    title: "Smokify",
    line: "The full player is on its way. Until then, M plays and pauses the music.",
    description: "What I'm listening to at this desk.",
  },
};
