"use client";

import { ExternalLink } from "lucide-react";
import { cherryCopy } from "@/content/cherryos";
import { profile } from "@/content/profile";
import { ClockText } from "../ClockText";
import { AppHeader } from "./AppHeader";
import { AppRow } from "./AppRow";
import { AppScroll } from "./AppScroll";
import { useClientValue } from "./useClientValue";

/* Indore (R2.4 part 2; no frame on the board): an original drawn map, my local time and how far
   it is from yours, and OpenStreetMap. No weather (it would be made up). */

/** How far my time is from yours: "3 h 30 min ahead of you". */
function offsetLine(): string {
  const t = cherryCopy.indore;
  const now = new Date();
  const mine = new Date(now.toLocaleString("en-US", { timeZone: profile.location.timeZone }));
  const yours = new Date(now.toLocaleString("en-US"));
  const diff = Math.round((mine.getTime() - yours.getTime()) / 60000);
  if (diff === 0) return t.same;
  const h = Math.floor(Math.abs(diff) / 60);
  const min = Math.abs(diff) % 60;
  const span = [h ? `${h} h` : "", min ? `${min} min` : ""].filter(Boolean).join(" ");
  return `${span} ${diff > 0 ? t.ahead : t.behind}`;
}

/** An original drawn map: a river, a ring road, streets, a lake, and the pin. */
function DrawnMap() {
  return (
    <svg viewBox="0 0 360 260" role="img" aria-label={cherryCopy.indore.mapLabel} className="cherry-map">
      <rect width="360" height="260" className="cherry-map-land" />
      <path d="M-10 70C60 60 90 120 160 118S260 70 370 96" className="cherry-map-river" />
      <ellipse cx="64" cy="196" rx="40" ry="22" className="cherry-map-lake" />
      <path d="M180 18C260 22 330 84 324 150S240 248 170 244 40 190 44 124 110 14 180 18Z" className="cherry-map-ring" />
      {[60, 110, 160, 210].map((y) => (
        <path key={y} d={`M20 ${y + 10}L340 ${y - 6}`} className="cherry-map-street" />
      ))}
      {[90, 150, 210, 270].map((x) => (
        <path key={x} d={`M${x} 10L${x + 18} 250`} className="cherry-map-street" />
      ))}
      <g transform="translate(188 132)">
        <circle r="26" className="cherry-map-halo" />
        <path d="M0 6C-9-4-12-9-12-14a12 12 0 0 1 24 0c0 5-3 10-12 20Z" className="cherry-map-pin" />
        <circle cy="-14" r="4.5" className="cherry-map-pin-dot" />
      </g>
    </svg>
  );
}

export function IndoreApp() {
  const t = cherryCopy.indore;
  const offset = useClientValue(offsetLine);
  return (
    <AppScroll>
      <AppHeader title={profile.location.city} sub={t.region} />
      <div className="px-4">
        <div className="cherry-group overflow-hidden">
          <DrawnMap />
        </div>
        <div className="cherry-group mt-3">
          <AppRow label={t.here}>
            <span className="text-[var(--cherry-label)]">{profile.location.city}</span>
          </AppRow>
          <AppRow label={t.localTime}>
            <span className="text-[var(--cherry-label)] tabular-nums">
              <ClockText format="time" /> {profile.location.zoneLabel}
            </span>
          </AppRow>
          <AppRow label={<span className="text-[var(--cherry-label)]">{offset}</span>} />
        </div>
        <a
          className="cherry-group cherry-row cherry-link mt-3 cherry-press"
          href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(profile.location.city)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="flex-1">{t.open}</span>
          <ExternalLink className="size-4" />
        </a>
      </div>
    </AppScroll>
  );
}
