import { ArrowUpRight } from "lucide-react";
import { Kbd } from "@/components/ui/Kbd";
import { copy } from "@/content/copy";
import { AppIcon } from "./AppIcon";
import { AppRow } from "./AppRow";
import type { RoomInfo } from "./roomInfo";

/**
 * The card above a hovered or focused object on the desk (R2.1, Home v3 board, "Hovering each
 * device"): 320 px of glass with the app's icon, its name and one line, the apps inside (the
 * laptop and the phone), and "Click, or [3] · [4]" with where it goes. Presentational:
 * RoomOverlay positions it.
 */
export function HoverCard({ info }: { info: RoomInfo }) {
  const t = copy.home.room;
  return (
    <div className="flex w-80 flex-col gap-4 rounded-card glass p-4 shadow-lift">
      <div className="flex items-start gap-2">
        <AppIcon icon={info.icon} size="md" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-headline text-text-primary">{info.name}</p>
          <p className="text-footnote text-text-secondary">{info.line}</p>
        </div>
        <ArrowUpRight aria-hidden className="size-4 shrink-0 text-text-tertiary" />
      </div>
      {info.apps.length ? <AppRow apps={info.apps} /> : null}
      <div className="flex items-center justify-between border-t border-border-default pt-4">
        <span className="flex items-center gap-2 text-footnote text-text-secondary">
          {info.keys.length ? t.clickOr : t.click}
          {info.keys.map((key, i) => (
            <span key={key} className="flex items-center gap-2">
              {i > 0 ? (
                <span aria-hidden className="text-text-tertiary">
                  ·
                </span>
              ) : null}
              <Kbd>{key}</Kbd>
            </span>
          ))}
        </span>
        <span className="text-caption-1 font-mono text-text-tertiary">{info.where}</span>
      </div>
    </div>
  );
}
