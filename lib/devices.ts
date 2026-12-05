/*
 * Opening and closing a device (R2.2). Every way in (a desk click, the hidden links, the phone
 * sheet and chips, keys 2–6) ends in a route push, or for the camera (no route) the store's
 * `device.overlay`; every way out (Esc, the shell's close button) goes through closeDevice(). Back is the browser's own. The shell, the canvas and the nav follow
 * the store's `device` (DeviceWatcher), never these calls.
 */
import { devices, type Device, type DeviceId } from "@/content/devices";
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
  const d: Device = devices[device];
  app ??= d.deskApp;
  // No route (the camera's Tony, part 3): an overlay over the desk.
  if (!d.route) {
    useStore.getState().device.setOverlay(device);
    return;
  }
  const isDefault = !app || d.apps[0]?.id === app;
  const href = isDefault || !app ? d.route : `${d.route}?app=${encodeURIComponent(app)}`;
  // At once: the shell's own open (and the canvas dimming the desk) is the transition.
  navigate(router, href, { immediate: true });
}

/**
 * The open shell's close move (R2.2 part 2): it plays the reverse and resolves when it's done.
 * Registered by DeviceShell while it's mounted and motion is allowed.
 */
type Closer = () => Promise<void>;
let closer: Closer | null = null;
let closing = false;

export function setDeviceCloser(next: Closer | null): void {
  closer = next;
}

/**
 * Put the open device down: the shell's reverse first (if it has one), then Back when the desk
 * pushed this very page (so history stays desk → device and Forward reopens it where it was), else
 * a push to the desk (a direct load, or deeper inside the device). Returns false when no device is
 * open. A second call while one is closing does nothing.
 */
export function closeDevice(router: PushRouter): boolean {
  const { id, overlay } = useStore.getState().device;
  if (!id && !overlay) return false;
  if (closing) return true;
  // An overlay (Tony) closes in place: its move, then the flag; no navigation.
  if (overlay) {
    const done = () => {
      closing = false;
      dropOverlay();
    };
    if (!closer) done();
    else {
      closing = true;
      closer().then(done, done);
    }
    return true;
  }
  const path = window.location.pathname;
  // The shell already played its close: no page exit after it.
  const animated = Boolean(closer);
  const go = () => {
    closing = false;
    // The visitor may have left during the move (Back): only navigate from the same page.
    if (window.location.pathname !== path) return;
    if (cameFromHome(path)) leaveBack({ immediate: animated });
    else navigate(router, "/", { immediate: animated });
  };
  if (!closer) {
    go();
    return true;
  }
  closing = true;
  closer().then(go, go);
  return true;
}

/** Close an overlay at once, with no move (the route changed under it, Back). */
export function dropOverlay(): void {
  useStore.getState().device.setOverlay(null);
}

/**
 * Put the open device down, then raise the camera (Tony) once the desk is back: the tictacOS
 * dock's and cherryOS's Tony icons, the lock screen's camera button.
 */
export function switchToCamera(router: PushRouter): void {
  const off = useStore.subscribe(
    (s) => s.device.id,
    (id) => {
      if (id !== null) return;
      off();
      window.setTimeout(() => openDevice(router, "camera"), 60);
    },
  );
  if (!closeDevice(router)) {
    off();
    openDevice(router, "camera");
  }
}
