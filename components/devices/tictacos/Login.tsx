"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { CherryMark } from "@/components/media/icons/CherryMark";
import { profile } from "@/content/profile";
import { tictacCopy } from "@/content/tictacos";
import { gsap } from "@/lib/motion/gsap";

const l = tictacCopy.login;

/**
 * The login screen (R2.3; tictacOS board "4 · Login · 1900–2400 ms"): the date and a big clock over
 * the blurred wallpaper, my avatar and name, a "Press Return" field and "Guest login · no
 * password". It logs in as Guest by itself after `delayMs` (the board: 500 ms); Return, Enter or a
 * click skips. The time is written after mount (a clock read in render breaks the prerender).
 */
export function Login({
  delayMs,
  onDone,
}: {
  delayMs: number;
  onDone: () => void;
}) {
  const date = useRef<HTMLParagraphElement>(null);
  const time = useRef<HTMLParagraphElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const now = new Date();
    const zone = profile.location.timeZone;
    if (date.current)
      date.current.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        weekday: "long",
        day: "numeric",
        month: "long",
      })
        .format(now)
        .replace(",", "");
    if (time.current)
      time.current.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(now);
    const timer = window.setTimeout(() => done.current(), delayMs);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        done.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [delayMs]);

  return (
    <div
      className="absolute inset-0 z-[1003] flex flex-col items-center justify-between py-[9vh] text-[var(--tt-white)] backdrop-blur-[30px]"
      onClick={() => done.current()}
    >
      <div className="text-center">
        <p
          ref={date}
          className="text-[17px] font-semibold opacity-90"
          suppressHydrationWarning
        />
        <p
          ref={time}
          className="text-[96px] leading-none font-bold tracking-[-0.03em] tabular-nums"
          suppressHydrationWarning
        />
      </div>
      <div className="flex flex-col items-center gap-2.5">
        <span aria-hidden className="tictac-avatar size-16 rounded-full" />
        <p className="text-[13px] font-semibold">{profile.name}</p>
        <button
          type="button"
          aria-label={l.enter}
          className="tictac-field flex h-7 w-44 items-center justify-between rounded-full pr-1 pl-3 text-[11px] text-[var(--tt-white-70)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-white-70)]"
          onClick={() => done.current()}
        >
          {l.hint}
          <ArrowRight className="size-4 rounded-full bg-[var(--tt-white-25)] p-0.5" />
        </button>
        <p className="text-[10px] text-[var(--tt-white-55)]">{l.guest}</p>
      </div>
    </div>
  );
}

/**
 * The boot for Restart (R2.3, board: "Restart replays the boot"): black, the cherry and a thin bar
 * filling over 1.05 s, the same as the laptop's first-visit boot (tictacos.css .tictac-boot).
 */
export function Boot({ onDone }: { onDone: () => void }) {
  const bar = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const tween = gsap.fromTo(
      bar.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 1.05,
        ease: "power1.inOut",
        onComplete: () => done.current(),
      },
    );
    return () => {
      tween.kill();
    };
  }, []);
  return (
    <div className="tictac-tokens absolute inset-0 z-[1004]">
      <div className="tictac-boot">
        <CherryMark className="size-14" />
        <div className="tictac-track">
          <div ref={bar} className="tictac-fill" />
        </div>
      </div>
    </div>
  );
}
