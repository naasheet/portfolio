/*
 * What each object on the desk does (R.4, R.5, R2.1, R2.2), shared by the hover click, the hidden
 * keyboard links, the phone sheet and the no-WebGL cards: open its device (R2.2: the laptop,
 * phone, controller and speaker, through lib/devices.ts), switch the theme from the lamp's bulb,
 * open the Now card in the island (the can), turn Hand mode on (the camera, until Tony), open
 * the Terminal (the keyboard, the drawer until tictacOS's Terminal, R2.3), or water the ivy.
 */
import { createElement } from "react";
import { copy } from "@/content/copy";
import { roomObjects, type RoomObjectId } from "@/content/room";
import { island, subscribeIsland, getIsland } from "@/lib/island";
import { openDevice } from "@/lib/devices";
import type { PushRouter } from "@/lib/motion/pageTransition";
import { findSecret } from "@/lib/secrets";
import { openTerminal, setHandMode, toggleTheme } from "@/lib/shortcuts";
import { useStore } from "@/lib/store";
import { NowCard } from "./NowCard";

/** The lamp's bulb on screen, or null (no lamp in this layout). */
function bulbOrigin() {
  const [x, y] = useStore.getState().room.view.bulb;
  return x === undefined || Number.isNaN(x) || y === undefined
    ? null
    : { x, y };
}

let nowWatch: (() => void) | null = null;

/** The can: the Now card as the island's expanded shape; it leaves when the card closes. */
export function openNow(): void {
  island.push({
    id: "now",
    kind: "now",
    label: copy.home.now.label,
    expanded: createElement(NowCard),
  });
  island.expand("now");
  nowWatch?.();
  nowWatch = subscribeIsland(() => {
    if (getIsland().expandedId === "now") return;
    nowWatch?.();
    nowWatch = null;
    island.remove("now");
  });
}

/** The ivy: grow the leaf; the first time, an island achievement. */
export function waterPlant(): void {
  useStore.getState().room.setLeaf(true);
  const found = findSecret("plant");
  if (found === null) return;
  const s = copy.home.secrets;
  island.alert({
    icon: "star",
    tone: "amber",
    text: s.plant,
    detail: s.count(found, s.total),
  });
}

export function openRoomObject(id: RoomObjectId, router: PushRouter): void {
  const opens = roomObjects.find((o) => o.id === id)?.opens;
  if (!opens) return;
  switch (opens.kind) {
    case "device":
      openDevice(router, opens.device);
      return;
    case "theme":
      toggleTheme(bulbOrigin());
      return;
    case "now":
      openNow();
      return;
    case "plant":
      waterPlant();
      return;
    case "hand":
      setHandMode(true);
      return;
    case "terminal":
      openTerminal();
      return;
    case "none":
      return;
  }
}
