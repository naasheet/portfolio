"use client";

import { useEffect, useRef } from "react";
import { islandCopy } from "@/content/island";
import { focusRing } from "@/components/ui/controlStyles";
import { Ring, RING_C } from "@/components/nav/island/Ring";
import { RollingNumber } from "@/components/nav/island/RollingNumber";
import { island, type ActivityView } from "@/lib/island";
import { gsap } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

const g = islandCopy.game;

/** A game in the island (R2.8; the real games push it from 9.x). */
export type GameData = {
  /** "Slice", "Stack". */
  name: string;
  /** The tile's letter. */
  tile: string;
  score: number;
  best?: number;
  rank?: number;
  /** The round's length, seconds. */
  duration: number;
  /** ms (Date.now()) when the round ends, while running. */
  endsAt: number;
  paused: boolean;
  /** ms left when paused. */
  leftMs: number;
};

export type GameControls = {
  pause: () => void;
  resume: () => void;
  restart: () => void;
  exit: () => void;
};

const controls = new Map<string, GameControls>();

const fmt = (n: number) => n.toLocaleString("en-US");
const msLeft = (d: GameData) =>
  d.paused ? d.leftMs : Math.max(0, d.endsAt - Date.now());
const clock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** The time ring: full at the start, empty at the end, written from the ticker. */
function TimeRing({
  data,
  big = false,
  text,
}: {
  data: GameData;
  big?: boolean;
  text: "seconds" | "clock";
}) {
  const arc = useRef<SVGCircleElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const tick = () => {
      const left = msLeft(data);
      arc.current?.setAttribute(
        "stroke-dashoffset",
        String(RING_C * (1 - left / (data.duration * 1000))),
      );
      const v = text === "clock" ? clock(left) : String(Math.ceil(left / 1000));
      if (label.current && label.current.textContent !== v)
        label.current.textContent = v;
    };
    tick();
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [data, text]);
  return (
    <Ring
      ref={arc}
      value={msLeft(data) / (data.duration * 1000)}
      className={cn("text-island-amber", big ? "size-15" : "size-6")}
    >
      <span
        ref={label}
        className={cn(
          "font-mono font-semibold text-island-text tabular-nums",
          big ? "text-footnote" : "text-[8px]",
        )}
      />
    </Ring>
  );
}

function Tile({ data, big = false }: { data: GameData; big?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center bg-island-accent font-semibold text-island-bg",
        big
          ? "size-14 rounded-[14px] text-title-3"
          : "size-7 rounded-key text-caption-2",
      )}
    >
      {data.tile}
    </span>
  );
}

function GameCard({ data, id }: { data: GameData; id: string }) {
  const c = controls.get(id);
  const button = cn(
    "flex h-11 flex-1 cursor-pointer items-center justify-center rounded-chip bg-island-text/10 text-subhead font-semibold text-island-text transition-colors duration-150 ease-out hover:bg-island-text/15 active:scale-[0.97]",
    focusRing,
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <Tile data={data} big />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-caption-2 font-mono tracking-wider text-island-text-secondary uppercase">
            {data.paused ? g.paused(data.name) : g.playing(data.name)}
          </span>
          <RollingNumber
            value={fmt(data.score)}
            className="text-large-title font-mono font-semibold text-island-text"
          />
          {data.best !== undefined ? (
            <span className="text-caption-1 text-island-text-secondary">
              {g.best(fmt(data.best), data.rank)}
            </span>
          ) : null}
        </div>
        <TimeRing data={data} big text="clock" />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          data-cursor="orbit"
          data-island-autofocus
          aria-pressed={data.paused}
          onClick={() => (data.paused ? c?.resume() : c?.pause())}
          className={button}
        >
          {data.paused ? g.resume : g.pause}
        </button>
        <button
          type="button"
          data-cursor="orbit"
          onClick={() => c?.restart()}
          className={button}
        >
          {g.restart}
        </button>
        <button
          type="button"
          data-cursor="orbit"
          onClick={() => {
            island.collapse();
            c?.exit();
          }}
          className={button}
        >
          {g.exit}
        </button>
      </div>
    </div>
  );
}

