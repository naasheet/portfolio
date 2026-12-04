import {
  Camera,
  Compass,
  Gamepad2,
  Mail,
  Settings,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { CherryMark } from "@/components/media/icons/CherryMark";
import { cn } from "@/lib/utils";
import type { TictacIconId } from "./apps";

/** A folder, drawn for the site. */
function FolderGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill="currentColor"
    >
      <path
        d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4.1c.6 0 1.2.2 1.6.7l1.2 1.3h6.1A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"
        opacity="0.55"
      />
      <path d="M3 9.5A1.5 1.5 0 0 1 4.5 8h15A1.5 1.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />
    </svg>
  );
}

/** Smokify's three curls (as on the desk's card). */
function SmokeGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      className={className}
    >
      <path d="M6.5 21c-3.5-3 3.5-5 0-8.5s3-5 0-8.5" />
      <path d="M12 21c-3.5-3 3.5-5 0-8.5s3-5 0-8.5" />
      <path d="M17.5 21c-3.5-3 3.5-5 0-8.5s3-5 0-8.5" />
    </svg>
  );
}

type Glyph =
  | { kind: "icon"; Icon: LucideIcon | typeof CherryMark | typeof FolderGlyph }
  | { kind: "text"; text: string; mono?: boolean };

/** Each icon: its gradient (two tictacOS tokens), ink and glyph. */
const ICONS: Record<
  TictacIconId,
  { from: string; to: string; ink: string; glyph: Glyph }
> = {
  files: {
    from: "--tt-icon-files-a",
    to: "--tt-icon-files-b",
    ink: "#fff",
    glyph: { kind: "icon", Icon: FolderGlyph },
  },
  orchard: {
    from: "--tt-icon-orchard-a",
    to: "--tt-icon-orchard-b",
    ink: "#fff",
    glyph: { kind: "icon", Icon: Compass },
  },
  terminal: {
    from: "--tt-icon-dark-a",
    to: "--tt-icon-dark-b",
    ink: "#fff",
    glyph: { kind: "text", text: ">_", mono: true },
  },
  skills: {
    from: "--tt-icon-graphite-a",
    to: "--tt-icon-graphite-b",
    ink: "#fff",
    glyph: { kind: "icon", Icon: CherryMark },
  },
  settings: {
    from: "--tt-icon-graphite-a",
    to: "--tt-icon-graphite-b",
    ink: "#fff",
    glyph: { kind: "icon", Icon: Settings },
  },
  cv: {
    from: "--tt-icon-paper-a",
    to: "--tt-icon-paper-b",
    ink: "var(--tt-icon-cv)",
    glyph: { kind: "text", text: "CV" },
  },
  mail: {
    from: "--tt-icon-mail-a",
    to: "--tt-icon-mail-b",
    ink: "#fff",
    glyph: { kind: "icon", Icon: Mail },
  },
  smokify: {
    from: "--tt-icon-mint-a",
    to: "--tt-icon-mint-b",
    ink: "#0b2a20",
    glyph: { kind: "icon", Icon: SmokeGlyph },
  },
  joystation: {
    from: "--tt-icon-indigo-a",
    to: "--tt-icon-indigo-b",
    ink: "#fff",
    glyph: { kind: "icon", Icon: Gamepad2 },
  },
  tony: {
    from: "--tt-icon-dark-a",
    to: "--tt-icon-dark-b",
    ink: "#fff",
    glyph: { kind: "icon", Icon: Camera },
  },
  cherry: {
    from: "--tt-icon-dark-b",
    to: "--tt-icon-dark-b",
    ink: "#fff",
    glyph: { kind: "icon", Icon: CherryMark },
  },
  trash: {
    from: "--tt-icon-trash-a",
    to: "--tt-icon-trash-b",
    ink: "#fff",
    glyph: { kind: "icon", Icon: Trash2 },
  },
};

/**
 * A tictacOS app icon (R2.3): a rounded square with a gradient and a soft top light, like the
 * board's dock. Drawn for the site from tictacOS tokens; no real product's icon. Decorative: the
 * name is always given next to it (label, tooltip or aria-label).
 */
export function TictacIcon({
  icon,
  size,
  className,
}: {
  icon: TictacIconId;
  /** Edge in px. */
  size: number;
  className?: string;
}) {
  const { from, to, ink, glyph } = ICONS[icon];
  return (
    <span
      aria-hidden
      className={cn("tictac-icon", className)}
      style={{
        width: size,
        height: size,
        color: ink,
        background: `linear-gradient(180deg, var(${from}), var(${to}))`,
      }}
    >
      {glyph.kind === "icon" ? (
        <span
          className="relative z-10 inline-flex"
          style={{ width: size * 0.56, height: size * 0.56 }}
        >
          <glyph.Icon className="size-full" />
        </span>
      ) : (
        <span
          className={cn("relative z-10 font-bold", glyph.mono && "font-mono")}
          style={{ fontSize: size * 0.34, letterSpacing: "-0.02em" }}
        >
          {glyph.text}
        </span>
      )}
    </span>
  );
}
