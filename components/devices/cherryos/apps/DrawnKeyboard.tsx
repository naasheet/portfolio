"use client";

import { ArrowBigUp, Delete } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { cherryCopy } from "@/content/cherryos";
import { cn } from "@/lib/utils";

const k = cherryCopy.keyboard;

const LETTERS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"] as const;
const NUMBERS = ["1234567890", "-/:;()&@\"", ".,?!'"] as const;

/**
 * The phone's keyboard, drawn (R2.4 part 2; board "Messages — typing": "The keyboard is drawn, the
 * real input sits under it"). Shown in hand only, while the message field has focus; a real phone
 * uses its own. Clicking a key types it into the field (the keys never take focus, so the field
 * keeps it), and typing on your own keyboard lights the matching key (a data attribute for 120 ms,
 * no React state). Decorative for assistive tech: the real field is what they use.
 */
export function DrawnKeyboard({
  open,
  onInsert,
  onDelete,
  onSend,
}: {
  open: boolean;
  onInsert: (text: string) => void;
  onDelete: () => void;
  onSend: () => void;
}) {
  const [numbers, setNumbers] = useState(false);
  const [shift, setShift] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Your own keyboard lights the drawn key.
  useEffect(() => {
    if (!open) return;
    const timers = new Set<number>();
    const onKey = (e: KeyboardEvent) => {
      const el = root.current;
      if (!el) return;
      const name =
        e.key === "Backspace" ? "delete" : e.key === "Enter" ? "send" : e.key === " " ? "space" : e.key.toLowerCase();
      const key = el.querySelector<HTMLElement>(`[data-key="${CSS.escape(name)}"]`);
      if (!key) return;
      key.dataset.down = "";
      const t = window.setTimeout(() => {
        delete key.dataset.down;
        timers.delete(t);
      }, 120);
      timers.add(t);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      for (const t of timers) window.clearTimeout(t);
    };
  }, [open]);

  // Keep the field's focus: a key is pressed, never focused.
  const hold = (e: ReactPointerEvent) => e.preventDefault();
  const type = (ch: string) => {
    onInsert(shift ? ch.toUpperCase() : ch);
    setShift(false);
  };
  const rows = numbers ? NUMBERS : LETTERS;

  return (
    <div
      ref={root}
      aria-hidden
      data-open={open ? "" : undefined}
      className="cherry-kbd"
      onPointerDown={hold}
    >
      {rows.map((row, r) => (
        <div key={row} className="cherry-kbd-row">
          {r === 2 ? (
            numbers ? (
              <span className="cherry-kbd-gap" />
            ) : (
              <button
                type="button"
                tabIndex={-1}
                data-key="shift"
                aria-pressed={shift}
                className="cherry-key cherry-key--fn"
                onClick={() => setShift((s) => !s)}
              >
                <ArrowBigUp className={cn("size-5", shift && "fill-current")} />
              </button>
            )
          ) : null}
          {[...row].map((ch) => (
            <button
              key={ch}
              type="button"
              tabIndex={-1}
              data-key={ch}
              className="cherry-key"
              onClick={() => type(ch)}
            >
              {shift && !numbers ? ch.toUpperCase() : ch}
            </button>
          ))}
          {r === 2 ? (
            <button
              type="button"
              tabIndex={-1}
              data-key="delete"
              aria-label={k.delete}
              className="cherry-key cherry-key--fn"
              onClick={onDelete}
            >
              <Delete className="size-5" />
            </button>
          ) : null}
        </div>
      ))}
      <div className="cherry-kbd-row">
        <button
          type="button"
          tabIndex={-1}
          className="cherry-key cherry-key--fn cherry-key--wide"
          onClick={() => setNumbers((n) => !n)}
        >
          {numbers ? k.letters : k.numbers}
        </button>
        <button
          type="button"
          tabIndex={-1}
          data-key="space"
          className="cherry-key cherry-key--space"
          onClick={() => onInsert(" ")}
        >
          {k.space}
        </button>
        <button
          type="button"
          tabIndex={-1}
          data-key="send"
          className="cherry-key cherry-key--send cherry-key--wide"
          onClick={onSend}
        >
          {k.send}
        </button>
      </div>
    </div>
  );
}
