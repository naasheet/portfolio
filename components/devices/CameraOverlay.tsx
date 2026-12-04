"use client";

import { DeviceShell } from "./DeviceShell";
import { Viewfinder } from "./tony/Viewfinder";

/**
 * Tony over the desk (R2.2 part 3): the camera's device shell in overlay mode (no route), with the
 * placeholder viewfinder until R2.12. Loaded and mounted by CameraSlot.
 */
export default function CameraOverlay() {
  return (
    <DeviceShell device="camera" overlay>
      <Viewfinder />
    </DeviceShell>
  );
}
