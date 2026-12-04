"use client";

import { Button } from "@/components/ui/Button";
import { BOOT_KEY } from "@/components/devices/moves";
import { storage } from "@/lib/browser";

/** /dev "Devices" (R2.2): replay tictacOS's first-visit boot on the next laptop open. */
export function DeviceSpecimen() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="secondary" onClick={() => storage.remove(BOOT_KEY)}>
        Replay the boot (next laptop open)
      </Button>
    </div>
  );
}
