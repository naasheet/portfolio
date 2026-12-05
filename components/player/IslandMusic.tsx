"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { island } from "@/lib/island";
import { MUSIC_ACTIVITY } from "@/lib/music";
import { useStore } from "@/lib/store";
import { musicView } from "./islandMusicView";

const QueueSheet = dynamic(() => import("./QueueSheet"), { ssr: false });

/** Paused this long, the activity leaves the island (5.2). */
const LINGER_MS = 30_000;

/**
 * Puts the music into the island (5.2; Island v2 views since R2.8, `islandMusicView.tsx`): rank 4,
 * under a game, a message sending and Hand mode, so it often sits in the circle or the stack. Mounted once
 * the engine exists (IslandMusicLoader). Paused, the activity stays with flat bars for 30 s, then
 * leaves. It also hosts the queue sheet (5.3), loaded the first time it opens and kept mounted
 * so it can animate out (it lives here, not in the card: an island alert swaps the card out).
 */
export default function IslandMusic() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const shown = () => island.has(MUSIC_ACTIVITY);

    const push = () => {
      const { trackIndex, playing } = useStore.getState().audio;
      island.push({
        id: MUSIC_ACTIVITY,
        kind: "music",
        data: { trackIndex, playing },
        view: musicView,
      });
    };

    const onPlaying = (playing: boolean) => {
      clearTimeout(timer);
      if (playing) push();
      else if (shown()) {
        push();
        timer = setTimeout(() => island.remove(MUSIC_ACTIVITY), LINGER_MS);
      }
    };

    onPlaying(useStore.getState().audio.playing);
    const offPlaying = useStore.subscribe((s) => s.audio.playing, onPlaying);
    // The views show what's playing.
    const offTrack = useStore.subscribe(
      (s) => s.audio.trackIndex,
      () => {
        if (shown()) push();
      },
    );
    return () => {
      clearTimeout(timer);
      offPlaying();
      offTrack();
      island.remove(MUSIC_ACTIVITY);
    };
  }, []);

  const queueOpen = useStore((s) => s.ui.queueOpen);
  const [queueLoaded, setQueueLoaded] = useState(false);
  if (queueOpen && !queueLoaded) setQueueLoaded(true);

  return queueLoaded ? <QueueSheet /> : null;
}
