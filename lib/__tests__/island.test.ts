import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ALERT_DURATION,
  getIsland,
  island,
  orderActivities,
  PIN_MS,
  resetIsland,
  selectLive,
  type ActivityKind,
  type ActivityView,
  type IslandActivity,
} from "@/lib/island";

const View: ActivityView<null> = {
  Compact: () => null,
  Minimal: () => null,
  Expanded: () => null,
  label: () => "x",
};

const push = (id: string, kind: ActivityKind) =>
  island.push({ id, kind, data: null, view: View });

const ids = (list: readonly IslandActivity[]) => list.map((a) => a.id);
const live = () => selectLive(getIsland().activities, Date.now());

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-05T12:00:00Z"));
  resetIsland();
});
afterEach(() => {
  resetIsland();
  vi.useRealTimers();
});

describe("island ranking (R2.8)", () => {
  it("game › sending › Hand mode › music › context", () => {
    push("now", "now");
    push("music", "music");
    push("ar", "ar");
    push("game", "game");
    push("sending", "sending");
    const l = live();
    expect(l.primary?.id).toBe("game");
    expect(l.secondary?.id).toBe("sending");
    expect(ids(l.overflow)).toEqual(["ar", "music", "now"]);
  });

  it("music + Hand mode + a game: all three stay (pill, circle, stack)", () => {
    push("music", "music");
    push("ar", "ar");
    push("game", "game");
    const l = live();
    expect([l.primary?.id, l.secondary?.id, ...ids(l.overflow)]).toEqual([
      "game",
      "ar",
      "music",
    ]);
  });

  it("ties go to the newest", () => {
    push("a", "music");
    vi.advanceTimersByTime(10);
    push("b", "music");
    expect(live().primary?.id).toBe("b");
  });

  it("a push with the same id replaces it and keeps its start", () => {
    push("a", "music");
    vi.advanceTimersByTime(10);
    push("b", "music");
    push("a", "music");
    expect(live().primary?.id).toBe("b");
    expect(getIsland().activities).toHaveLength(2);
  });

  it("a pin beats the ranking for 30 s, then runs out", () => {
    push("music", "music");
    push("ar", "ar");
    island.pin("music");
    expect(live().primary?.id).toBe("music");
    vi.advanceTimersByTime(PIN_MS + 10);
    expect(live().primary?.id).toBe("ar");
  });

  it("← → cycles the primary", () => {
    push("music", "music");
    push("ar", "ar");
    push("game", "game");
    island.cycle(1);
    expect(live().primary?.id).toBe("ar");
    island.cycle(-1);
    expect(live().primary?.id).toBe("game");
  });

  it("expanding pins; removing the expanded one collapses", () => {
    push("music", "music");
    push("ar", "ar");
    island.expand("music");
    expect(getIsland().expandedId).toBe("music");
    expect(live().primary?.id).toBe("music");
    island.remove("music");
    expect(getIsland().expandedId).toBeNull();
  });

  it("orderActivities is pure", () => {
    const list = [
      { id: "m", rank: 4, startedAt: 1, pinnedUntil: 0 },
      { id: "g", rank: 1, startedAt: 2, pinnedUntil: 0 },
    ] as IslandActivity[];
    expect(ids(orderActivities(list, 0))).toEqual(["g", "m"]);
    expect(ids(list)).toEqual(["m", "g"]);
  });
});

describe("island alerts (R2.8)", () => {
  it("queue, 2.5 s each", () => {
    island.alert({ text: "One" });
    island.alert({ text: "Two" });
    expect(getIsland().alerts.map((a) => a.text)).toEqual(["One", "Two"]);
    vi.advanceTimersByTime(ALERT_DURATION);
    expect(getIsland().alerts.map((a) => a.text)).toEqual(["Two"]);
    vi.advanceTimersByTime(ALERT_DURATION);
    expect(getIsland().alerts).toHaveLength(0);
  });

  it("the same alert twice merges (×2) and restarts its time", () => {
    island.alert({ text: "Delivered", detail: "x" });
    vi.advanceTimersByTime(2000);
    island.alert({ text: "Delivered", detail: "x" });
    expect(getIsland().alerts).toHaveLength(1);
    expect(getIsland().alerts[0]?.count).toBe(2);
    vi.advanceTimersByTime(2000);
    expect(getIsland().alerts).toHaveLength(1);
    vi.advanceTimersByTime(600);
    expect(getIsland().alerts).toHaveLength(0);
  });

  it("hover holds it, leaving gives it the rest", () => {
    island.alert({ text: "One" });
    vi.advanceTimersByTime(1000);
    island.holdAlert(true);
    vi.advanceTimersByTime(10_000);
    expect(getIsland().alerts).toHaveLength(1);
    island.holdAlert(false);
    vi.advanceTimersByTime(1400);
    expect(getIsland().alerts).toHaveLength(1);
    vi.advanceTimersByTime(200);
    expect(getIsland().alerts).toHaveLength(0);
  });

  it("Esc dismisses the showing one; the next shows", () => {
    island.alert({ text: "One" });
    island.alert({ text: "Two" });
    island.dismissAlert();
    expect(getIsland().alerts.map((a) => a.text)).toEqual(["Two"]);
  });

  it("alerts never touch the activities", () => {
    push("music", "music");
    push("ar", "ar");
    island.alert({ text: "One" });
    vi.advanceTimersByTime(ALERT_DURATION);
    expect(ids(live().ordered)).toEqual(["ar", "music"]);
  });
});
