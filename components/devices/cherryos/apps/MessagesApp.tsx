"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ContactSheet } from "@/components/contact/ContactSheet";
import { cherryCopy } from "@/content/cherryos";
import { toHome } from "../apps";

const t = cherryCopy.messages;

/**
 * Messages = Contact (R2.4, board "Messages — start"). Part 1 draws the opening (my two bubbles,
 * the three quick replies) and, until part 2 asks the questions one at a time, a reply opens the
 * 4.7 message form (the same Supabase row and email).
 */
export function MessagesApp() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <div className="cherry-app-dark flex h-full flex-col">
      <header className="cherry-msg-head">
        <button
          type="button"
          aria-label={t.back}
          className="cherry-glass cherry-glass--dark cherry-round-sm cherry-press"
          onClick={() => toHome(router)}
        >
          <ChevronLeft className="size-5" />
        </button>
        <span className="flex flex-col items-center gap-1.5">
          <span aria-hidden className="cherry-avatar size-12" />
          <span className="cherry-glass cherry-glass--dark cherry-name-pill">
            {t.name}
            <ChevronRight className="size-3" strokeWidth={3} />
          </span>
        </span>
        <span className="size-11" />
      </header>

      <div className="mt-auto flex flex-col gap-2 px-3 pb-3">
        <p className="cherry-bubble">{t.hello}</p>
        <p className="cherry-bubble">{t.ask}</p>
        <div className="flex flex-wrap justify-end gap-2">
          {t.replies.map((r) => (
            <button
              key={r}
              type="button"
              className="cherry-reply cherry-press"
              onClick={() => setOpen(true)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="cherry-compose">
        <span aria-hidden className="cherry-glass cherry-glass--dark cherry-round-sm">
          <Plus className="size-4" />
        </span>
        <button
          type="button"
          className="cherry-compose-field cherry-press"
          onClick={() => setOpen(true)}
        >
          {t.field}
        </button>
      </div>

      <ContactSheet open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
