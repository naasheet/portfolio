"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * cherryOS's wallpaper (R2.4, original): two glossy cherries on one stem with a leaf, over a deep
 * red glow. Drawn in SVG with cherryOS's tokens (cherryos.css), anchored to the bottom so taller
 * real phones only add sky. Home lays a blurred glow over it (the board's Home has no cherries
 * in view); `home` fades that in.
 */
export function Wallpaper({ home = false }: { home?: boolean }) {
  // Unique gradient ids: the stage's still phone draws this too, and a gradient whose first
  // copy sits in a hidden subtree doesn't paint.
  const uid = useId().replace(/:/g, "");
  const sky = `${uid}-sky`;
  const fruit = `${uid}-fruit`;
  const shine = `${uid}-shine`;
  return (
    <div aria-hidden className="cherry-wall">
      <svg
        viewBox="0 0 402 874"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full"
      >
        <defs>
          <radialGradient id={sky} cx="50%" cy="62%" r="70%">
            <stop offset="0%" className="cherry-stop-sky-hi" />
            <stop offset="48%" className="cherry-stop-sky-mid" />
            <stop offset="100%" className="cherry-stop-sky-lo" />
          </radialGradient>
          <radialGradient id={fruit} cx="34%" cy="30%" r="72%">
            <stop offset="0%" className="cherry-stop-fruit-hi" />
            <stop offset="45%" className="cherry-stop-fruit-mid" />
            <stop offset="100%" className="cherry-stop-fruit-lo" />
          </radialGradient>
          <radialGradient id={shine} cx="50%" cy="50%" r="50%">
            <stop offset="0%" className="cherry-stop-shine" />
            <stop offset="100%" className="cherry-stop-shine-out" />
          </radialGradient>
        </defs>
        <rect width="402" height="874" fill={`url(#${sky})`} />
        {/* The stem: from the leaf near the clock down to both cherries. */}
        <path
          d="M352 128C300 210 238 330 210 516M318 190C298 330 294 470 302 580"
          className="cherry-stem"
        />
        <path d="M352 128c30-34 62-40 92-34-18 40-52 58-92 34Z" className="cherry-leaf" />
        <circle cx="206" cy="626" r="112" fill={`url(#${fruit})`} />
        <circle cx="300" cy="704" r="126" fill={`url(#${fruit})`} />
        <ellipse cx="166" cy="584" rx="30" ry="19" fill={`url(#${shine})`} transform="rotate(-24 166 584)" />
        <ellipse cx="256" cy="658" rx="34" ry="21" fill={`url(#${shine})`} transform="rotate(-24 256 658)" />
      </svg>
      <div className={cn("cherry-wall-home", home && "cherry-wall-home--on")} />
    </div>
  );
}
