"use client";

import { MessageCircle } from "lucide-react";
import { copy } from "@/content/copy";
import { islandCopy } from "@/content/island";
import { Ring } from "@/components/nav/island/Ring";
import { island, type ActivityView } from "@/lib/island";

const s = islandCopy.sending;

type SendingData = { text: string; from: keyof typeof s.from };

function Icon({ big = false }: { big?: boolean }) {
  return (
    <span
      aria-hidden
      className={
        big
          ? "flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-island-accent text-island-bg"
          : "flex size-7 shrink-0 items-center justify-center rounded-key bg-island-accent text-island-bg"
      }
    >
      <MessageCircle
        className={big ? "size-5" : "size-3.5"}
        fill="currentColor"
      />
    </span>
  );
}

const Spinner = () => <Ring spin className="text-island-accent" />;

const sendingView: ActivityView<SendingData> = {
  Compact: () => (
    <span className="flex items-center gap-2.5 whitespace-nowrap">
      <Icon />
      <span className="text-footnote font-semibold text-island-text lg:text-subhead">
        {s.title(s.to)}
      </span>
      <Spinner />
    </span>
  ),
  Minimal: () => (
    <Ring spin className="size-7 text-island-accent">
      <MessageCircle aria-hidden className="size-3" fill="currentColor" />
    </Ring>
  ),
  Trail: () => <Spinner />,
  Peek: ({ data }) => (
    <span className="flex items-center gap-2.5 whitespace-nowrap">
      <Icon />
      <span className="flex flex-col leading-tight">
        <span className="text-footnote font-semibold text-island-text">
          {s.title(s.to)}
        </span>
        <span className="text-caption-1 text-island-text-secondary">
          {s.from[data.from]}
        </span>
      </span>
      <Spinner />
    </span>
  ),
  Row: ({ data }) => (
    <span className="flex w-full items-center gap-3">
      <Icon />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-subhead font-semibold text-island-text">
          {s.title(s.to)}
        </span>
        <span className="truncate text-caption-1 text-island-text-secondary">
          {s.from[data.from]}
        </span>
      </span>
      <span className="ml-auto">
        <Spinner />
      </span>
    </span>
  ),
  Expanded: ({ data }) => (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Icon big />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-headline text-island-text">
            {s.title(s.to)}
          </span>
          <span className="text-caption-1 text-island-text-secondary">
            {s.from[data.from]}
          </span>
        </span>
        <Ring spin className="size-8 text-island-accent" />
      </div>
      <p className="ml-auto max-w-[85%] rounded-[18px] bg-island-accent px-4 py-2.5 text-subhead text-island-bg">
        <span className="line-clamp-2">{data.text}</span>
      </p>
    </div>
  ),
  label: () => s.label(s.to),
};

/** At least this long in the island, so a fast send doesn't flash by. */
const MIN_MS = 900;
let nextId = 1;

/**
 * A message going out (R2.8, Island v2 board "Sending · cherryOS"): rank 2, a turning ring while
 * /api/contact answers, then a "Delivered" alert. cherryOS Messages, the contact sheet and the
 * terminal's `contact` all call it. `done(true)` delivers; `done(false)` just leaves (the caller
 * shows its own error, as before).
 */
export function startSending(input: SendingData): {
  done: (ok: boolean) => void;
} {
  const id = `sending-${nextId++}`;
  const started = Date.now();
  island.push({ id, kind: "sending", data: input, view: sendingView });
  return {
    done(ok) {
      const finish = () => {
        island.remove(id);
        if (ok)
          island.alert({
            icon: "check",
            tone: "teal",
            text: s.delivered,
            detail: copy.contact.success,
          });
      };
      const wait = MIN_MS - (Date.now() - started);
      if (wait > 0) setTimeout(finish, wait);
      else finish();
    },
  };
}
