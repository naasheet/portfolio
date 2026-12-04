/*
 * Opening and closing a device (R2.2). Every way in (a desk click, the hidden links, the phone
 * sheet and chips, keys 2–6) ends in a route push; every way out (Esc, the shell's close button)
 * goes through closeDevice(). Back is the browser's own. The shell, the canvas and the nav follow
 * the store's `device` (DeviceWatcher), never these calls.
 */
import { devices, type DeviceId } from "@/content/devices";
import {
  cameFromHome,
  leaveBack,
  navigate,
  type PushRouter,
} from "@/lib/motion/pageTransition";
import { useStore } from "@/lib/store";

/** Open a device from the desk at its route, or at one of its apps (`?app=`). */
export function openDevice(
  router: PushRouter,
  device: DeviceId,
  app?: string,
): void {
  const d = devices[device];
  if (!d.route) return; // the camera is an overlay (R2.12)
  const isDefault = !app || d.apps[0]?.id === app;
  const href = isDefault ? d.route : `${d.route}?app=${encodeURIComponent(app)}`;
  // At once: the shell's own open (and the canvas dimming the desk) is the transition.
  navigate(router, href, { immediate: true });
}

/**
 * Put the open device down: Back when the desk pushed this very page (so history stays desk →
 * device and Forward reopens it where it was), else a push to the desk (a direct load, or deeper
 * inside the device). Returns false when no device is open.
 */
export function closeDevice(router: PushRouter): boolean {
  if (!useStore.getState().device.id) return false;
  if (cameFromHome(window.location.pathname)) leaveBack();
  else navigate(router, "/");
  return true;
}
