import { chapters } from "@/content/chapters";
import { copy } from "@/content/copy";
import { roomObjects, type App, type AppIconId, type RoomObjectId } from "@/content/room";

/** What the hover card, phone sheet, chips, hidden links and fallback cards say about an object. */
export type RoomInfo = {
  id: RoomObjectId;
  icon: AppIconId;
  /** The interface's (or action's) name: "tictacOS", "Lights". */
  name: string;
  line: string;
  /** The apps inside (laptop, phone); empty otherwise. */
  apps: readonly App[];
  /** Keyboard shortcuts on Home: "3", "4". */
  keys: readonly string[];
  /** The footer's right side: "/work", "Hand mode", "No page". */
  where: string;
  /** The page's route when it opens one (links go there); null for in-place actions. */
  route: string | null;
  /** The phone sheet's button. */
  cta: string;
  noun: string;
};

/** Null for objects without a card (the mouse, the posters, the ivy). */
export function roomInfo(id: RoomObjectId): RoomInfo | null {
  const o = roomObjects.find((x) => x.id === id);
  if (!o || !o.icon || !o.label || !o.line) return null;
  const opens = o.opens;
  const route =
    opens.kind === "page" ? (chapters.find((c) => c.id === opens.page)?.route ?? null) : null;
  return {
    id,
    icon: o.icon,
    name: o.label,
    line: o.line,
    apps: o.apps ?? [],
    keys: o.keys,
    where: o.where ?? "",
    route,
    cta: o.cta ?? copy.home.room.openPage(o.label),
    noun: o.noun,
  };
}
