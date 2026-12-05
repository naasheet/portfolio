/*
 * The island (2.4, reworked as Island v2 in R2.8): the centre of the nav and the site's
 * live-activity centre, like a real Dynamic Island. State lives in the store's `island` slice
 * (lib/store.ts); this module is the one way to change it (timers, the queue, pins).
 *
 *   island.push({ id, kind, view, data })   a live activity starts (or is replaced, same id)
 *   island.update(id, data)                  its live data changed (a game's score …)
 *   island.remove(id)                        it ended
 *   island.alert({ icon, text, detail })     a 2.5 s confirmation; they queue, twins merge (×2)
 *   island.expand(id) / island.collapse()    open an activity's expanded card
 *   island.pin(id)                           the visitor picked it: primary for 30 s
 *   island.cycle(±1)                         ← → on the island: the next activity becomes primary
 *
 * Ranking (Island v2 board, "Priority"): alert › game › sending › Hand mode › music › context
 * (device / route, the Now card). The first activity gets the pill, the second the circle, the
 * rest the stack. Ties go to the newest; a pin beats the ranking until it runs out. Read it with
 * `useStore((s) => s.island.…)` and `selectLive()`.
 */
import type { ComponentType } from "react";
import { useStore } from "./store";

export type ActivityKind =
  "game" | "sending" | "ar" | "music" | "now" | "device";

/** Island v2 board, "Priority". Lower wins; alerts (rank 0) aren't activities. */
export const KIND_RANK: Record<ActivityKind, number> = {
  game: 1,
  sending: 2,
  ar: 3,
  music: 4,
  now: 5,
  device: 5,
};

/** Clicking an activity (or ← →) makes it primary for this long. */
export const PIN_MS = 30_000;

/** What a view gets: the activity's own data. */
export type ActivityViewProps<D = unknown> = { data: D };

/**
 * How an activity looks in each shape (Island v2 board, "Every activity, three sizes"). The
 * feature that pushes the activity provides them, so its code loads with the feature (the
 * player only once sound is on, the AR views with the camera).
 */
export type ActivityView<D = unknown> = {
  /** The pill: leading art / icon, title, trailing live data. 48 high (42 on phones). */
  Compact: ComponentType<ActivityViewProps<D>>;
  /**
   * The pill after a 300 ms hover (R2.8 part 2, board "Mouse"): 4 px taller, the title with its
   * subtitle under it. Without it the pill doesn't change on hover.
   */
  Peek?: ComponentType<ActivityViewProps<D>>;
  /**
   * The phone's own island (R2.8 part 3): the trailing side, right of the camera (the leading
   * side is Minimal). Bars, a ring, a dot. Without it the right side stays black.
   */
  Trail?: ComponentType<ActivityViewProps<D>>;
  /** The 48 circle beside the pill. */
  Minimal: ComponentType<ActivityViewProps<D>>;
  /** The 420 card. Without it a click only pins the activity. */
  Expanded?: ComponentType<ActivityViewProps<D>>;
  /** A row in the stack: a title and a line under it. */
  Row?: ComponentType<ActivityViewProps<D>>;
  /** Screen readers: "Music playing, World's End Rhapsody". */
  label: (data: D) => string;
};

export type IslandActivity<D = unknown> = {
  id: string;
  kind: ActivityKind;
  rank: number;
  /** ms (Date.now()): ties go to the newest. */
  startedAt: number;
  /** ms; 0 = not pinned. */
  pinnedUntil: number;
  data: D;
  view: ActivityView<D>;
};

/** Icons the island can show for an alert; the component maps them to lucide icons. */
export type AlertIcon =
  | "check"
  | "info"
  | "sun"
  | "moon"
  | "volume"
  | "mute"
  | "mouse"
  | "hand"
  | "star"
  | "music"
  | "trophy"
  | "send";

/** `danger` (8.1): the camera was refused or lost (AR board, "Camera's shy?"). */
export type AlertTone = "teal" | "neutral" | "amber" | "danger";

export type IslandAlert = {
  id: number;
  icon: AlertIcon;
  tone: AlertTone;
  text: string;
  detail?: string;
  /** A short trailing figure in amber ("+180", the board's new best). */
  trail?: string;
  /** 8.1: the detail is a sentence: it wraps under the text and the alert stays 5 s. */
  long?: boolean;
  /**
   * 8.5 (AR board, "Tracking is slow" with "Turn off"): a small button in the alert. Such an
   * alert is long (5 s) and doesn't time out while the pointer or focus is on it.
   */
  action?: { label: string; onClick: () => void };
  /** The same alert came again while queued or showing: shown as ×2, ×3 (R2.8). */
  count: number;
  /** How long it shows, ms. */
  duration: number;
};

export type IslandState = {
  activities: IslandActivity[];
  /** The queue: the first one shows, the rest wait (dots). */
  alerts: IslandAlert[];
  expandedId: string | null;
};

