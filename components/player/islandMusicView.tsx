"use client";

import { copy } from "@/content/copy";
import { tracks } from "@/content/music";
import { getMusic } from "@/lib/music";
import { islandCopy } from "@/content/island";
import type { ActivityView } from "@/lib/island";
import { Bars } from "./Bars";
import { Cover } from "./Cover";
import { PlayerCard } from "./PlayerCard";

/** The music activity's data: what's playing (the views read the rest from the store). */
export type MusicData = { trackIndex: number; playing: boolean };

function Titles({ trackIndex, wide }: MusicData & { wide?: boolean }) {
  const track = tracks[trackIndex];
  if (!track) return null;
  return (
    <span className="flex min-w-0 flex-col text-left leading-tight">
      <span
        className={
          wide
            ? "truncate text-subhead font-semibold text-island-text"
            : "max-w-36 truncate text-footnote font-semibold text-island-text lg:max-w-40"
        }
      >
        {track.title}
      </span>
      <span className="truncate text-caption-1 text-island-text-secondary">
        {track.artist}
      </span>
    </span>
  );
}

/**
 * Music in the island (R2.8, Island v2 board "Music · Smokify"): compact = art, title over artist,
 * moving bars; minimal = the art in the circle; expanded = the player (PlayerCard: scrubber and
 * controls). Bars and the scrubber read the analyser and the time through refs (no re-renders).
 */
export const musicView: ActivityView<MusicData> = {
  Compact: ({ data }) => (
    <span className="flex items-center gap-2.5">
      <Cover size={28} />
      <Titles {...data} />
      <Bars className="ml-1 text-island-accent" />
    </span>
  ),
  // Peek: the same, with where it sits in the visit's queue under the artist.
  Peek: ({ data }) => {
    const track = tracks[data.trackIndex];
    const position = getMusic()?.getQueuePosition();
    return (
      <span className="flex items-center gap-2.5">
        <Cover size={28} />
        <span className="flex min-w-0 flex-col text-left leading-tight">
          <span className="max-w-40 truncate text-footnote font-semibold text-island-text">
            {track?.title}
          </span>
          <span className="truncate text-caption-1 text-island-text-secondary">
            {track?.artist}
            {position
              ? ` · ${copy.player.trackOf(position.index, position.total)}`
              : null}
          </span>
        </span>
        <Bars className="ml-1 text-island-accent" />
      </span>
    );
  },
  Minimal: () => <Cover size={32} />,
  Trail: () => <Bars className="text-island-accent" />,
  Row: ({ data }) => (
    <span className="flex w-full items-center gap-3">
      <Cover size={32} />
      <Titles {...data} wide />
      <Bars className="ml-auto text-island-accent" />
    </span>
  ),
  Expanded: () => <PlayerCard />,
  label: ({ trackIndex, playing }) => {
    const title = tracks[trackIndex]?.title ?? "";
    return playing
      ? islandCopy.music.label(title)
      : islandCopy.music.paused(title);
  },
};
