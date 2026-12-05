"use client";

import type { DeviceId } from "@/content/devices";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { Island, type IslandVariant } from "../Island";

/** Where each device keeps the island from md up (Island v2 board, "In place"). */
const VARIANT: Record<DeviceId, IslandVariant> = {
  laptop: "notch",
  phone: "phone",
  camera: "top",
  controller: "top",
  speaker: "top",
};

/**
 * The island inside a device (R2.8 part 3). Each device renders `place="inside"` in its own
 * chrome (tictacOS's menu bar, cherryOS's screen, the shell's bar), and DeviceShell renders
 * `place="small"`; the width decides which one mounts, so there's only ever one island (two would
 * each close the other's card on a click). Below md (a real phone) it's alerts only, at the top
 * centre: those screens have their own status bar and no room for a live pill.
 */
export function DeviceIsland({
  device,
  place,
}: {
  device: DeviceId;
  place: "inside" | "small";
}) {
  const wide = useMediaQuery("(min-width: 48rem)");
  if (place === "inside")
    return wide ? <Island variant={VARIANT[device]} /> : null;
  if (wide) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(8px,env(safe-area-inset-top))] z-persistent flex justify-center [&>*]:pointer-events-auto">
      <Island variant="alerts" />
    </div>
  );
}