export const ALERT_DURATION = 2500;
/** A `long` alert (8.1): a sentence to read, not a glance. */
export const LONG_ALERT_DURATION = 5000;

// --- The selector ---------------------------------------------------------------------------

export type LiveIsland = {
  primary: IslandActivity | null;
  secondary: IslandActivity | null;
  overflow: IslandActivity[];
  /** All of them in order (primary first): the stack's list and ← →. */
  ordered: IslandActivity[];
};

/** Pinned first (the latest pin), then rank, then the newest. Pure: `now` is passed in. */
export function orderActivities(
  activities: readonly IslandActivity[],
  now: number,
): IslandActivity[] {
  const pinned = (a: IslandActivity) =>
    a.pinnedUntil > now ? a.pinnedUntil : 0;
  return [...activities].sort(
    (a, b) =>
      pinned(b) - pinned(a) || a.rank - b.rank || b.startedAt - a.startedAt,
  );
}

/** The display order is kept on write: the pill, the circle and the stack are slices of it. */
export function splitLive(ordered: readonly IslandActivity[]): LiveIsland {
  return {
    primary: ordered[0] ?? null,
    secondary: ordered[1] ?? null,
    overflow: ordered.slice(2),
    ordered: [...ordered],
  };
}

export function selectLive(
  activities: readonly IslandActivity[],
  now: number,
): LiveIsland {
  const ordered = orderActivities(activities, now);
  return {
    primary: ordered[0] ?? null,
    secondary: ordered[1] ?? null,
    overflow: ordered.slice(2),
    ordered,
  };
}

/** The same alert (icon, text, detail) is merged instead of queued. */
export const sameAlert = (
  a: Pick<IslandAlert, "icon" | "text" | "detail">,
  b: Pick<IslandAlert, "icon" | "text" | "detail">,
) => a.icon === b.icon && a.text === b.text && a.detail === b.detail;

// --- State and timers -------------------------------------------------------------------------

const get = (): IslandState => useStore.getState().island;
/** Every write keeps `activities` in display order (pins, rank, newest), so readers just slice. */
const set = (partial: Partial<IslandState>) =>
  useStore.getState().island.patch(
    partial.activities
      ? {
          ...partial,
          activities: orderActivities(partial.activities, Date.now()),
        }
      : partial,
  );

let nextAlertId = 1;
/** expand(id, { focus: true }) from outside the island (5.5): the island focuses the card. */
let focusRequested = false;
/** Monotonic within a session, so two pushes in the same ms still order newest first. */
let lastStamp = 0;
let lastPin = 0;
const stamp = () => {
  lastStamp = Math.max(Date.now(), lastStamp + 1);
  return lastStamp;
};

// The head alert's timer: paused while held (hover, focus on its button), resumed with the rest.
let alertTimer: ReturnType<typeof setTimeout> | undefined;
let alertStarted = 0;
let alertLeft = 0;
let alertHeld = false;

function startAlertTimer(ms: number) {
  clearTimeout(alertTimer);
  alertLeft = ms;
  alertStarted = Date.now();
  if (alertHeld) return;
  alertTimer = setTimeout(nextAlert, ms);
}

function nextAlert() {
  clearTimeout(alertTimer);
  const [, ...rest] = get().alerts;
  set({ alerts: rest });
  alertHeld = false;
  if (rest[0]) startAlertTimer(rest[0].duration);
}

// A pin running out re-orders the island: nudge the slice when the earliest one ends.
let pinTimer: ReturnType<typeof setTimeout> | undefined;
function schedulePinExpiry() {
  clearTimeout(pinTimer);
  const now = Date.now();
  const next = get()
    .activities.map((a) => a.pinnedUntil)
    .filter((t) => t > now)
    .sort((a, b) => a - b)[0];
  if (next === undefined) return;
  pinTimer = setTimeout(
    () => {
      set({ activities: [...get().activities] });
      schedulePinExpiry();
    },
    next - now + 5,
  );
}