const viewFor = (id: string): ActivityView<GameData> => ({
  Compact: ({ data }) => (
    <span className="flex items-center gap-2.5 whitespace-nowrap">
      <Tile data={data} />
      <span className="text-footnote font-semibold text-island-text lg:text-subhead">
        {data.name}
      </span>
      <RollingNumber
        value={fmt(data.score)}
        className="text-subhead font-mono font-semibold text-island-text"
      />
      <TimeRing data={data} text="seconds" />
    </span>
  ),
  // Peek (R2.8 part 2): the score over the best and the time left.
  Peek: ({ data }) => (
    <span className="flex items-center gap-2.5 whitespace-nowrap">
      <Tile data={data} />
      <span className="flex flex-col leading-tight">
        <span className="flex items-baseline gap-2">
          <span className="text-footnote font-semibold text-island-text">
            {data.name}
          </span>
          <RollingNumber
            value={fmt(data.score)}
            className="text-footnote font-mono font-semibold text-island-text"
          />
        </span>
        <span className="text-caption-1 text-island-text-secondary">
          {data.best !== undefined
            ? g.best(fmt(data.best), data.rank)
            : islandCopy.peek.gameLeft(clock(msLeft(data)))}
        </span>
      </span>
      <TimeRing data={data} text="seconds" />
    </span>
  ),
  Minimal: ({ data }) => <TimeRing data={data} text="seconds" />,
  Trail: ({ data }) => (
    <RollingNumber
      value={fmt(data.score)}
      className="text-subhead font-mono font-semibold text-island-text"
    />
  ),
  Row: ({ data }) => (
    <span className="flex w-full items-center gap-3">
      <Tile data={data} />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-subhead font-semibold text-island-text">
          {data.name}
        </span>
        <span className="text-caption-1 text-island-text-secondary tabular-nums">
          {g.left(fmt(data.score), clock(msLeft(data)))}
        </span>
      </span>
      <span className="ml-auto">
        <TimeRing data={data} text="seconds" />
      </span>
    </span>
  ),
  Expanded: ({ data }) => <GameCard data={data} id={id} />,
  label: (d) => g.label(d.name, fmt(d.score)),
});

/**
 * Put a game into the island (rank 1: it takes the pill over everything but an alert). The game
 * owns its loop and calls back here: `score(n)`, `pause()`, `resume()`, `end()`. The card's
 * buttons call the game's own `controls`. Used by /dev until Slice and Stack exist (9.x).
 */
export function startGameActivity(input: {
  id?: string;
  name: string;
  tile: string;
  duration: number;
  best?: number;
  rank?: number;
  controls: GameControls;
}) {
  const id = input.id ?? "game";
  let data: GameData = {
    name: input.name,
    tile: input.tile,
    score: 0,
    best: input.best,
    rank: input.rank,
    duration: input.duration,
    endsAt: Date.now() + input.duration * 1000,
    paused: false,
    leftMs: input.duration * 1000,
  };
  controls.set(id, input.controls);
  island.push({ id, kind: "game", data, view: viewFor(id) });
  const put = (next: Partial<GameData>) => {
    data = { ...data, ...next };
    island.update(id, data);
  };
  return {
    score: (score: number) => put({ score }),
    pause: () => {
      if (!data.paused) put({ paused: true, leftMs: msLeft(data) });
    },
    resume: () => {
      if (data.paused) put({ paused: false, endsAt: Date.now() + data.leftMs });
    },
    restart: () =>
      put({
        score: 0,
        paused: false,
        endsAt: Date.now() + data.duration * 1000,
        leftMs: data.duration * 1000,
      }),
    end: () => {
      controls.delete(id);
      island.remove(id);
    },
  };
}
