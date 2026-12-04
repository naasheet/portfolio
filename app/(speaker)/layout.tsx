import type { ReactNode } from "react";
import { DeviceShell } from "@/components/devices/DeviceShell";

/** Every route of the speaker mounts into its device shell (R2.2); the shell stays across them. */
export default function Layout({ children }: { children: ReactNode }) {
  return <DeviceShell device="speaker">{children}</DeviceShell>;
}
