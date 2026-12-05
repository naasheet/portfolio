import { m } from "framer-motion";
import {
  Check,
  Hand,
  Info,
  Moon,
  MousePointer2,
  Music,
  Send,
  Star,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import { islandCopy } from "@/content/island";
import { focusRing } from "@/components/ui/controlStyles";
import { island, type AlertIcon, type IslandAlert } from "@/lib/island";
import { cn } from "@/lib/utils";

const ICONS: Record<AlertIcon, LucideIcon> = {
  check: Check,
  info: Info,
  sun: Sun,
  moon: Moon,
  volume: Volume2,
  mute: VolumeX,
  mouse: MousePointer2,
  hand: Hand,
  star: Star,
  music: Music,
  trophy: Trophy,
  send: Send,
};

/**
 * The alert shape's content (Island v2 board, 60 high): an icon in a tinted circle, the text and
 * a detail under it, an optional amber figure ("+180"), ×n when the same alert came again, dots
 * for the alerts waiting behind it, and the progress hairline (R2.8 part 2).
 */
export function IslandAlertView({
  alert,
  queued,
}: {
  alert: IslandAlert;
  queued: number;
}) {
  const Icon = ICONS[alert.icon];
  return (
    <div
      className={cn(
        "relative flex h-full items-center gap-3 pr-5 pl-2.5",
        alert.long && "py-2.5",
      )}
    >
      {/*
       * The progress hairline (board, "Alert in / out"): under the text, filling over the alert's
       * time; keyed by the count so a merge (×2) starts it again, as it does the timer.
       */}
      <span
        aria-hidden
        className="absolute right-5 bottom-1.5 left-15 h-px overflow-hidden rounded-chip bg-island-text/15"
      >
        <span
          key={alert.count}
          className="island-progress block h-full bg-island-text/60"
          style={{ ["--alert-ms" as string]: `${alert.duration}ms` }}
        />
      </span>
      <AlertIconBadge alert={alert} Icon={Icon} />
      <span className={cn("flex flex-col", alert.long ? "max-w-72" : "")}>
        <span className="flex items-center gap-1.5 text-subhead font-semibold whitespace-nowrap text-island-text">
          {alert.text}
          {alert.count > 1 ? (
            <span className="text-caption-1 font-mono text-island-accent tabular-nums">
              {islandCopy.times(alert.count)}
            </span>
          ) : null}
        </span>
        {alert.detail ? (
          <span
            className={cn(
              "text-footnote text-island-text-secondary",
              !alert.long && "whitespace-nowrap",
            )}
          >
            {alert.detail}
          </span>
        ) : null}
      </span>
      {alert.trail ? (
        <span className="ml-auto pl-4 text-subhead font-mono font-semibold text-island-amber tabular-nums">
          {alert.trail}
        </span>
      ) : null}
      {alert.action ? <AlertAction action={alert.action} /> : null}
      {queued > 0 ? <QueueDots queued={queued} /> : null}
    </div>
  );
}

/** The board's "Two alerts at once": a dash for this one, a dot per alert waiting. */
function QueueDots({ queued }: { queued: number }) {
  return (
    <span
      role="img"
      aria-label={islandCopy.queued(queued)}
      className={cn("flex items-center gap-1 pl-2")}
    >
      <span className="h-1 w-3 rounded-chip bg-island-text" />
      {Array.from({ length: Math.min(queued, 3) }, (_, i) => (
        <span
          key={i}
          className="size-1 rounded-chip bg-island-text-secondary/60"
        />
      ))}
    </span>
  );
}

/**
 * 8.5: the alert's button (AR board, "Turn off"). Runs the action and closes the alert; the alert
 * waits while the pointer or focus is on it (the island holds it on hover already).
 */
function AlertAction({
  action,
}: {
  action: NonNullable<IslandAlert["action"]>;
}) {
  return (
    <button
      type="button"
      data-cursor="orbit"
      onClick={() => {
        action.onClick();
        island.dismissAlert();
      }}
      onFocus={() => island.holdAlert(true)}
      onBlur={() => island.holdAlert(false)}
      className={cn(
        "ml-2 flex h-8 shrink-0 cursor-pointer items-center rounded-chip bg-island-accent px-4 text-footnote font-semibold text-island-bg transition-opacity duration-150 ease-out hover:opacity-90 active:scale-[0.97]",
        focusRing,
      )}
    >
      {action.label}
    </button>
  );
}

/** The icon in its tinted circle; it pops 0.8 → 1 with a 10% overshoot (board, "Alert in"). */
function AlertIconBadge({
  alert,
  Icon,
}: {
  alert: IslandAlert;
  Icon: LucideIcon;
}) {
  return (
    <m.span
      aria-hidden
      initial={{ scale: 0.8 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 18 }}
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-chip [&_svg]:size-4.5",
        alert.tone === "teal" && "bg-island-accent/15 text-island-accent",
        alert.tone === "amber" && "bg-island-amber/15 text-island-amber",
        alert.tone === "neutral" && "bg-island-text/10 text-island-text",
        alert.tone === "danger" && "bg-island-danger/15 text-island-danger",
      )}
    >
      <Icon />
    </m.span>
  );
}
