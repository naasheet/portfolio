"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";
import "./cherryos.css";

/**
 * The phone's open move, the DOM half (R2.2 part 2, cherryOS board "Picking up the phone"): the
 * blurred desk behind it and the phone itself, a 402 × 874 screen in its frame with the Dynamic
 * Island, waking to a plain lock screen (the time and date where I am). The shell moves it from
 * the stand to the centre and, for now, on to full screen (components/devices/moves.ts); R2.4
 * keeps it in hand with cherryOS inside. Everything starts hidden.
 */
export function PhoneStage() {
  const time = useRef<HTMLParagraphElement>(null);
  const date = useRef<HTMLParagraphElement>(null);

  // Written after mount: a clock read during render breaks the prerender (cacheComponents).
  useEffect(() => {
    const now = new Date();
    const zone = profile.location.timeZone;
    if (time.current)
      time.current.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        hour: "2-digit",
        minute: "2-digit",
      }).format(now);
    if (date.current)
      date.current.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        weekday: "long",
        day: "numeric",
        month: "long",
      })
        .format(now)
        .replace(",", "");
  }, []);

  return (
    <div className="cherry-tokens">
      <div
        data-move="scrim"
        className="invisible fixed inset-0 bg-overlay-scrim/55 opacity-0 backdrop-blur-[10px]"
      />
      <div data-move="phone" className="cherry-phone invisible opacity-0">
        <div className="cherry-screen">
          <div className="cherry-island" />
          <div data-move="wake" className="cherry-lock opacity-0">
            <p ref={date} className="cherry-date" />
            <p ref={time} className="cherry-time" />
          </div>
        </div>
      </div>
    </div>
  );
}
