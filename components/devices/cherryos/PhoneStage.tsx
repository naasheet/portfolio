"use client";

import { cn } from "@/lib/utils";
import { sfRounded } from "./fonts";
import { LockScreen } from "./LockScreen";
import { StatusBar } from "./StatusBar";
import { Wallpaper } from "./Wallpaper";
import "./cherryos.css";

/**
 * The phone's pick-up move, the DOM half (R2.2 part 2; cherryOS board "Picking up the phone"): the
 * blurred desk behind it and a still copy of the phone, a 402 × 874 screen in its frame with the
 * Dynamic Island, waking at 700 ms to the lock screen. The shell flies it from the stand to the
 * hand (components/devices/moves.ts); at the wake the live cherryOS phone (CherryOS.tsx) fades in
 * over it in the same place, and on close it fades back off it. Everything starts hidden.
 */
export function PhoneStage() {
  return (
    <div className={cn("cherry-tokens", sfRounded.variable)}>
      <div
        data-move="scrim"
        className="invisible fixed inset-0 bg-overlay-scrim/55 opacity-0 backdrop-blur-[10px]"
      />
      <div data-move="phone" className="cherry-phone invisible opacity-0">
        <div className="cherry-screen">
          <div data-move="wake" className="absolute inset-0 opacity-0">
            <Wallpaper />
            <LockScreen still />
            <StatusBar />
          </div>
          <div className="cherry-island" />
        </div>
      </div>
    </div>
  );
}
