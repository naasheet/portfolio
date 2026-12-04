/*
 * tictacOS's actions shared by the menu bar, the dock and the keyboard (R2.3): open an app (its
 * window, and the URL when it has a page), minimise the front window into the dock, and the dock's
 * links out to the other devices.
 */
import { projects } from "@/content/projects";
import { closeDevice, openDevice } from "@/lib/devices";
import { navigate, type PushRouter } from "@/lib/motion/pageTransition";
import { useStore } from "@/lib/store";
import { routeFor } from "./apps";
import { setGenieTarget } from "./Window";
import {
  frontWindow,
  getWindows,
  minimiseWindow,
  openWindow,
  type TictacAppId,
} from "./windows";

/**
 * Open (or bring forward) an app's window. With a page of its own, the URL follows (a quiet push:
 * the desktop stays put, no page transition); the route then opens the window (Desktop's route
 * effect). Orchard with nothing open shows the first case study.
 */
export function openApp(
  router: PushRouter,
  app: TictacAppId,
  slug?: string,
): void {
  const current = getWindows()[app];
  const show =
    app === "orchard"
      ? (slug ?? current.slug ?? projects.find((p) => p.hasCaseStudy)?.slug)
      : undefined;
  const route = routeFor(app, show);
  openWindow(app, show ? { slug: show, doc: undefined } : {});
  if (route && route !== window.location.pathname + window.location.search)
    navigate(router, route, { quiet: true });
}

/** Minimise the front window into its dock icon (⌘M, Window › Minimise). */
export function minimiseFront(): void {
  const id = frontWindow();
  if (!id) return;
  setGenieTarget(id, document.querySelector(`[data-window="${id}"]`));
  minimiseWindow(id);
}

/** The dock's other icons: the résumé, and the other devices on the desk. */
export function openOutside(
  router: PushRouter,
  what: "cv" | "mail" | "smokify" | "joystation" | "tony",
) {
  switch (what) {
    case "cv":
      // The résumé PDF in Orchard (no route of its own: the URL stays).
      openWindow("orchard", { doc: "resume" });
      return;
    case "mail":
      navigate(router, "/contact");
      return;
    case "smokify":
      navigate(router, "/music");
      return;
    case "joystation":
      navigate(router, "/arcade");
      return;
    case "tony": {
      // Put the laptop down, then raise the camera once the desk is back.
      const off = useStore.subscribe(
        (s) => s.device.id,
        (id) => {
          if (id !== null) return;
          off();
          window.setTimeout(() => openDevice(router, "camera"), 60);
        },
      );
      closeDevice(router);
      return;
    }
  }
}
