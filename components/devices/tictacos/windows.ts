/*
 * tictacOS's window manager (R2.3): which app windows are open, their stacking order, where they
 * sit, and which one is in front. A tiny external store owned by the device (like lib/island.ts):
 * the Desktop, the menu bar and the dock read it with useSyncExternalStore. It outlives routes:
 * the laptop's layout keeps the desktop mounted, so every open window stays open while the URL
 * follows the one you open (apps.ts maps windows to routes).
 */

export type TictacAppId =
  "files" | "orchard" | "about" | "settings" | "terminal";

export type SettingsPane =
  "general" | "about" | "storage" | "appearance" | "hand" | "sound";

export type WindowState = {
  /** Open (shown), minimised (in the dock) or closed. */
  state: "open" | "minimised" | "closed";
  /** Stacking order: higher is in front. */
  z: number;
  /** Top-left corner in desktop px, or null for the app's default spot. */
  x: number | null;
  y: number | null;
  /** Filling the desktop (the green light). */
  zoomed: boolean;
  /** Orchard: the case study it shows. */
  slug?: string;
  /** Orchard: a document instead of a case study (the résumé PDF, from the dock's CV). */
  doc?: "resume";
  /** System Settings: the pane it shows. */
  pane?: SettingsPane;
};

export type Windows = Record<TictacAppId, WindowState>;

const closed = (): WindowState => ({
  state: "closed",
  z: 0,
  x: null,
  y: null,
  zoomed: false,
});

let windows: Windows = {
  files: closed(),
  orchard: closed(),
  about: closed(),
  settings: closed(),
  terminal: closed(),
};
let top = 1;
const listeners = new Set<() => void>();

function set(id: TictacAppId, patch: Partial<WindowState>) {
  windows = { ...windows, [id]: { ...windows[id], ...patch } };
  for (const l of listeners) l();
}

export function subscribeWindows(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getWindows(): Windows {
  return windows;
}

/** The window in front (open, highest z), or null when none is open. */
export function frontWindow(w: Windows = windows): TictacAppId | null {
  let best: TictacAppId | null = null;
  for (const id of Object.keys(w) as TictacAppId[]) {
    if (w[id].state !== "open") continue;
    if (!best || w[id].z > w[best].z) best = id;
  }
  return best;
}

/** Open (or bring back from the dock) and bring to the front. */
export function openWindow(
  id: TictacAppId,
  extra: Partial<WindowState> = {},
): void {
  set(id, { ...extra, state: "open", z: ++top });
}

export function focusWindow(id: TictacAppId): void {
  if (windows[id].state !== "open" || frontWindow() === id) return;
  set(id, { z: ++top });
}

export function closeWindow(id: TictacAppId): void {
  set(id, { state: "closed", zoomed: false });
}

export function minimiseWindow(id: TictacAppId): void {
  if (windows[id].state === "open") set(id, { state: "minimised" });
}

export function toggleZoom(id: TictacAppId): void {
  set(id, { zoomed: !windows[id].zoomed });
}

export function moveWindow(id: TictacAppId, x: number, y: number): void {
  set(id, { x, y });
}

/** Every window closed (Force Quit). */
export function closeAll(): void {
  for (const id of Object.keys(windows) as TictacAppId[]) closeWindow(id);
}

/** Minimised windows back on screen, in their order (Window › Bring All to Front). */
export function bringAllToFront(): void {
  for (const id of Object.keys(windows) as TictacAppId[]) {
    if (windows[id].state === "minimised") set(id, { state: "open" });
  }
}

/** Each open window's place in the stack, 0 at the back: z-indexes stay small however often
 * windows are focused (so they never climb over the menu bar or the dock). */
export function stackRanks(w: Windows): Record<TictacAppId, number> {
  const ids = (Object.keys(w) as TictacAppId[]).sort((a, b) => w[a].z - w[b].z);
  return Object.fromEntries(ids.map((id, i) => [id, i])) as Record<
    TictacAppId,
    number
  >;
}
