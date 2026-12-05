import {
  Aperture,
  CupSoda,
  FileText,
  Folder,
  Gamepad2,
  Globe,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Sun,
  Terminal,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { CherryMark } from "@/components/media/icons/CherryMark";
import type { AppIconId } from "@/content/room";
import { cn } from "@/lib/utils";

/** Smokify's mark (R2.1): three curls of smoke rising. Drawn for the site, nobody's logo. */
export function SmokeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className}>
      <path d="M6.5 21c-3.5-3 3.5-5 0-8.5s3-5 0-8.5" />
      <path d="M12 21c-3.5-3 3.5-5 0-8.5s3-5 0-8.5" />
      <path d="M17.5 21c-3.5-3 3.5-5 0-8.5s3-5 0-8.5" />
    </svg>
  );
}

type Glyph = LucideIcon | typeof CherryMark | typeof SmokeMark;

/** Each icon: its tile, its glyph colour, its glyph. */
const ICONS: Record<AppIconId, { tile: string; ink: string; glyph: Glyph }> = {
  tictacos: { tile: "bg-app-paper", ink: "text-app-ink", glyph: CherryMark },
  cherryos: { tile: "bg-app-ink", ink: "text-app-paper", glyph: CherryMark },
  tony: { tile: "bg-app-graphite", ink: "text-app-amber", glyph: Aperture },
  joystation: { tile: "bg-app-indigo", ink: "text-app-paper", glyph: Gamepad2 },
  smokify: { tile: "bg-app-smoke", ink: "text-app-ink", glyph: SmokeMark },
  lights: { tile: "bg-app-paper", ink: "text-app-ink", glyph: Sun },
  now: { tile: "bg-app-amber", ink: "text-app-ink", glyph: CupSoda },
  terminal: { tile: "bg-app-ink", ink: "text-app-paper", glyph: Terminal },
  files: { tile: "bg-app-blue", ink: "text-app-paper", glyph: Folder },
  skills: { tile: "bg-app-graphite", ink: "text-app-paper", glyph: CherryMark },
  orchard: { tile: "bg-app-teal", ink: "text-app-paper", glyph: Globe },
  resume: { tile: "bg-app-paper", ink: "text-app-red", glyph: FileText },
  me: { tile: "bg-app-graphite", ink: "text-app-paper", glyph: UserRound },
  messages: { tile: "bg-app-green", ink: "text-app-paper", glyph: MessageCircle },
  photos: { tile: "bg-app-paper", ink: "text-app-amber", glyph: ImageIcon },
  indore: { tile: "bg-app-paper", ink: "text-app-teal", glyph: MapPin },
};

/** Tile sizes: 28 (chips), 32 (apps inside), 40 (hover card), 48 (phone sheet). */
const SIZE = {
  xs: "size-7 [&_svg]:size-4",
  sm: "size-8 [&_svg]:size-[18px]",
  md: "size-10 [&_svg]:size-5",
  lg: "size-12 [&_svg]:size-6",
} as const;

/**
 * An app's icon (R2.1): a rounded tile with its glyph. The cherry mark is Nasheet's; every other
 * glyph is a plain lucide shape or drawn here, never a real product's icon (CLAUDE.md, R2 brand
 * rule). Decorative: the name is always written next to it. No hooks, so it renders on the server.
 */
export function AppIcon({
  icon,
  size = "md",
  className,
}: {
  icon: AppIconId;
  size?: keyof typeof SIZE;
  className?: string;
}) {
  const { tile, ink, glyph: Glyph } = ICONS[icon];
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[28%] ring-1 ring-app-ink/10 ring-inset",
        tile,
        ink,
        SIZE[size],
        className,
      )}
    >
      <Glyph />
    </span>
  );
}
