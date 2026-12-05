import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cherryCopy } from "@/content/cherryos";
import { copy } from "@/content/copy";
import { checkField } from "@/lib/contact/validate";
import {
  answer,
  checkAnswer,
  failLine,
  firstName,
  getMessages,
  pickTopic,
  resetMessagesForTest,
  retry,
  sendAnother,
  startConversation,
  TYPING_MS,
} from "../apps/messagesState";
import { buildCherryIndex, searchCherry } from "../searchIndex";

const m = cherryCopy.messages;
const errors = copy.contact.sheet.errors;

describe("contact topics (R2.4)", () => {
  it("takes hiring, the Hiring quick reply", () => {
    expect(checkField("topic", "hiring")).toBeUndefined();
    for (const r of m.replies) expect(checkField("topic", r.topic)).toBeUndefined();
  });
});

describe("Messages' answers (R2.4 part 2)", () => {
  it("checks each answer with the form's rules and words", () => {
    expect(checkAnswer("name", "  Riya Sharma ")).toEqual({ ok: true, value: "Riya Sharma" });
    expect(checkAnswer("email", "riya@studio")).toEqual({ ok: false, reply: errors.emailUnfinished });
    expect(checkAnswer("email", "riya")).toEqual({ ok: false, reply: errors.emailFormat });
    expect(checkAnswer("message", "x".repeat(2001))).toEqual({ ok: false, reply: errors.tooLong(2000) });
  });

  it("says why a send failed, as the form does", () => {
    expect(failLine(429)).toBe(errors.rateLimited);
    expect(failLine(500)).toBe(errors.failed);
    expect(failLine("offline")).toBe(errors.offline);
    expect(firstName(" Riya Sharma")).toBe("Riya");
  });
});

describe("the conversation (R2.4 part 2)", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("window", {
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
      matchMedia: () => ({ matches: false }),
    });
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    resetMessagesForTest();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const texts = () => getMessages().bubbles.map((b) => `${b.who}: ${b.text}`);
  const typed = async () => {
    await vi.advanceTimersByTimeAsync(TYPING_MS);
  };

  it("asks one thing at a time, re-asks a bad email, sends once, then auto-replies", async () => {
    fetchMock.mockResolvedValue({ status: 200 });
    startConversation();
    expect(getMessages().chips).toBe("topics");
    // Typing before a topic does nothing.
    expect(answer("hello")).toBe(false);

    pickTopic("hiring", "Hiring");
    expect(getMessages().typing).toBe(true);
    await typed();
    expect(texts().at(-1)).toBe(`me: ${m.askName}`);

    answer("Riya Sharma");
    await typed();
    expect(texts().at(-1)).toBe(`me: ${m.askEmail}`);

    answer("riya@studio");
    await typed();
    expect(texts().at(-1)).toBe(`me: ${errors.emailUnfinished}`);
    expect(getMessages().step).toBe("email");

    answer("riya@studio.in");
    await typed();
    expect(texts().at(-1)).toBe(`me: ${m.askMessage}`);

    answer("We need a frontend dev for 3 months.");
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, { body: string }];
    expect(url).toBe("/api/contact");
    expect(JSON.parse(init.body)).toEqual({
      topic: "hiring",
      name: "Riya Sharma",
      email: "riya@studio.in",
      message: "We need a frontend dev for 3 months.",
      website: "",
    });
    await typed();
    const chat = getMessages();
    expect(chat.step).toBe("sent");
    expect(chat.bubbles.findLast((b) => b.who === "you")?.status).toBe("delivered");
    expect(texts().at(-1)).toBe(`me: ${m.sent("Riya", "riya@studio.in")}`);
    expect(chat.chips).toBe("again");

    // Send another: a topic, then straight to the message (I know who you are).
    sendAnother();
    await typed();
    pickTopic("hi", "Just saying hi");
    await typed();
    expect(texts().at(-1)).toBe(`me: ${m.askMessage}`);
  });

  it("offers Try again after a failed send, and the retry sends the same message", async () => {
    fetchMock.mockResolvedValueOnce({ status: 429 }).mockResolvedValueOnce({ status: 200 });
    startConversation();
    pickTopic("project", "A project");
    await typed();
    answer("Riya");
    await typed();
    answer("riya@studio.in");
    await typed();
    answer("A 3D configurator.");
    await vi.advanceTimersByTimeAsync(0);
    await typed();
    expect(getMessages().step).toBe("failed");
    expect(texts().at(-1)).toBe(`me: ${errors.rateLimited}`);
    expect(getMessages().chips).toBe("retry");

    retry();
    await vi.advanceTimersByTimeAsync(0);
    await typed();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(getMessages().step).toBe("sent");
  });
});

describe("cherryOS Search (R2.4 part 2)", () => {
  const index = buildCherryIndex();
  it("finds the phone's apps first, then my card's fields", () => {
    expect(searchCherry(index, "mess")[0]).toMatchObject({ kind: "app", app: "messages" });
    expect(searchCherry(index, "studying")[0]).toMatchObject({ kind: "field" });
  });
  it("finds pages, projects and links; nothing for an empty query", () => {
    expect(searchCherry(index, "work").some((h) => h.kind === "page")).toBe(true);
    expect(searchCherry(index, "eco")[0]).toMatchObject({ kind: "project", href: "/work/eco-waste-analyzer" });
    expect(searchCherry(index, "github")[0]).toMatchObject({ kind: "link" });
    expect(searchCherry(index, "  ")).toEqual([]);
  });
});
