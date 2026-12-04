/*
 * tictacOS's notifications (R2.3, board: "Notifications"): banners that arrive top right and slide
 * out after 5 s. Smokify's now playing and the site's own alerts (the island is hidden while the
 * laptop is open, so its alerts show here) come from the Desktop; game results (R2.6) and
 * cherryOS messages (R2.4) call notify() when they exist. A tiny external store owned by the device.
 */
export type NoteApp = "smokify" | "system" | "joystation" | "messages";

export type Note = { id: number; app: NoteApp; title: string; body?: string };

/** How long a banner stays (the board: 5 s), and how many stack at once. */
export const NOTE_MS = 5000;
const MAX = 3;

let notes: readonly Note[] = [];
let nextId = 1;
const timers = new Map<number, ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function notify(note: Omit<Note, "id">): void {
  const id = nextId++;
  notes = [{ ...note, id }, ...notes].slice(0, MAX);
  timers.set(
    id,
    setTimeout(() => dismiss(id), NOTE_MS),
  );
  emit();
}

export function dismiss(id: number): void {
  clearTimeout(timers.get(id));
  timers.delete(id);
  const next = notes.filter((n) => n.id !== id);
  if (next.length === notes.length) return;
  notes = next;
  emit();
}

export function subscribeNotes(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getNotes = (): readonly Note[] => notes;
const none: readonly Note[] = [];
export const getServerNotes = (): readonly Note[] => none;
