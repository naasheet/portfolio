/*
 * tictacOS's apps (R2.3): each window's route, its default size and spot, and which dock icon it
 * uses. The URL follows the window you open (the board: "the URL field shows the real route");
 * apps without a page of their own (System Settings until part 3) open without one.
 */
import type { TictacAppId } from "./windows";

export type TictacIconId =
  | "files"
  | "orchard"
  | "terminal"
  | "skills"
  | "settings"
  | "cv"
  | "mail"
  | "smokify"
  | "joystation"
  | "tony"
  | "cherry"
  | "trash";

type AppSpec = {
  icon: TictacIconId;
  /** Default size in px (fitted to the desktop on smaller screens). */
  w: number;
  h: number;
  /** Default spot: fractions of the free space left / above it. */
  fx: number;
  fy: number;
  /** Fixed size (About This Cherry is a small, non-resizable window). */
  fixed?: boolean;
};

export const APPS: Record<TictacAppId, AppSpec> = {
  files: { icon: "files", w: 920, h: 560, fx: 0.3, fy: 0.25 },
  orchard: { icon: "orchard", w: 1120, h: 700, fx: 0.5, fy: 0.3 },
  about: { icon: "skills", w: 288, h: 420, fx: 0.5, fy: 0.42, fixed: true },
  settings: { icon: "settings", w: 900, h: 600, fx: 0.55, fy: 0.3 },
  terminal: { icon: "terminal", w: 720, h: 440, fx: 0.4, fy: 0.45 },
};

/** The route that shows `app` in front, or null (no page of its own). */
export function routeFor(app: TictacAppId, slug?: string): string | null {
  switch (app) {
    case "files":
      return "/work";
    case "orchard":
      return slug ? `/work/${slug}` : null;
    case "about":
      return "/skills";
    case "terminal":
      return "/work?app=terminal";
    case "settings":
      return null;
  }
}

/** The window a laptop route opens (content/devices.ts app ids → windows). */
export function windowForApp(app: string | null): TictacAppId | null {
  switch (app) {
    case "files":
      return "files";
    case "orchard":
      return "orchard";
    case "cherry":
      return "about";
    case "terminal":
      return "terminal";
    default:
      return null;
  }
}
