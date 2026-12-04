"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useLayoutEffect } from "react";
import { deviceAt } from "@/content/devices";
import { useStore } from "@/lib/store";

/**
 * Sets the store's `device` (R2.2) from the URL, the only writer of it: the device a route opens
 * and its app (`?app=` included). It also keeps html[data-device] (set before paint by
 * ThemeScript from the same table) in step on client navigation; the CSS hides the site nav
 * while a device is open. Mounted once in the persistent layer inside a Suspense boundary
 * (useSearchParams); renders nothing.
 */
export function DeviceWatcher() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const overlay = useStore((s) => s.device.overlay);
  useLayoutEffect(() => {
    const open = deviceAt(pathname, search);
    useStore.getState().device.set(open?.device ?? null, open?.app ?? null);
  }, [pathname, search]);
  // The attribute also covers an overlay device (Tony, part 3): the nav steps aside for it too.
  useLayoutEffect(() => {
    const shown = deviceAt(pathname, search)?.device ?? overlay;
    const root = document.documentElement;
    if (shown) root.dataset.device = shown;
    else delete root.dataset.device;
  }, [pathname, search, overlay]);
  return null;
}
