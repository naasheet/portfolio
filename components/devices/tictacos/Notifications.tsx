"use client";

import { AnimatePresence, m } from "framer-motion";
import { Bell, Gamepad2, MessageCircle } from "lucide-react";
import { useSyncExternalStore } from "react";
import { tictacCopy } from "@/content/tictacos";
import {
  dismiss,
  getNotes,
  getServerNotes,
  subscribeNotes,
  type Note,
} from "./noteStore";
import { TictacIcon } from "./TictacIcon";

const n = tictacCopy.notifications;

const APP_NAME: Record<Note["app"], string> = {
  smokify: n.smokify,
  system: n.system,
  joystation: tictacCopy.dock.joystation,
  messages: tictacCopy.dock.mail,
};

/**
 * Notification banners (R2.3, board: "Notifications"): top right under the menu bar, newest on
 * top, sliding in from the right and out after 5 s (notifications.ts); a click dismisses. Glass
 * like the menus. A polite live region, so screen readers hear them.
 */
export function Notifications() {
  const notes = useSyncExternalStore(subscribeNotes, getNotes, getServerNotes);
  return (
    <div
      role="status"
      aria-label={n.label}
      className="pointer-events-none absolute top-9 right-2 z-[1001] flex w-[344px] flex-col gap-2"
    >
      <AnimatePresence initial={false}>
        {notes.map((note) => (
          <m.button
            key={note.id}
            type="button"
            layout
            aria-label={`${APP_NAME[note.app]}: ${note.title}${note.body ? `. ${note.body}` : ""}. ${n.dismiss}`}
            className="tictac-menu pointer-events-auto flex w-full cursor-default items-start gap-3 !rounded-[14px] p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--tt-highlight)]"
            initial={{ opacity: 0, x: 360 }}
            animate={{
              opacity: 1,
              x: 0,
              transition: { type: "spring", stiffness: 420, damping: 34 },
            }}
            exit={{
              opacity: 0,
              x: 360,
              transition: { duration: 0.22, ease: "easeIn" },
            }}
            onClick={() => dismiss(note.id)}
          >
            <NoteIcon app={note.app} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate text-[13px] font-semibold">
                  {APP_NAME[note.app]}
                </span>
                <span className="shrink-0 text-[11px] text-[var(--tt-ink-3)]">
                  {n.now}
                </span>
              </span>
              <span className="truncate text-[13px]">{note.title}</span>
              {note.body ? (
                <span className="line-clamp-2 text-[12px] text-[var(--tt-ink-2)]">
                  {note.body}
                </span>
              ) : null}
            </span>
          </m.button>
        ))}
      </AnimatePresence>
    </div>
  );
}

function NoteIcon({ app }: { app: Note["app"] }) {
  if (app === "smokify")
    return <TictacIcon icon="smokify" size={34} className="shrink-0" />;
  const Icon =
    app === "joystation" ? Gamepad2 : app === "messages" ? MessageCircle : Bell;
  const bg =
    app === "joystation"
      ? "linear-gradient(180deg, var(--tt-icon-indigo-a), var(--tt-icon-indigo-b))"
      : app === "messages"
        ? "linear-gradient(180deg, var(--tt-icon-mint-a), var(--tt-icon-mint-b))"
        : "linear-gradient(180deg, var(--tt-icon-graphite-a), var(--tt-icon-graphite-b))";
  return (
    <span
      aria-hidden
      className="tictac-icon size-[34px] shrink-0 text-[var(--tt-white)]"
      style={{ background: bg }}
    >
      <Icon className="relative z-10 size-[18px]" />
    </span>
  );
}
