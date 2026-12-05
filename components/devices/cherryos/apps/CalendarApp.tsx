"use client";

import { cherryCopy } from "@/content/cherryos";
import { profile } from "@/content/profile";
import { cn } from "@/lib/utils";
import { AppHeader } from "./AppHeader";
import { AppRow } from "./AppRow";
import { AppScroll } from "./AppScroll";
import { useClientValue } from "./useClientValue";

/* Calendar (R2.4 part 2; no frame on the board): this month where I am with today marked, my
   availability and when I reply. No events (they'd be made up). */

/** Today where I am, "YYYY-MM-DD". */
function todayThere(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: profile.location.timeZone }).format(new Date());
}

export function CalendarApp() {
  const t = cherryCopy.calendar;
  const today = useClientValue(todayThere);
  const [y, m, d] = today ? today.split("-").map(Number) : [0, 0, 0];
  const first = today ? new Date(Date.UTC(y!, m! - 1, 1)) : null;
  const days = first ? new Date(Date.UTC(y!, m!, 0)).getUTCDate() : 0;
  // Monday first.
  const lead = first ? (first.getUTCDay() + 6) % 7 : 0;
  const title = first
    ? new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(first)
    : t.title;

  return (
    <AppScroll>
      <AppHeader title={title} sub={profile.location.city} />
      <div className="px-4">
        <div className="cherry-group px-3 py-3">
          <div className="cherry-cal-grid text-[12px] font-semibold text-[var(--cherry-label)]">
            {t.weekdays.map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </div>
          <div className="cherry-cal-grid mt-1">
            {Array.from({ length: lead }, (_, i) => (
              <span key={`lead-${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => (
              <span
                key={i}
                aria-current={i + 1 === d ? "date" : undefined}
                className={cn("cherry-cal-cell", i + 1 === d && "cherry-cal-today")}
              >
                {i + 1}
              </span>
            ))}
          </div>
        </div>
        <div className="cherry-group mt-3">
          <AppRow label={t.availability}>
            <span className="flex items-center gap-2 text-[var(--cherry-label)]">
              {profile.availability.open ? <span className="cherry-dot" /> : null}
              {profile.availability.label}
            </span>
          </AppRow>
          <AppRow label={t.replies}>
            <span className="text-[var(--cherry-label)]">{t.repliesLine}</span>
          </AppRow>
        </div>
        <p className="cherry-app-sub mt-3 px-1">{t.noEvents}</p>
      </div>
    </AppScroll>
  );
}
