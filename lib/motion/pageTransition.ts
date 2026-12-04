/*
 * Page transitions (2.5). `navigate()` plays the exit (app/template.tsx animates while
 * `leaving` is true) and pushes the route after 300 ms; under reduced motion it pushes at once.
 * `navigate()` also marks the navigation as a push. A route that mounts without that mark is
 * Back / Forward, so it restores its scroll position instead of starting at the top
 * (lib/motion/scrollMemory.ts). (A popstate flag doesn't work: React 19 renders a traversal
 * synchronously before any popstate listener of ours runs.) So every in-site navigation must
 * go through TransitionLink or navigate(), never a bare next/link or router.push.
 */
import { deviceAt } from "@/content/devices";
import { rememberScroll, setScrollPath } from "./scrollMemory";

export const PAGE_EXIT_MS = 300;

export type PushRouter = {
  push: (href: string, options?: { scroll?: boolean }) => void;
};

let leaving = false;
let pushing = false;
let pending: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function setLeaving(next: boolean) {
  if (leaving === next) return;
  leaving = next;
  for (const l of listeners) l();
}

// Back / Forward during an exit cancels the pending push.
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    clearTimeout(pending);
    pushing = false;
    setLeaving(false);
  });
}

export function subscribeLeaving(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isLeaving(): boolean {
  return leaving;
}

/** Called by the new page's template as it mounts. */
export function endLeaving(): void {
  setLeaving(false);
}

/** Called once by each newly mounted route: true if navigate() pushed it, false for Back / Forward. */
export function takePushed(): boolean {
  const pushed = pushing;
  pushing = false;
  return pushed;
}

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
 * Shared-element navigation (4.5). A project card's cover and the case study's hero are wrapped
 * in React's <ViewTransition name="cover-<slug>" share="morph" default="none">: when a navigation
 * (a React transition) swaps one for the other, React runs a View Transition at commit and the
 * browser morphs the cover into the hero (Back runs it in reverse). React applies the names only
 * during that transition, so they never interfere with R.5's theme reveal. For such a
 * navigation, `navigate()` skips the 2.5 exit fade and the template skips its enter fade: the
 * View Transition (with the root crossfade) is the animation.
 */
let sharedNav = false;

/** The shared name of a project's cover: on its Work card, its hero and the prev / next cards. */
export const coverTransitionName = (slug: string) => `cover-${slug}`;

const supportsViewTransitions = () =>
  typeof (document as Document & { startViewTransition?: unknown })
    .startViewTransition === "function";

/** Called once by each newly mounted route: true if it was opened as a shared-element navigation. */
export function takeSharedNav(): boolean {
  const was = sharedNav;
  sharedNav = false;
  return was;
}

/**
 * Leave the current page with the exit animation, then push `href`. Next's own scroll handling
 * is off (`scroll: false`): the template decides where the new page starts. `immediate` pushes
 * at once with no exit (opening a page from the particle room, R.4: the canvas's morph is the
 * transition). `shared` (4.5): where the View Transitions API exists and motion is allowed, push
 * at once and let the <ViewTransition> pair morph instead of the exit / enter fade.
 */
/**
 * The path the desk (Home) last pushed (R2.2), or null once any other page pushes. Closing a
 * device on exactly that path goes Back to the desk instead of pushing it again, so the history
 * stays desk → device, as when the terminal page returns (6.6).
 */
let homeEntry: string | null = null;

/**
 * R2.2 part 2: the push now in flight opens a device from the desk (with motion allowed). The new
 * page's DeviceShell plays its open move instead of the template's enter fade: the shell peeks at
 * this in its layout effect, and the template (whose layout effect runs after its children's)
 * takes it and skips its own enter.
 */
let deskOpen = false;

export function peekDeskOpen(): boolean {
  return deskOpen;
}

export function takeDeskOpen(): boolean {
  const was = deskOpen;
  deskOpen = false;
  return was;
}

/**
 * R2.3: a push inside a device that keeps the page where it is (tictacOS opening a window changes
 * the URL, but the desktop stays): no exit, no enter, no scroll placement. The template takes it.
 */
let quietNav = false;

export function takeQuietNav(): boolean {
  const was = quietNav;
  quietNav = false;
  return was;
}

/** True when `path` was pushed straight from the desk. */
export function cameFromHome(path: string): boolean {
  return homeEntry === path;
}

/**
 * The exit, then Back (R2.2: closing a device the desk opened). `immediate` (the shell already
 * played its own close) or reduced motion: Back at once.
 */
export function leaveBack({ immediate = false }: { immediate?: boolean } = {}): void {
  if (leaving) return;
  rememberScroll(window.location.pathname, window.scrollY);
  setScrollPath(window.location.pathname);
  homeEntry = null;
  if (immediate || prefersReducedMotion()) {
    window.history.back();
    return;
  }
  setLeaving(true);
  pending = setTimeout(() => window.history.back(), PAGE_EXIT_MS);
}

export function navigate(
  router: PushRouter,
  href: string,
  {
    immediate = false,
    shared = false,
    quiet = false,
  }: { immediate?: boolean; shared?: boolean; quiet?: boolean } = {},
): void {
  if (leaving) return;
  if (quiet) {
    quietNav = true;
    pushing = true;
    homeEntry = null;
    router.push(href, { scroll: false });
    return;
  }
  const target = new URL(href, window.location.href);
  const fromHome = window.location.pathname === "/";
  homeEntry = fromHome ? target.pathname : null;
  // From the desk into a device: push at once; the shell's open move is the transition.
  if (fromHome && deviceAt(target.pathname) && !prefersReducedMotion()) {
    deskOpen = true;
    immediate = true;
  }
  rememberScroll(window.location.pathname, window.scrollY);
  // Until the next page takes over, nothing files positions (the exit doesn't scroll).
  setScrollPath(window.location.pathname);
  const push = () => {
    pushing = true;
    router.push(href, { scroll: false });
  };
  if (immediate || prefersReducedMotion()) {
    push();
    return;
  }
  if (shared && supportsViewTransitions()) {
    sharedNav = true;
    push();
    return;
  }
  setLeaving(true);
  pending = setTimeout(push, PAGE_EXIT_MS);
}
