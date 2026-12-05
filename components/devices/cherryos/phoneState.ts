/*
 * cherryOS's state (R2.4): a tiny external store owned by the device, like tictacOS's windows.
 * Shared by the lock screen, Home, the app layer, the home indicator and the keys.
 *
 * - `lock`: "on" (the lock screen), "leaving" (sliding up: Home's icons fly in), "off".
 * - `app`: the screen open over Home (null: Home). Screens with a route (Contacts /about,
 *   Messages /contact, Photos /about?app=photos) follow the URL; the rest don't change it.
 * - `notified`: the lock screen's message has slid in (900 ms after the phone is picked up).
 *
 * The origin of the next open (the tapped icon's frame, in screen px) is kept beside the state:
 * the app layer grows out of it and shrinks back into it.
 */
import type { CherryScreenId } from "./apps";

export type LockState = "on" | "leaving" | "off";
export type PhoneState = {
  lock: LockState;
  app: CherryScreenId | null;
  notified: boolean;
  /** Search's sheet is open (Home's pill, Photos' search, a pull down on Home). */
  search: boolean;
};

let state: PhoneState = { lock: "off", app: null, notified: false, search: false };
const serverState: PhoneState = state;
const listeners = new Set<() => void>();

function set(patch: Partial<PhoneState>) {
  const next = { ...state, ...patch };
  if (
    next.lock === state.lock &&
    next.app === state.app &&
    next.notified === state.notified &&
    next.search === state.search
  )
    return;
  state = next;
  for (const l of listeners) l();
}

export function subscribePhone(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getPhone = (): PhoneState => state;
export const getServerPhone = (): PhoneState => serverState;

/** Picked up from the desk (locked) or landed on directly (straight in). */
export function resetPhone(locked: boolean, app: CherryScreenId | null): void {
  origin = null;
  // Only a change of app needs keeping quiet (else the flag would mute the next real open).
  quiet = app !== state.app;
  set({ lock: locked ? "on" : "off", app, notified: false, search: false });
}

export const showNotification = () => set({ notified: true });

/** Swipe up / click: the lock slides away (the lock screen calls finishUnlock when it's gone). */
export function unlockPhone(): void {
  if (state.lock === "on") set({ lock: "leaving" });
}
export function finishUnlock(): void {
  if (state.lock === "leaving") set({ lock: "off" });
}

/** The next change is a reset: show it as it is, with no open or close move. */
let quiet = false;
export function takeQuiet(): boolean {
  const was = quiet;
  quiet = false;
  return was;
}

export type Frame = { x: number; y: number; w: number; h: number };
let origin: Frame | null = null;

/** The frame the next open grows from, taken once. */
export function takeOrigin(): Frame | null {
  const o = origin;
  origin = null;
  return o;
}

export function openScreen(app: CherryScreenId, from?: Frame | null): void {
  if (state.app === app) return;
  origin = from ?? null;
  set({ app, search: false });
}

export const goHome = () => set({ app: null });

export const openSearch = () => set({ search: true });
export const closeSearch = () => set({ search: false });
