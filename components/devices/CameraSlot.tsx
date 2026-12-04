"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { useStore } from "@/lib/store";

type Overlay = ComponentType;
let loaded: Overlay | null = null;
let loading: Promise<Overlay> | null = null;

function loadOverlay(): Promise<Overlay> {
  loading ??= import("./CameraOverlay").then((m) => (loaded = m.default));
  return loading;
}

/**
 * Mount point for the camera's Tony (R2.2 part 3) in the persistent layer: an overlay with no
 * route, shown while the store's `device.overlay` is "camera" (set by openDevice, cleared by
 * closeDevice after the close move). Nothing loads until it's needed. A route change under it
 * (browser Back leaves Home) drops it at once: Tony has no history entry of its own.
 *
 * The module is loaded by hand, not with next/dynamic: a lazy component suspends, and React 19
 * holds a Suspense reveal back ~300 ms, so the eyecup started 300 ms after the canvas's dolly.
 * On Home it's fetched ahead (idle, 2 s deadline: the canvas draws every frame, so an idle moment
 * may never come); opened before that, it renders as soon as the module arrives.
 */
export function CameraSlot() {
  const open = useStore((s) => s.device.overlay === "camera");
  const pathname = usePathname();
  const [Overlay, setOverlay] = useState<Overlay | null>(() => loaded);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // lib/devices.ts dropOverlay(), inlined: importing it would put the navigation helpers into
    // every page's first-load JS for one store write.
    useStore.getState().device.setOverlay(null);
  }, [pathname]);

  useEffect(() => {
    if (Overlay || (pathname !== "/" && !open)) return;
    let live = true;
    const fetchIt = () =>
      void loadOverlay().then((C) => {
        if (live) setOverlay(() => C);
      });
    if (open || !window.requestIdleCallback) {
      const id = window.setTimeout(fetchIt, open ? 0 : 1500);
      return () => {
        live = false;
        window.clearTimeout(id);
      };
    }
    const id = window.requestIdleCallback(fetchIt, { timeout: 2000 });
    return () => {
      live = false;
      window.cancelIdleCallback(id);
    };
  }, [Overlay, open, pathname]);

  return open && Overlay ? <Overlay /> : null;
}
