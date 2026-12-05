"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";

type ClockFormat = "time" | "date" | "weekdayShort" | "dayOfMonth";

const OPTIONS: Record<ClockFormat, Intl.DateTimeFormatOptions> = {
  time: { hour: "2-digit", minute: "2-digit", hourCycle: "h23" },
  date: { weekday: "long", day: "numeric", month: "long" },
  weekdayShort: { weekday: "short" },
  dayOfMonth: { day: "numeric" },
};

function format(kind: ClockFormat, now: Date): string {
  const text = new Intl.DateTimeFormat("en-GB", {
    ...OPTIONS[kind],
    timeZone: profile.location.timeZone,
  }).format(now);
  if (kind === "date") return text.replace(",", "");
  if (kind === "weekdayShort") return text.toUpperCase();
  return text;
}

/**
 * The time (or date) where I am, cherryOS's status bar, lock screen, calendar and My Card
 * (R2.4). Written after mount and on each new minute straight into the node, with no React state
 * (a clock read during render breaks the prerender with cacheComponents).
 */
export function ClockText({
  format: kind,
  className,
}: {
  format: ClockFormat;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let timer = 0;
    const write = () => {
      const now = new Date();
      if (ref.current) ref.current.textContent = format(kind, now);
      timer = window.setTimeout(write, 60_000 - (now.getTime() % 60_000) + 50);
    };
    write();
    return () => window.clearTimeout(timer);
  }, [kind]);

  return <span ref={ref} className={className} />;
}