export const island = {
  /** Add a live activity, or replace one with the same id (keeping its start and pin). */
  push<D>(input: {
    id: string;
    kind: ActivityKind;
    data: D;
    view: ActivityView<D>;
    rank?: number;
  }): void {
    const { activities } = get();
    const old = activities.find((a) => a.id === input.id);
    const activity: IslandActivity<D> = {
      id: input.id,
      kind: input.kind,
      rank: input.rank ?? KIND_RANK[input.kind],
      startedAt: old?.startedAt ?? stamp(),
      pinnedUntil: old?.pinnedUntil ?? 0,
      data: input.data,
      view: input.view,
    };
    set({
      activities: old
        ? activities.map((a) =>
            a.id === input.id ? (activity as IslandActivity) : a,
          )
        : [...activities, activity as IslandActivity],
    });
  },
  /** New live data for an activity (no re-ordering). */
  update<D>(id: string, data: D): void {
    const { activities } = get();
    if (!activities.some((a) => a.id === id)) return;
    set({
      activities: activities.map((a) => (a.id === id ? { ...a, data } : a)),
    });
  },
  remove(id: string): void {
    const { activities, expandedId } = get();
    if (!activities.some((a) => a.id === id)) return;
    set({
      activities: activities.filter((a) => a.id !== id),
      expandedId: expandedId === id ? null : expandedId,
    });
  },
  has(id: string): boolean {
    return get().activities.some((a) => a.id === id);
  },
  /** The visitor picked it: it takes the pill for 30 s. */
  pin(id: string): void {
    // The latest pin wins, even two in the same ms.
    lastPin = Math.max(Date.now() + PIN_MS, lastPin + 1);
    const until = lastPin;
    const { activities } = get();
    if (!activities.some((a) => a.id === id)) return;
    set({
      activities: activities.map((a) =>
        a.id === id ? { ...a, pinnedUntil: until } : a,
      ),
    });
    schedulePinExpiry();
  },
  /**
   * ← → on the island: the next (or previous) activity in the ranking's own order (pins
   * ignored, so → then ← comes back) becomes primary.
   */
  cycle(step: 1 | -1): void {
    const now = Date.now();
    const { activities } = get();
    if (activities.length < 2) return;
    const primary = selectLive(activities, now).primary;
    const ring = orderActivities(
      activities.map((a) => ({ ...a, pinnedUntil: 0 })),
      now,
    );
    const at = ring.findIndex((a) => a.id === primary?.id);
    const next = ring[(at + step + ring.length) % ring.length];
    if (next) island.pin(next.id);
  },
  /**
   * Show a confirmation for 2.5 s (5 s when `long` or with an action). It waits behind any alert
   * already showing; the same alert again merges into it (×2) instead of queueing.
   */
  alert(input: {
    icon?: AlertIcon;
    tone?: AlertTone;
    text: string;
    detail?: string;
    trail?: string;
    long?: boolean;
    action?: { label: string; onClick: () => void };
  }): void {
    const long = input.long || Boolean(input.action);
    const icon = input.icon ?? "check";
    const { alerts } = get();
    const twin = alerts.findIndex((a) =>
      sameAlert(a, { icon, text: input.text, detail: input.detail }),
    );
    if (twin !== -1) {
      set({
        alerts: alerts.map((a, i) =>
          i === twin ? { ...a, count: a.count + 1 } : a,
        ),
      });
      // Showing now: it starts its time again.
      if (twin === 0) startAlertTimer(alerts[0]!.duration);
      return;
    }
    const alert: IslandAlert = {
      id: nextAlertId++,
      icon,
      tone: input.tone ?? "teal",
      text: input.text,
      detail: input.detail,
      trail: input.trail,
      long,
      action: input.action,
      count: 1,
      duration: long ? LONG_ALERT_DURATION : ALERT_DURATION,
    };
    set({ alerts: [...alerts, alert] });
    if (alerts.length === 0) startAlertTimer(alert.duration);
  },
  /** Hover or focus on the alert holds it (true); leaving gives it the rest of its time (false). */
  holdAlert(held: boolean): void {
    if (!get().alerts[0] || held === alertHeld) return;
    if (held) {
      clearTimeout(alertTimer);
      alertLeft = Math.max(0, alertLeft - (Date.now() - alertStarted));
      alertHeld = true;
    } else {
      alertHeld = false;
      // At least a moment after the pointer leaves, so it doesn't vanish under it.
      startAlertTimer(Math.max(alertLeft, 600));
    }
  },
  /** Esc on the island: the showing alert goes, the next one in the queue shows. */
  dismissAlert(): void {
    if (get().alerts[0]) nextAlert();
  },
  /** Expand an activity that has an expanded view; it's the visitor's pick, so it's pinned. */
  expand(id: string, options?: { focus?: boolean }): void {
    const activity = get().activities.find((a) => a.id === id);
    if (!activity?.view.Expanded) return;
    focusRequested = Boolean(options?.focus);
    island.pin(id);
    set({ expandedId: id });
  },
  collapse(): void {
    if (get().expandedId) set({ expandedId: null });
  },
  isExpanded(): boolean {
    return get().expandedId !== null;
  },
};

/** The Island component asks once per expand whether focus should move into the card. */
export function takeFocusRequest(): boolean {
  const asked = focusRequested;
  focusRequested = false;
  return asked;
}

/** The current alert (the head of the queue), or null. */
export const currentAlert = (s: IslandState = get()): IslandAlert | null =>
  s.alerts[0] ?? null;

/** For code outside React (tictacOS notifications, the nav's auto-hide, tests). */
export function subscribeIsland(listener: () => void): () => void {
  return useStore.subscribe((s) => s.island, listener);
}

export function getIsland(): IslandState {
  return get();
}

/** Tests: back to empty, timers cleared. */
export function resetIsland(): void {
  clearTimeout(alertTimer);
  clearTimeout(pinTimer);
  alertHeld = false;
  lastPin = 0;
  set({ activities: [], alerts: [], expandedId: null });
}
