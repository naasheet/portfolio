import {
  Aperture,
  ContactRound,
  FileText,
  Gamepad2,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  Settings,
} from "lucide-react";
import { SmokeMark } from "@/components/home/AppIcon";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { CherryAppId } from "./apps";
import { ClockText } from "./ClockText";

/** Photos: four tiles in a square (drawn for the site; not a petal flower). */
function MosaicMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[58%]">
      <rect x="2" y="2" width="9.4" height="9.4" rx="2.6" className="cherry-fill-teal" />
      <rect x="12.6" y="2" width="9.4" height="9.4" rx="2.6" className="cherry-fill-amber" />
      <rect x="2" y="12.6" width="9.4" height="9.4" rx="2.6" className="cherry-fill-indigo" />
      <rect x="12.6" y="12.6" width="9.4" height="9.4" rx="2.6" className="cherry-fill-red" />
    </svg>
  );
}

const GLYPH = "size-[52%] stroke-[1.9]";

/**
 * A cherryOS app icon (R2.4): a 60 px tile (14 px corners; the board's) with a glyph. Every tile
 * and glyph is drawn for the site (CLAUDE.md, R2 brand rule): lucide shapes, the Smokify curls,
 * a photo mosaic and a dark calendar, never a real phone's icons. Colours are cherryOS tokens
 * (cherryos.css). Decorative: the name is always written under it.
 */
export function CherryIcon({ app, className }: { app: CherryAppId; className?: string }) {
  let glyph: ReactNode;
  switch (app) {
    case "contacts":
      glyph = <ContactRound className={GLYPH} />;
      break;
    case "messages":
      glyph = <MessageSquare className={cn(GLYPH, "fill-current")} />;
      break;
    case "photos":
      glyph = <MosaicMark />;
      break;
    case "resume":
      glyph = <FileText className={GLYPH} />;
      break;
    case "mail":
      glyph = <Mail className={GLYPH} />;
      break;
    case "indore":
      glyph = <MapPin className={cn(GLYPH, "cherry-pin")} />;
      break;
    case "calendar":
      glyph = (
        <span className="cherry-cal">
          <ClockText format="weekdayShort" className="cherry-cal-day" />
          <ClockText format="dayOfMonth" className="cherry-cal-date" />
        </span>
      );
      break;
    case "settings":
      glyph = <Settings className={GLYPH} />;
      break;
    case "smokify":
      glyph = <SmokeMark className={cn(GLYPH, "stroke-2")} />;
      break;
    case "tony":
      glyph = <Aperture className={GLYPH} />;
      break;
    case "joystation":
      glyph = <Gamepad2 className={GLYPH} />;
      break;
    case "links":
      glyph = <Link2 className={GLYPH} />;
      break;
  }
  return (
    <span aria-hidden className={cn("cherry-tile", `cherry-tile--${app}`, className)}>
      {glyph}
    </span>
  );
}
