"use client";

import { profile } from "@/content/profile";
import { tictacCopy } from "@/content/tictacos";
import { getYearsActive } from "@/lib/content/stats";
import { openWindow } from "./windows";
import { CherryMark } from "@/components/media/icons/CherryMark";

const a = tictacCopy.about;

/**
 * About This Cherry (R2.3, board: "About This Cherry — Skills"): the small window, filled with me.
 * Facts from content/profile.ts; the machine-spec jokes from content/tictacos.ts. "More Info…"
 * opens the Storage view (System Settings).
 */
export function AboutApp() {
  const rows: [string, string][] = [
    [a.chip, a.chipValue],
    [a.memory, a.memoryValue(getYearsActive(new Date()))],
    [a.disk, a.diskValue],
    [a.basedIn, profile.location.city],
    [a.serial, profile.degree],
  ];
  return (
    <div className="flex size-full flex-col items-center px-6 pb-5 text-center">
      <span className="mb-4">
        <span
          className="tictac-icon size-[88px]"
          style={{
            background:
              "linear-gradient(180deg, var(--tt-icon-cherry-a), var(--tt-icon-cherry-b))",
          }}
        >
          <CherryMark className="relative z-10 size-12 text-[var(--tt-white)]" />
        </span>
      </span>
      <h2 className="text-[17px] font-bold">{profile.name}</h2>
      <p className="mt-0.5 text-[11px] text-[var(--tt-ink-2)]">
        {profile.title}
      </p>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-left text-[11px]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-right text-[var(--tt-ink-2)]">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        className="tictac-control mt-4 h-6 bg-[var(--tt-control)] px-3 text-[12px] text-[var(--tt-ink)]"
        onClick={() => openWindow("settings", { pane: "storage" })}
      >
        {a.more}
      </button>
      <p className="mt-auto pt-4 text-[10px] leading-snug text-[var(--tt-ink-3)]">
        {a.legal}
        <br />
        {tictacCopy.release}
      </p>
    </div>
  );
}
