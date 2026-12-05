"use client";

import { Coffee } from "lucide-react";
import { islandCopy } from "@/content/island";
import type { ActivityView } from "@/lib/island";
import { NowCard } from "./NowCard";

const n = islandCopy.now;

/** The can's Now card (R.5) as an island activity (R2.8: rank 5, context; it leaves on close). */
export const nowView: ActivityView<null> = {
  Compact: () => (
    <span className="flex items-center gap-2 pl-2.5 text-subhead font-semibold text-island-text">
      <Coffee aria-hidden className="size-4 text-island-amber" />
      {n.title}
    </span>
  ),
  Minimal: () => <Coffee aria-hidden className="size-4 text-island-amber" />,
  Expanded: () => <NowCard />,
  label: () => n.label,
};
