/*
 * cherryOS's apps (R2.4, the board's Home): the 12 on the grid, the four in the dock, what each one
 * does, and the routes of the ones with a page. Screens open inside the phone (growing out of their
 * icon); the rest leave it: Mail and the résumé to the browser, Smokify, Tony and JoyStation to
 * their devices on the desk.
 */
import { profile } from "@/content/profile";
import { switchToCamera } from "@/lib/devices";
import { navigate, type PushRouter } from "@/lib/motion/pageTransition";
import { getPhone, goHome, openScreen, unlockPhone, type Frame } from "./phoneState";

export type CherryAppId =
  | "contacts"
  | "messages"
  | "photos"
  | "resume"
  | "mail"
  | "indore"
  | "calendar"
  | "settings"
  | "smokify"
  | "tony"
  | "joystation"
  | "links";

/** Apps that open a screen inside the phone. */
export type CherryScreenId =
  | "contacts"
  | "messages"
  | "photos"
  | "indore"
  | "calendar"
  | "settings"
  | "links"
  | "resume";

const SCREENS: ReadonlySet<string> = new Set<CherryScreenId>([
  "contacts",
  "messages",
  "photos",
  "indore",
  "calendar",
  "settings",
  "links",
  "resume",
]);
export const isScreen = (id: string): id is CherryScreenId => SCREENS.has(id);

/** Home's grid, in the board's order, and the dock. */
export const HOME_APPS: readonly CherryAppId[] = [
  "contacts",
  "messages",
  "photos",
  "resume",
  "mail",
  "indore",
  "calendar",
  "settings",
  "smokify",
  "tony",
  "joystation",
  "links",
];
export const DOCK_APPS: readonly CherryAppId[] = ["contacts", "messages", "photos", "smokify"];

/** The URL of each screen with a page of its own; Home is `/about?app=home`. */
const ROUTES: Partial<Record<CherryScreenId | "home", string>> = {
  home: "/about?app=home",
  contacts: "/about",
  messages: "/contact",
  photos: "/about?app=photos",
};

/** The store's device.app (from the URL) → the screen it shows; undefined: not a phone app. */
export function screenForApp(app: string | null): CherryScreenId | null | undefined {
  if (app === "home") return null;
  if (app && isScreen(app)) return app;
  return undefined;
}

/** Push a screen's route quietly (the phone stays put) when it has one and isn't there yet. */
export function followRoute(router: PushRouter, screen: CherryScreenId | null): void {
  const route = ROUTES[screen ?? "home"];
  if (!route) return;
  if (route !== window.location.pathname + window.location.search)
    navigate(router, route, { quiet: true });
}

/** An element's frame inside the phone's screen, in the screen's own (unscaled) px. */
export function frameIn(screen: HTMLElement | null, el: Element | null): Frame | null {
  if (!screen || !el) return null;
  const s = screen.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = s.width / (screen.offsetWidth || s.width) || 1;
  return {
    x: (r.left - s.left) / scale,
    y: (r.top - s.top) / scale,
    w: r.width / scale,
    h: r.height / scale,
  };
}

/** Launch an app from Home, the dock or a shortcut. */
export function launch(router: PushRouter, app: CherryAppId, from?: Frame | null): void {
  // The résumé inside the phone in hand; a real phone opens the PDF itself (iOS draws only the
  // first page of a PDF in a frame).
  if (app === "resume" && window.matchMedia("(max-width: 47.99rem)").matches) {
    window.open(profile.resume, "_blank", "noopener");
    return;
  }
  if (isScreen(app)) {
    openScreen(app, from);
    followRoute(router, app);
    return;
  }
  switch (app) {
    case "mail":
      window.location.href = `mailto:${profile.email}`;
      return;
    case "smokify":
      navigate(router, "/music");
      return;
    case "joystation":
      navigate(router, "/arcade");
      return;
    case "tony":
      switchToCamera(router);
      return;
  }
}

/** Up one level: unlock the lock screen, else close the open app (Home's route follows). */
export function toHome(router: PushRouter): void {
  if (getPhone().lock === "on") {
    unlockPhone();
    return;
  }
  if (getPhone().app === null) return;
  goHome();
  followRoute(router, null);
}
