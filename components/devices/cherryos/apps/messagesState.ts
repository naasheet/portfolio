/*
 * cherryOS Messages = Contact (R2.4 part 2; board "Messages — start / typing / sent"): the contact
 * form as a conversation. One question at a time: a topic (three quick replies), then the name,
 * the email and the message, each checked with the form's own rules (lib/contact/validate.ts) and
 * answered with its own words when wrong. Then the same POST /api/contact (same Supabase row and
 * email), "Delivered" and my auto-reply.
 *
 * A tiny external store owned by the device, so the conversation survives closing the app during
 * the visit. Each of my replies waits behind the typing dots (1.2 s, board). The pure pieces
 * (answer checks, error lines) are exported for the tests.
 */
import { startSending } from "@/components/contact/islandSending";
import { cherryCopy } from "@/content/cherryos";
import { copy } from "@/content/copy";
import {
  CONTACT_LIMITS,
  checkField,
  type ContactErrorCode,
  type ContactTopic,
} from "@/lib/contact/validate";

const m = cherryCopy.messages;
const errors = copy.contact.sheet.errors;

/** The typing dots before each reply (board: "1.2 s before each reply"). */
export const TYPING_MS = 1200;

export type Step =
  "topic" | "name" | "email" | "message" | "sending" | "sent" | "failed";
export type Bubble = {
  id: number;
  who: "me" | "you";
  text: string;
  /** Your message to me: sending, then delivered. */
  status?: "sending" | "delivered";
};
export type Chips = "topics" | "retry" | "again" | null;
export type Conversation = {
  bubbles: readonly Bubble[];
  step: Step;
  typing: boolean;
  chips: Chips;
};

type Draft = {
  topic: ContactTopic;
  name: string;
  email: string;
  message: string;
};

/** The step after each answer, and what I ask then. */
const NEXT: Record<
  "name" | "email" | "message",
  { step: Step; ask: string | null }
> = {
  name: { step: "email", ask: m.askEmail },
  email: { step: "message", ask: m.askMessage },
  message: { step: "sending", ask: null },
};

/** The form's line for an error code on a field. */
export function errorLine(
  field: "name" | "email" | "message",
  code: ContactErrorCode,
): string {
  switch (code) {
    case "required":
      return errors.required[field];
    case "tooLong":
      return errors.tooLong(CONTACT_LIMITS[field]);
    case "emailFormat":
      return errors.emailFormat;
    case "emailUnfinished":
      return errors.emailUnfinished;
    case "topic":
      return errors.topic;
  }
}

/** Checks an answer for the current step: the trimmed value, or my reply saying what's wrong. */
export function checkAnswer(
  step: "name" | "email" | "message",
  text: string,
): { ok: true; value: string } | { ok: false; reply: string } {
  const code = checkField(step, text);
  if (code) return { ok: false, reply: errorLine(step, code) };
  return { ok: true, value: text.trim() };
}

/** The line for a failed send (the form's own). */
export function failLine(status: number | "offline"): string {
  if (status === "offline") return errors.offline;
  return status === 429 ? errors.rateLimited : errors.failed;
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

// ---------------------------------------------------------------------------------------------

let nextId = 1;
const EMPTY: Conversation = {
  bubbles: [],
  step: "topic",
  typing: false,
  chips: null,
};
let state: Conversation = EMPTY;
let draft: Draft = { topic: "hi", name: "", email: "", message: "" };
let timer = 0;
const listeners = new Set<() => void>();

function set(patch: Partial<Conversation>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}
const push = (
  who: Bubble["who"],
  text: string,
  status?: Bubble["status"],
): number => {
  const id = nextId++;
  set({ bubbles: [...state.bubbles, { id, who, text, status }] });
  return id;
};

export function subscribeMessages(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getMessages = (): Conversation => state;
export const getServerMessages = (): Conversation => EMPTY;

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** My next lines, behind the typing dots; then the chips. */
function reply(lines: readonly string[], then: Partial<Conversation> = {}) {
  window.clearTimeout(timer);
  set({ typing: true, chips: null });
  timer = window.setTimeout(
    () => {
      for (const line of lines) push("me", line);
      set({ typing: false, ...then });
    },
    reducedMotion() ? 300 : TYPING_MS,
  );
}

/** Opening the app: my hello and the question, once. */
export function startConversation(): void {
  if (state.bubbles.length > 0) return;
  push("me", m.hello);
  push("me", m.ask);
  set({ step: "topic", chips: "topics" });
}

export function pickTopic(topic: ContactTopic, label: string): void {
  if (state.step !== "topic" || state.typing) return;
  draft = { ...draft, topic };
  push("you", label);
  // A second message (Send another): I already know who you are.
  if (draft.name && draft.email) {
    set({ step: "message", chips: null });
    reply([m.askMessage]);
    return;
  }
  set({ step: "name", chips: null });
  reply([m.askName]);
}

/** A typed answer; false when there's nothing to answer yet (pick a topic first). */
export function answer(text: string): boolean {
  const step = state.step;
  if (
    state.typing ||
    (step !== "name" && step !== "email" && step !== "message")
  )
    return false;
  if (!text.trim()) return false;
  const checked = checkAnswer(step, text);
  const id = push("you", text.trim());
  if (!checked.ok) {
    reply([checked.reply]);
    return true;
  }
  draft = { ...draft, [step]: checked.value };
  const next = NEXT[step];
  if (next.ask) {
    set({ step: next.step });
    reply([next.ask]);
  } else void send(id);
  return true;
}

async function send(bubbleId: number): Promise<void> {
  set({
    step: "sending",
    chips: null,
    bubbles: state.bubbles.map((b) =>
      b.id === bubbleId ? { ...b, status: "sending" } : b,
    ),
  });
  let status: number | "offline" = 0;
  // R2.8: the island shows it going, then "Delivered".
  const sending = startSending({ text: draft.message, from: "phone" });
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // `website` is the honeypot: always empty from a person.
      body: JSON.stringify({ ...draft, website: "" }),
    });
    status = res.status;
  } catch {
    status = navigator.onLine === false ? "offline" : 0;
  }
  sending.done(status === 200);
  if (status === 200) {
    set({
      bubbles: state.bubbles.map((b) =>
        b.id === bubbleId ? { ...b, status: "delivered" } : b,
      ),
    });
    reply([m.sent(firstName(draft.name), draft.email)], {
      step: "sent",
      chips: "again",
    });
    return;
  }
  set({
    bubbles: state.bubbles.map((b) =>
      b.id === bubbleId ? { ...b, status: undefined } : b,
    ),
  });
  reply([failLine(status)], { step: "failed", chips: "retry" });
}

/** "Try again" after a failed send: the same message once more. */
export function retry(): void {
  if (state.step !== "failed") return;
  const last = [...state.bubbles].reverse().find((b) => b.who === "you");
  if (last) void send(last.id);
}

/** "Send another": a new topic, keeping the name and email for the auto-reply. */
export function sendAnother(): void {
  if (state.step !== "sent") return;
  draft = { ...draft, message: "" };
  reply([m.againAsk], { step: "topic", chips: "topics" });
}

/** Tests only: back to an empty conversation. */
export function resetMessagesForTest(): void {
  window.clearTimeout(timer);
  draft = { topic: "hi", name: "", email: "", message: "" };
  state = EMPTY;
}
