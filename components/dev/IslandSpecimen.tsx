"use client";

import { Hand } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { EqBars } from "@/components/nav/EqBars";
import { startSending } from "@/components/contact/islandSending";
import { startGameActivity } from "@/games/shared/islandGame";
import { island, type ActivityView } from "@/lib/island";
import { toast } from "@/lib/toast";
import { useStore } from "@/lib/store";

/** Dev only: fake album art. */
function FakeArt({ size = "size-7" }: { size?: string }) {
  return (
    <span
      aria-hidden
      className={`${size} shrink-0 rounded-[8px] bg-linear-to-br from-accent-secondary to-status-danger`}
    />
  );
}

const fakeMusic: ActivityView<null> = {
  Compact: () => (
    <span className="flex items-center gap-2.5">
      <FakeArt />
      <span className="flex flex-col leading-tight">
        <span className="text-footnote font-semibold">[Track title]</span>
        <span className="text-caption-1 text-island-text-secondary">
          [Artist]
        </span>
      </span>
      <EqBars className="ml-1 text-island-accent" />
    </span>
  ),
  Minimal: () => <FakeArt size="size-8 rounded-chip" />,
  Expanded: () => (
    <div className="flex items-center gap-3">
      <FakeArt size="size-14" />
      <span className="text-headline">[Track title] (dev player)</span>
    </div>
  ),
  label: () => "Music playing, [Track title] (dev)",
};

const fakeHand: ActivityView<null> = {
  Compact: () => (
    <span className="flex items-center gap-2.5 pl-2.5">
      <span className="size-2 rounded-chip bg-island-accent" />
      <Hand aria-hidden className="size-4 text-island-accent" />
      <span className="text-footnote font-semibold">Hand mode</span>
      <span className="text-caption-1 font-mono text-island-text-secondary">
        28 fps
      </span>
    </span>
  ),
  Minimal: () => <Hand aria-hidden className="size-4 text-island-accent" />,
  label: () => "Hand mode, 28 fps (dev)",
};

let game: ReturnType<typeof startGameActivity> | null = null;
let scoreTimer: ReturnType<typeof setInterval> | undefined;

function startGame() {
  game?.end();
  clearInterval(scoreTimer);
  let score = 0;
  let paused = false;
  const g = startGameActivity({
    name: "Slice",
    tile: "S",
    duration: 60,
    best: 1240,
    rank: 4,
    controls: {
      pause: () => {
        paused = true;
        g.pause();
      },
      resume: () => {
        paused = false;
        g.resume();
      },
      restart: () => {
        score = 0;
        paused = false;
        g.restart();
      },
      exit: stopGame,
    },
  });
  game = g;
  scoreTimer = setInterval(() => {
    if (paused) return;
    score += 20;
    g.score(score);
  }, 700);
}

function stopGame() {
  clearInterval(scoreTimer);
  game?.end();
  game = null;
}

function stopAll() {
  stopGame();
  island.remove("dev-music");
  island.remove("dev-ar");
  island.remove("now");
}

/**
 * The island's states (2.4; Island v2, R2.8), on the real island in the nav: fake music, Hand
 * mode and game activities (the Done-when: all three at once), a message sending, the alert queue
 * and merging, and the nav row's buttons.
 */
export function IslandSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-4">
        <Button
          variant="secondary"
          onClick={() =>
            island.push({
              id: "dev-music",
              kind: "music",
              data: null,
              view: fakeMusic,
            })
          }
        >
          Fake music
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            island.push({
              id: "dev-ar",
              kind: "ar",
              data: null,
              view: fakeHand,
            })
          }
        >
          Fake Hand mode
        </Button>
        <Button variant="secondary" onClick={startGame}>
          Fake game (Slice)
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            const s = startSending({
              text: "We're building a 3D product configurator and need a frontend dev…",
              from: "phone",
            });
            setTimeout(() => s.done(true), 1600);
          }}
        >
          Send a message
        </Button>
        <Button variant="ghost" onClick={stopAll}>
          Stop all
        </Button>
      </div>
      <div className="flex flex-wrap gap-4">
        <Button variant="secondary" onClick={() => toast("Email copied")}>
          Success alert (toast)
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            island.alert({
              icon: "trophy",
              tone: "amber",
              text: "New best · 1,240",
              detail: "Slice · rank #4 this week",
              trail: "+180",
            })
          }
        >
          New best (amber)
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            island.alert({
              text: "Delivered",
              detail: "I'll reply within a day.",
            });
            island.alert({ icon: "sun", tone: "neutral", text: "Light theme" });
          }}
        >
          Two alerts (queue)
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            island.alert({
              text: "Delivered",
              detail: "I'll reply within a day.",
            })
          }
        >
          Delivered (twice = ×2)
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            island.alert({
              icon: "hand",
              tone: "danger",
              text: "Camera's shy?",
              detail: "No camera, no hand.",
            })
          }
        >
          Error alert (shake)
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast("Couldn't reach the server", {
              kind: "error",
              action: { label: "Retry", onClick: () => toast("Sent") },
            })
          }
        >
          Error + Retry (corner toast)
        </Button>
        <IconButton
          aria-label="Shortcuts (dev)"
          label="?"
          icon={null}
          onClick={() => useStore.getState().ui.setShortcutsOpen(true)}
        />
      </div>
    </div>
  );
}
