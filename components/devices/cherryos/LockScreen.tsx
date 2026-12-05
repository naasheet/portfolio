"use client";

import { Camera, Flashlight, Pause, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { CherryMark } from "@/components/media/icons/CherryMark";
import { cherryCopy } from "@/content/cherryos";
import { profile } from "@/content/profile";
import { tracks } from "@/content/music";
import { gsap } from "@/lib/motion/gsap";
import { toggleMusic } from "@/lib/shortcuts";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { launch } from "./apps";
import { CherryIcon } from "./CherryIcon";
import { ClockText } from "./ClockText";
import {
  finishUnlock,
  getPhone,
  getServerPhone,
  subscribePhone,
  unlockPhone,
} from "./phoneState";

const t = cherryCopy.lock;

/** Past this share of the screen's height the lock resists (the board's rubber band). */
const BAND = 0.4;
/** Released past this share (or flicked up), it unlocks. */
const UNLOCK_AT = 0.18;
const FLICK = -0.6; // px per ms

function band(dy: number, h: number): number {
  const up = -dy;
  if (up <= 0) return 0;
  const limit = h * BAND;
  return -(up <= limit ? up : limit + (up - limit) * 0.35);
}

/** The now-playing widget: the track in the island (or the first), tap to play or pause. */
function NowPlaying({ still }: { still: boolean }) {
  const index = useStore((s) => s.audio.trackIndex);
  const playing = useStore((s) => s.audio.playing);
  const track = tracks[index] ?? tracks[0];
  const body = (
    <>
      <CherryIcon app="smokify" className="cherry-tile--sm" />
      <span className="min-w-0 text-left">
        <span className="block truncate text-[13px] font-semibold">
          {track?.title ?? t.nowPlaying}
        </span>
        <span className="block truncate text-[12px] opacity-75">{track?.artist}</span>
      </span>
      {still ? null : playing ? (
        <Pause className="ml-auto size-3.5 shrink-0 fill-current" />
      ) : (
        <Play className="ml-auto size-3.5 shrink-0 fill-current" />
      )}
    </>
  );
  if (still || !track) return <div className="cherry-glass cherry-widget cherry-widget--wide">{body}</div>;
  return (
    <button
      type="button"
      className="cherry-glass cherry-widget cherry-widget--wide cherry-press"
      aria-label={playing ? t.pause(track.title) : t.play(track.title)}
      onClick={toggleMusic}
    >
      {body}
    </button>
  );
}

/**
 * The lock screen (R2.4, board "Lock screen"): the date, the big rounded clock over the cherries,
 * three widgets (the time zone, now playing, the cherry), the message from me (slides in 900 ms
 * after the phone is picked up; tap opens Messages), the torch (for show) and the camera (Tony).
 *
 * Unlocking follows the finger up, rubber-banding past 40% of the screen; let go past 18% (or
 * flick) and it slides away while Home's icons fly in. A click unlocks too, and so does ↑ or the
 * hidden Unlock button for keyboards. `still`: the stage's copy for the pick-up move (no
 * interaction, no message).
 */
export function LockScreen({ still = false }: { still?: boolean }) {
  const router = useRouter();
  const phone = useSyncExternalStore(subscribePhone, getPhone, getServerPhone);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y0: number; t0: number; dy: number; moved: boolean } | null>(null);
  const lock = still ? "on" : phone.lock;
  // The torch: lights its own button, as on a phone (there's no light to switch on).
  const [torch, setTorch] = useState(false);

  // Leaving: slide up from wherever the finger left it, then hand over to Home.
  useEffect(() => {
    const el = root.current;
    if (still || lock !== "leaving" || !el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tween = reduced
      ? gsap.to(el, { opacity: 0, duration: 0.2, onComplete: finishUnlock })
      : gsap.to(el, {
          y: -el.offsetHeight,
          opacity: 0.4,
          duration: 0.38,
          ease: "power3.out",
          onComplete: finishUnlock,
        });
    return () => {
      tween.kill();
    };
  }, [lock, still]);

  // The message slides in.
  const note = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = note.current;
    if (still || !phone.notified || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(el, { opacity: 1 });
      return;
    }
    const tween = gsap.fromTo(
      el,
      { y: 40, scale: 0.94, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.3)" },
    );
    return () => {
      tween.kill();
    };
  }, [phone.notified, still]);

  if (lock === "off") return null;

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (still || lock !== "on" || e.button !== 0) return;
    if ((e.target as Element).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y0: e.clientY, t0: e.timeStamp, dy: 0, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = root.current;
    if (!d || !el) return;
    // Screen px: the phone in hand is scaled.
    const scale = el.getBoundingClientRect().height / el.offsetHeight || 1;
    d.dy = (e.clientY - d.y0) / scale;
    if (Math.abs(d.dy) > 6) d.moved = true;
    gsap.set(el, { y: band(d.dy, el.offsetHeight) });
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = root.current;
    drag.current = null;
    if (!d || !el) return;
    const v = d.dy / Math.max(1, e.timeStamp - d.t0);
    if (!d.moved || -d.dy > el.offsetHeight * UNLOCK_AT || v < FLICK) unlockPhone();
    else gsap.to(el, { y: 0, duration: 0.35, ease: "back.out(1.6)" });
  };

  const Btn = still ? "div" : "button";
  return (
    <div
      ref={root}
      className={cn("cherry-lock", !still && "touch-none")}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {still ? null : (
        <button type="button" className="sr-only" onClick={unlockPhone}>
          {t.unlock}
        </button>
      )}
      <ClockText format="date" className="cherry-lock-date" />
      <ClockText format="time" className="cherry-lock-time" />
      <div className="cherry-widgets">
        <div className="cherry-glass cherry-widget cherry-widget--square">
          <span className="text-[19px] font-semibold">{profile.location.zoneLabel}</span>
          <span className="text-[11px] opacity-75">{profile.location.city}</span>
        </div>
        <NowPlaying still={still} />
        <div aria-hidden className="cherry-glass cherry-widget cherry-widget--square">
          <CherryMark className="size-6" />
        </div>
      </div>

      {still ? null : (
        <button
          ref={note}
          type="button"
          aria-label={t.notification.label}
          className={cn("cherry-glass cherry-note cherry-press", !phone.notified && "invisible")}
          onClick={() => {
            unlockPhone();
            launch(router, "messages");
          }}
        >
          <CherryIcon app="messages" className="cherry-tile--note" />
          <span className="min-w-0 flex-1 text-left">
            <span className="flex items-baseline justify-between gap-2">
              <span className="text-[15px] font-semibold">{t.notification.from}</span>
              <span className="text-[13px] opacity-60">{t.notification.when}</span>
            </span>
            <span className="block text-[15px] leading-snug">{t.notification.body}</span>
          </span>
        </button>
      )}

      {still ? (
        <div className="cherry-glass cherry-round cherry-round--left">
          <Flashlight className="size-5" />
        </div>
      ) : (
        <button
          type="button"
          aria-label={t.torch}
          aria-pressed={torch}
          className="cherry-glass cherry-round cherry-round--left cherry-press"
          onClick={() => setTorch((on) => !on)}
        >
          <Flashlight className="size-5" />
        </button>
      )}
      <Btn
        {...(still
          ? {}
          : { type: "button" as const, "aria-label": t.camera, onClick: () => launch(router, "tony") })}
        className="cherry-glass cherry-round cherry-round--right cherry-press"
      >
        <Camera className="size-5" />
      </Btn>
    </div>
  );
}
