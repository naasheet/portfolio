"use client";

import { ArrowUp, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { cherryCopy } from "@/content/cherryos";
import { cn } from "@/lib/utils";
import { launch, toHome } from "../apps";
import { DrawnKeyboard } from "./DrawnKeyboard";
import {
  answer,
  getMessages,
  getServerMessages,
  pickTopic,
  retry,
  sendAnother,
  startConversation,
  subscribeMessages,
} from "./messagesState";

const t = cherryCopy.messages;

/** In hand (the drawn keyboard) vs a real phone (its own keyboard). */
const IN_HAND = "(min-width: 48rem)";

/**
 * Messages = Contact (R2.4 part 2; board "Messages — start / typing / sent"). The conversation
 * lives in messagesState.ts; this draws it: my grey bubbles and your blue ones rising in (a 260 ms
 * spring, CSS), the typing dots before each of my replies, the quick replies, "Delivered", and the
 * composer. In hand a drawn keyboard slides up while the field has focus (the real field sits under
 * it); on a real phone the composer rides above the phone's own keyboard (visualViewport).
 */
export function MessagesApp() {
  const router = useRouter();
  const chat = useSyncExternalStore(subscribeMessages, getMessages, getServerMessages);
  const field = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [kbd, setKbd] = useState(false);
  // Bubbles already there when the app opened don't rise in again.
  const [firstNew] = useState(() => (getMessages().bubbles.at(-1)?.id ?? 0) + 1);

  useEffect(() => startConversation(), []);

  // Newest at the bottom.
  useLayoutEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat.bubbles.length, chat.typing, chat.chips, kbd]);

  // A real phone's keyboard: keep the composer above it.
  useEffect(() => {
    const vv = window.visualViewport;
    const el = root.current;
    if (!vv || !el || window.matchMedia(IN_HAND).matches) return;
    const fit = () => {
      const covered = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      el.style.setProperty("--cherry-kb", `${covered}px`);
      if (log.current) log.current.scrollTop = log.current.scrollHeight;
    };
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
    };
  }, []);

  // The field grows with what you write (up to five lines).
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 110)}px`;
  }, [text]);

  const send = () => {
    if (answer(text)) setText("");
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };
  const insert = (s: string) => {
    const el = field.current;
    const at = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    setText(text.slice(0, at) + s + text.slice(end));
    requestAnimationFrame(() => el?.setSelectionRange(at + s.length, at + s.length));
  };
  const remove = () => {
    const el = field.current;
    const at = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const from = at === end ? Math.max(0, at - 1) : at;
    setText(text.slice(0, from) + text.slice(end));
    requestAnimationFrame(() => el?.setSelectionRange(from, from));
  };

  const lastYou = chat.bubbles.findLast((b) => b.who === "you");
  const waiting = chat.step === "topic";
  const email = chat.step === "email";

  return (
    <div ref={root} className="cherry-app-dark cherry-msg">
      <header className="cherry-msg-head">
        <button
          type="button"
          aria-label={t.back}
          className="cherry-glass cherry-glass--dark cherry-round-sm cherry-press"
          onClick={() => toHome(router)}
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          aria-label={t.openCard}
          className="flex flex-col items-center gap-1.5 rounded-[14px]"
          onClick={() => launch(router, "contacts")}
        >
          <span aria-hidden className="cherry-avatar size-12" />
          <span className="cherry-glass cherry-glass--dark cherry-name-pill">
            {t.name}
            <ChevronRight className="size-3" strokeWidth={3} />
          </span>
        </button>
        <span className="size-11" />
      </header>

      <div
        ref={log}
        role="log"
        aria-live="polite"
        aria-label={t.log}
        data-cherry-scroll
        data-lenis-prevent
        tabIndex={-1}
        className="cherry-msg-log"
      >
        {chat.bubbles.map((b) => (
          <div key={b.id} className={cn("flex flex-col", b.who === "you" ? "items-end" : "items-start")}>
            <p
              className={cn(
                "cherry-bubble",
                b.who === "you" && "cherry-bubble--you",
                b.id >= firstNew && "cherry-bubble-in",
              )}
            >
              {b.text}
            </p>
            {b === lastYou && b.status ? (
              <span className="cherry-msg-status">
                {b.status === "delivered" ? t.delivered : t.sending}
              </span>
            ) : null}
          </div>
        ))}
        {chat.typing ? (
          <p className="cherry-bubble cherry-bubble-in cherry-typing">
            <span className="sr-only">{t.typing}</span>
            <span aria-hidden className="cherry-dots">
              <span />
              <span />
              <span />
            </span>
          </p>
        ) : null}
        {chat.chips ? (
          <div className="cherry-bubble-in flex flex-wrap justify-end gap-2 pt-1">
            {chat.chips === "topics"
              ? t.replies.map((r) => (
                  <button
                    key={r.topic}
                    type="button"
                    className="cherry-reply cherry-press"
                    onClick={() => pickTopic(r.topic, r.label)}
                  >
                    {r.label}
                  </button>
                ))
              : null}
            {chat.chips === "retry" ? (
              <button type="button" className="cherry-reply cherry-press" onClick={retry}>
                {t.retry}
              </button>
            ) : null}
            {chat.chips === "again" ? (
              <button type="button" className="cherry-reply cherry-press" onClick={sendAnother}>
                {t.again}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="cherry-compose">
        <span aria-hidden className="cherry-glass cherry-glass--dark cherry-round-sm">
          <Plus className="size-4" />
        </span>
        <div className="cherry-compose-field">
          <textarea
            ref={field}
            rows={1}
            value={text}
            aria-label={t.field}
            placeholder={waiting ? t.pickFirst : t.field}
            enterKeyHint="send"
            inputMode={email ? "email" : "text"}
            autoComplete={email ? "email" : chat.step === "name" ? "name" : "off"}
            autoCapitalize={email ? "off" : "sentences"}
            spellCheck={!email}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            onFocus={() => setKbd(window.matchMedia(IN_HAND).matches)}
            onBlur={() => setKbd(false)}
          />
          {text.trim() ? (
            <button
              type="button"
              aria-label={t.send}
              className="cherry-send cherry-press"
              onPointerDown={(e) => e.preventDefault()}
              onClick={send}
            >
              <ArrowUp className="size-4" strokeWidth={3} />
            </button>
          ) : null}
        </div>
      </div>

      <DrawnKeyboard open={kbd} onInsert={insert} onDelete={remove} onSend={send} />
    </div>
  );
}
