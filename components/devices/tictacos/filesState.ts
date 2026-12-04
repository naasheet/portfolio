/*
 * Files' state (R2.3): the view (icons or list), the place in the sidebar, and Recents. Shared by
 * the Files window and the menu bar's View and Go menus, so a tiny external store owned by the
 * device. Recents are the projects opened from Files, newest first, kept in localStorage.
 */
import { storage } from "@/lib/browser";

export type FilesPlace =
  "all" | "studies" | "side" | "recents" | `tag:${string}`;
export type FilesView = "icons" | "list";
export type FilesState = {
  view: FilesView;
  place: FilesPlace;
  recents: readonly string[];
};

const RECENTS_KEY = "tictac-recents";
const MAX_RECENTS = 8;

function readRecents(): string[] {
  try {
    const raw = storage.get(RECENTS_KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list)
      ? list.filter((s): s is string => typeof s === "string")
      : [];
  } catch {
    return [];
  }
}

let state: FilesState = { view: "icons", place: "all", recents: [] };
let loaded = false;
const listeners = new Set<() => void>();

function set(patch: Partial<FilesState>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

export function subscribeFiles(listener: () => void): () => void {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    state = { ...state, recents: readRecents() };
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getFiles = (): FilesState => state;
const serverState: FilesState = { view: "icons", place: "all", recents: [] };
export const getServerFiles = (): FilesState => serverState;

export const setFilesView = (view: FilesView) => set({ view });
export const setFilesPlace = (place: FilesPlace) => set({ place });

/** A project was opened: first in Recents. */
export function addRecent(slug: string): void {
  const recents = [slug, ...state.recents.filter((s) => s !== slug)].slice(
    0,
    MAX_RECENTS,
  );
  storage.set(RECENTS_KEY, JSON.stringify(recents));
  set({ recents });
}
