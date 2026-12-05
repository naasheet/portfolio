"use client";

import { ArrowUpRight, Hand, Pause, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { arCopy } from "@/content/ar";
import { islandCopy } from "@/content/island";
import { roomObjects } from "@/content/room";
import { focusRing } from "@/components/ui/controlStyles";
import { Ring, RING_C } from "@/components/nav/island/Ring";
import { landmarks } from "@/features/ar/landmarks";
import { PALM_HOLD_S, PALM_OPEN_S } from "@/features/ar/gestures";
import { openDevice } from "@/lib/devices";
import { island, type ActivityView } from "@/lib/island";
import { gsap } from "@/lib/motion/gsap";
import { setHandMode } from "@/lib/shortcuts";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { HandSkeleton } from "./HandSkeleton";

const t = arCopy.island;
const h = islandCopy.hand;
export const AR_ACTIVITY = "ar";

/** The AR activity's data: a palm hold in progress (8.4), or none. */
type Hold = { kind: "open" | "music"; target: string | null };
type HandData = { hold: Hold | null };

/** Writes `text` into `el` only when it changed (no React state, no re-render). */
const write = (el: HTMLElement | null, text: string) => {
  if (el && el.textContent !== text) el.textContent = text;
};

/** Runs `tick` on the gsap ticker while mounted (and again whenever `key` changes). */
function useTicker(make: () => () => void, key: unknown = null) {
  useEffect(() => {
    const tick = make();
    tick();
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
    // `make` is a fresh closure each render; `key` says when its inputs changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/** The live status ("Tracking · right hand", "No hand", "Paused") and the rate, from the ticker. */
function useLiveText() {
  const status = useRef<HTMLSpanElement>(null);
  const fps = useRef<HTMLSpanElement>(null);
  useTicker(() => () => {
    const paused = useStore.getState().ar.paused;
    write(
      status.current,
      paused
        ? h.paused
        : landmarks.visible
          ? t.tracking(landmarks.hand)
          : t.noHand,
    );
    write(fps.current, t.fps(paused ? 0 : landmarks.fps));
  });
  return { status, fps };
}

/** Compact, live: the teal camera dot, the hand, "Hand mode" and the rate (board). */
function LiveCompact() {
  const { fps } = useLiveText();
  return (
    <span className="flex items-center gap-2.5 pl-2.5 whitespace-nowrap">
      <span aria-hidden className="size-2 rounded-chip bg-island-accent" />
      <Hand aria-hidden className="size-4 text-island-accent" />
      <span className="text-footnote font-semibold text-island-text lg:text-subhead">
        {t.label}
      </span>
      <span
        ref={fps}
        className="text-caption-1 font-mono text-island-text-secondary tabular-nums"
      />
    </span>
  );
}

/** Compact, palm hold (8.4): an amber ring filling around the action's icon, the line, the time. */
function HoldCompact({ hold }: { hold: Hold }) {
  const ring = useRef<SVGCircleElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const playing = useStore((s) => s.audio.playing);
  const duration = hold.kind === "open" ? PALM_OPEN_S : PALM_HOLD_S;
  useTicker(
    () => () => {
      const palm = useStore.getState().ar.hand.palm;
      ring.current?.setAttribute(
        "stroke-dashoffset",
        String(RING_C * (1 - palm)),
      );
      write(left.current, t.seconds(Math.max(0, (1 - palm) * duration)));
    },
    duration,
  );
  const name = roomObjects.find((o) => o.id === hold.target)?.label ?? "";
  const text = hold.kind === "open" ? t.holdOpen(name) : t.holdMusic(playing);
  const Icon = hold.kind === "open" ? ArrowUpRight : playing ? Pause : Play;
  return (
    <span className="flex items-center gap-2.5 pl-1.5 whitespace-nowrap">
      <Ring ref={ring} value={0} className="text-island-amber">
        <Icon aria-hidden className="size-2.5" />
      </Ring>
      <span className="text-footnote font-semibold text-island-text">
        {text}
      </span>
      <span
        ref={left}
        className="text-caption-1 font-mono text-island-amber tabular-nums"
      />
    </span>
  );
}

/** Expanded (board, "Hand mode · Tony"): a mini viewfinder, the status, Pause, Open Tony, Stop. */
function HandCard() {
  const router = useRouter();
  const paused = useStore((s) => s.ar.paused);
  const { status, fps } = useLiveText();
  const button = cn(
    "flex h-11 flex-1 cursor-pointer items-center justify-center rounded-chip text-subhead font-semibold transition-colors duration-150 ease-out active:scale-[0.97]",
    focusRing,
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="relative flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-island-text/8">
          <span className="absolute top-1.5 left-2 font-mono text-[9px] tracking-wider text-island-accent uppercase">
            {h.viewfinder}
          </span>
          <HandSkeleton pose="palm" className="size-14 text-island-text" />
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-chip",
                paused ? "bg-island-amber" : "bg-island-accent",
              )}
            />
            <span
              ref={status}
              className="truncate text-headline text-island-text"
            />
          </span>
          <span
            ref={fps}
            className="text-caption-1 font-mono text-island-text-secondary tabular-nums"
          />
          <span className="text-caption-1 text-island-text-secondary">
            {h.hint}
          </span>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          data-cursor="orbit"
          data-island-autofocus
          aria-pressed={paused}
          onClick={() => useStore.getState().ar.setPaused(!paused)}
          className={cn(
            button,
            "bg-island-text/10 text-island-text hover:bg-island-text/15",
          )}
        >
          {paused ? h.resume : h.pause}
        </button>
        <button
          type="button"
          data-cursor="orbit"
          onClick={() => {
            island.collapse();
            openDevice(router, "camera");
          }}
          className={cn(
            button,
            "bg-island-text/10 text-island-text hover:bg-island-text/15",
          )}
        >
          {h.openTony}
        </button>
        <button
          type="button"
          data-cursor="orbit"
          onClick={() => setHandMode(false)}
          className={cn(
            button,
            "bg-island-danger/15 text-island-danger hover:bg-island-danger/25",
          )}
        >
          {h.stop}
        </button>
      </div>
    </div>
  );
}

function HandRow() {
  const { status, fps } = useLiveText();
  return (
    <span className="flex w-full items-center gap-3">
      <span className="flex size-8 items-center justify-center rounded-chip bg-island-text/8 text-island-accent">
        <Hand aria-hidden className="size-4" />
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-subhead font-semibold text-island-text">
          {t.label}
        </span>
        <span className="text-caption-1 text-island-text-secondary">
          <span ref={status} /> · <span ref={fps} className="tabular-nums" />
        </span>
      </span>
      <span
        aria-hidden
        className="ml-auto size-2 rounded-chip bg-island-accent"
      />
    </span>
  );
}

/** Peek (R2.8 part 2): "Hand mode 28 fps" over the live status. */
function HandPeek() {
  const { status, fps } = useLiveText();
  return (
    <span className="flex items-center gap-2.5 pl-2.5 whitespace-nowrap">
      <span aria-hidden className="size-2 rounded-chip bg-island-accent" />
      <Hand aria-hidden className="size-4 text-island-accent" />
      <span className="flex flex-col leading-tight">
        <span className="flex items-baseline gap-2">
          <span className="text-footnote font-semibold text-island-text">
            {t.label}
          </span>
          <span
            ref={fps}
            className="text-caption-2 font-mono text-island-text-secondary tabular-nums"
          />
        </span>
        <span
          ref={status}
          className="text-caption-1 text-island-text-secondary"
        />
      </span>
    </span>
  );
}

const handView: ActivityView<HandData> = {
  Compact: ({ data }) =>
    data.hold ? <HoldCompact hold={data.hold} /> : <LiveCompact />,
  Minimal: () => (
    <Ring className="size-7 text-island-accent">
      <Hand aria-hidden className="size-3.5" />
    </Ring>
  ),
  Peek: ({ data }) =>
    data.hold ? <HoldCompact hold={data.hold} /> : <HandPeek />,
  Row: () => <HandRow />,
  Trail: () => (
    <span aria-hidden className="size-2.5 rounded-chip bg-island-accent" />
  ),
  Expanded: () => <HandCard />,
  label: ({ hold }) => (hold ? t.label : h.label(landmarks.fps)),
};

/**
 * Hand mode in the island (8.4; Island v2 views since R2.8). Renders nothing; while the camera is
 * on it pushes the AR activity (rank 3: over music, under a game or a message sending). During a
 * palm hold its compact view shows the filling ring and "Hold to open …" / "Hold to play music".
 * Mounted by ARLayer with the camera; removes itself when it unmounts.
 */
export function IslandAR() {
  useEffect(() => {
    const push = (hold: Hold | null) =>
      island.push({
        id: AR_ACTIVITY,
        kind: "ar",
        data: { hold },
        view: handView,
      });

    push(null);
    // A derived, slow value: it changes only when a hold starts, retargets or ends.
    const off = useStore.subscribe(
      (s) => [s.ar.hand.holdKind, s.ar.hand.holdTarget] as const,
      ([kind, target]) => push(kind ? { kind, target } : null),
      { equalityFn: (a, b) => a[0] === b[0] && a[1] === b[1] },
    );
    return () => {
      off();
      island.remove(AR_ACTIVITY);
    };
  }, []);
  return null;
}
