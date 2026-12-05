"use client";

import {
  AnimatePresence,
  LayoutGroup,
  m,
  type Transition,
  type Variants,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { chapterNumber, chapters } from "@/content/chapters";
import { roomObjects } from "@/content/room";
import { copy } from "@/content/copy";
import { islandCopy } from "@/content/island";
import { focusRing } from "@/components/ui/controlStyles";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import {
  island,
  splitLive,
  takeFocusRequest,
  type IslandActivity,
} from "@/lib/island";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ChapterLink } from "./ChapterLink";
import { EqBars } from "./EqBars";
import { IslandAlertView } from "./IslandAlert";
import { IslandStack } from "./island/IslandStack";

/** Retract the links this long after the pointer leaves (Navigation board). */
const RETRACT_MS = 400;
/** Hovering the circle this long opens the stack (Island v2 board, "Hover the circle"). */
const STACK_HOVER_MS = 150;
/** Touch: holding the circle this long opens the stack instead of swapping. */
const LONG_PRESS_MS = 500;
/** Resting on the pill this long peeks (board, "Mouse": 4 px taller, with the subtitle). */
const PEEK_MS = 300;
/** The goo filter is on only while the shapes split, merge or trade places (board). */
const GOO_MS = 340;
/** The circle starts (and ends) tucked into the pill's right edge, so the goo draws the neck. */
const TUCK_X = -30;

type Shape = "idle" | "live" | "nav" | "alert" | "expanded";

/** Island v2 board, "Motion": resize 380 / 28, expand 300 / 24 (spring physics, not duration). */
const RESIZE: Transition = { type: "spring", stiffness: 380, damping: 28 };
const EXPAND: Transition = { type: "spring", stiffness: 300, damping: 24 };

/**
 * Content swaps (board, "Resize"): the old content leaves in 120 ms (blur 4 px, scale .96); the
 * new enters 60 ms later (blur 6 → 0, y 4 → 0). Reduced motion: 150 ms cross-fades, no blur.
 */
const SWAP: Variants = {
  enter: { opacity: 0, filter: "blur(6px)", y: 4 },
  shown: {
    opacity: 1,
    filter: "blur(0px)",
    y: 0,
    transition: { delay: 0.06, duration: 0.2, ease: [0.22, 1, 0.36, 1] },
  },
  leave: {
    opacity: 0,
    filter: "blur(4px)",
    scale: 0.96,
    transition: { duration: 0.12, ease: [0.22, 1, 0.36, 1] },
  },
};
const FADE: Variants = {
  enter: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.15 } },
  leave: { opacity: 0, transition: { duration: 0.15 } },
};

/** Desktop hover-to-open: a fine pointer and the full nav row (lg, 64rem). */
const desktopHover = () =>
  window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 64rem)")
    .matches;
const desktopWidth = () => window.matchMedia("(min-width: 64rem)").matches;

/**
 * The island v2 (R2.8, Island v2 board): a real Dynamic Island. One black shape that springs
 * between idle (where you are; hover or keyboard focus opens the six links, desktop), live (the
 * top activity's compact pill, 48 high, 42 on phones), with the next one split off into a 48
 * circle and the rest counted on it (+n; hover or long-press for the stack), alert (60 high,
 * queued, 2.5 s each; takes over and gives everything back as it was) and expanded (420 × 38,
 * full width minus 10 px on phones).
 *
 * One focus stop: Enter expands, ← → switch the primary, ↓ opens the stack, Esc closes (the
 * Esc chain lives in lib/shortcuts.ts). A click on the pill expands it; on the circle, swaps.
 * State: the store's `island` slice through lib/island.ts. Each activity draws itself (its
 * `view`), so its code loads with its feature.
 *
 * Variants (R2.8 part 3, board "In place"): `nav` (the site nav, above); inside devices, `notch`
 * (tictacOS: docked into the menu bar, 32 high, dropping down to expand), `phone` (cherryOS in
 * hand: the phone's own Dynamic Island, lead and trail around the camera), `top` (Tony,
 * JoyStation, Smokify: top centre in the shell's bar, nothing when idle) and `alerts` (a real
 * phone inside any device: alerts and an opened card only; there's no room for a live pill).
 * Exactly one is mounted: the nav's steps aside while a device is open, and DeviceIsland picks
 * the device's by width.
 */
export type IslandVariant = "nav" | "top" | "notch" | "phone" | "alerts";

export function Island({ variant = "nav" }: { variant?: IslandVariant }) {
  const deviceOpen = useStore(
    (s) => s.device.id !== null || s.device.overlay !== null,
  );
  if (variant === "nav" && deviceOpen) return null;
  return <IslandBody variant={variant} />;
}

/** Sizes per variant and shape (Island v2 board; phone frame: the screen is 402 wide). */
const NOTCH_RADIUS = 12;

function IslandBody({ variant }: { variant: IslandVariant }) {
  const isNav = variant === "nav";
  /** Mouse hover features (peek, the links): the nav and the top centre. */
  const hoverable = variant === "nav" || variant === "top";
  const activities = useStore((s) => s.island.activities);
  const alert = useStore((s) => s.island.alerts[0] ?? null);
  const queued = useStore((s) => s.island.alerts.length - 1);
  const expandedId = useStore((s) => s.island.expandedId);
  const page = useStore((s) => s.page.id);
  const hot = useStore((s) => s.room.hot);
  // The peek is for pointing (R.4); on touch the phone sheet says where a tap goes (R.5).
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const wide = useMediaQuery("(min-width: 64rem)");
  const playing = useStore((s) => s.audio.playing);
  const menuOpen = useStore((s) => s.ui.menuOpen);
  const reduced = useReducedMotion();

  const [navOpen, setNavOpen] = useState(false);
  const [stackOpen, setStackOpen] = useState<false | "pointer" | "keyboard">(
    false,
  );
  const root = useRef<HTMLDivElement>(null);
  const retract = useRef<number | undefined>(undefined);
  const stackTimer = useRef<number | undefined>(undefined);
  const pressTimer = useRef<number | undefined>(undefined);
  const longPressed = useRef(false);
  const focusCurrentLink = useRef(false);
  const shapes = useRef<HTMLDivElement>(null);
  const peekTimer = useRef<number | undefined>(undefined);
  /** The activity being peeked (an id, so a new primary is never peeked by accident). */
  const [peekId, setPeekId] = useState<string | null>(null);

  // A real phone inside a device: no live pill, only alerts and a card opened from elsewhere.
  const { primary, secondary, overflow, ordered } = splitLive(
    variant === "alerts" ? [] : activities,
  );
  const expanded = expandedId
    ? activities.find((a) => a.id === expandedId)
    : undefined;
  const shape: Shape = alert
    ? "alert"
    : expanded
      ? "expanded"
      : primary
        ? "live"
        : navOpen
          ? "nav"
          : "idle";

  const peeking =
    hoverable && shape === "live" && primary !== null && peekId === primary.id;
  /** The notch has no room for a separate circle: its second activity sits inside it. */
  const separateCircle = variant !== "notch";
  const circleId =
    shape === "live" && secondary && separateCircle ? secondary.id : null;

  // The stack only exists beside a live pill.
  const showStack =
    Boolean(stackOpen) && shape === "live" && ordered.length > 1;

  // null on pages outside the six: no number, every dot dim, and "Menu".
  const current = chapters.find((c) => c.id === page);
  const index = current ? chapters.indexOf(current) : -1;
  const number = current ? chapterNumber(index) : "";
  const label = current?.name ?? copy.nav.menuTitle;
  // Peek (R.4, R2.1): pointing at an object on the desk shows what opens, "01 Home → 03·04
  // tictacOS ↵" (its tag's prefix and the interface's name). Idle island only (R2.8).
  const hotObject = roomObjects.find((o) => o.id === hot);
  const peek =
    finePointer && page === "home" && hotObject?.label && hotObject.icon
      ? { prefix: hotObject.tag?.prefix ?? "", name: hotObject.label }
      : undefined;

  useEffect(
    () => () => {
      window.clearTimeout(retract.current);
      window.clearTimeout(stackTimer.current);
      window.clearTimeout(pressTimer.current);
      window.clearTimeout(peekTimer.current);
    },
    [],
  );

  // Goo (board, "a second activity splits off" / "swap primary" / "an alert interrupts a split"):
  // while the circle appears, leaves, or the two trade places, the shapes layer gets the SVG goo
  // filter for 340 ms, so they stretch and pinch like drops. Written straight to the DOM (no
  // re-render), before paint. Never under reduced motion.
  const prevLive = useRef({ circle: circleId, primary: primary?.id ?? null });
  const gooTimer = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    const was = prevLive.current;
    const now = { circle: circleId, primary: primary?.id ?? null };
    prevLive.current = now;
    const el = shapes.current;
    if (!el || reduced) return;
    const split = (was.circle === null) !== (now.circle === null);
    const swapped =
      was.circle !== null &&
      now.circle !== null &&
      (was.circle !== now.circle || was.primary !== now.primary);
    if (!split && !swapped) return;
    // The content waits while the shapes move (board, "Split / merge": content waits for the
    // shapes, then a 60 ms stagger): hidden under the goo, faded back in after (CSS).
    el.style.filter = "url(#island-goo)";
    el.removeAttribute("data-goo-in");
    el.setAttribute("data-goo", "");
    // A swap: the circle leans into the pill and back, so the goo draws the bridge between
    // them ("Shapes trade sizes through the goo bridge"). `translate`, not `transform`: Framer
    // owns the circle's transform.
    if (swapped)
      el.querySelector<HTMLElement>("[data-island-circle]")?.animate(
        [
          { translate: "0 0" },
          { translate: "-12px 0", offset: 0.45 },
          { translate: "0 0" },
        ],
        { duration: GOO_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    window.clearTimeout(gooTimer.current);
    gooTimer.current = window.setTimeout(() => {
      el.style.filter = "";
      el.removeAttribute("data-goo");
      el.setAttribute("data-goo-in", "");
      gooTimer.current = window.setTimeout(
        () => el.removeAttribute("data-goo-in"),
        300,
      );
    }, GOO_MS);
  }, [circleId, primary?.id, reduced]);
  useEffect(() => () => window.clearTimeout(gooTimer.current), []);

  // Error (board): a danger alert shakes the shape, 3 × 6 px in 300 ms (CSS, transform only).
  useLayoutEffect(() => {
    const el = shapes.current;
    if (!el || alert?.tone !== "danger") return;
    el.classList.remove("island-shake");
    // Restart the animation for a second error in a row.
    void el.offsetWidth;
    el.classList.add("island-shake");
    const done = () => el.classList.remove("island-shake");
    el.addEventListener("animationend", done, { once: true });
    return () => el.removeEventListener("animationend", done);
  }, [alert?.id, alert?.tone]);

  // Expand (board): the page dims behind the card and the rest of the nav fades to 40 %.
  useEffect(() => {
    // Inside the laptop and the phone the card opens over the device's own screen.
    if (shape !== "expanded" || !hoverable) return;
    const html = document.documentElement;
    html.setAttribute("data-island-expanded", "");
    return () => html.removeAttribute("data-island-expanded");
  }, [shape, hoverable]);

  // Opened from the keyboard: move focus onto the current link once the links exist.
  useEffect(() => {
    if (shape !== "nav" || !focusCurrentLink.current) return;
    focusCurrentLink.current = false;
    // Off the six pages there's no current link: focus the first one.
    (
      root.current?.querySelector<HTMLElement>("[aria-current='location']") ??
      root.current?.querySelector<HTMLElement>("li a")
    )?.focus();
  }, [shape]);

  // Keyboard flow for an activity's card (5.2): opening it moves focus into the card (its
  // autofocus control, else its first button), and closing it while focus was in the card hands
  // focus back to the island's one stop, so Enter → Space → Esc never drops focus to <body>.
  const prevShape = useRef<Shape>(shape);
  useEffect(() => {
    const was = prevShape.current;
    prevShape.current = shape;
    if (was === shape) return;
    const el = root.current;
    const active = document.activeElement;
    const focusLost = !active || active === document.body;
    // Opened from elsewhere by keyboard (the About card, 5.5): move focus in too.
    const asked = shape === "expanded" && takeFocusRequest();
    if (!el || !(focusLost || asked || el.contains(active))) return;
    if (shape === "expanded") {
      (
        el.querySelector<HTMLElement>("[data-island-autofocus]") ??
        el.querySelector<HTMLElement>("[data-island-card] button")
      )?.focus({ preventScroll: true });
    } else if (was === "expanded" || was === "alert") {
      el.querySelector<HTMLElement>("[data-island-stop]")?.focus({
        preventScroll: true,
      });
    }
  }, [shape]);

  // An expanded card or the stack closes on a click outside the island (Esc: lib/shortcuts.ts).
  useEffect(() => {
    if (!expanded && !showStack) return;
    const onDown = (e: globalThis.PointerEvent) => {
      if (!(e.target instanceof Element)) return;
      // Clicks inside an overlay opened from the card (the queue sheet) don't close it.
      if (
        root.current?.contains(e.target) ||
        e.target.closest("[data-overlay]")
      )
        return;
      island.collapse();
      setStackOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && showStack) {
        e.preventDefault();
        e.stopPropagation();
        setStackOpen(false);
        root.current
          ?.querySelector<HTMLElement>("[data-island-stop]")
          ?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", onDown);
    // Capture: the stack's Esc must not also close the terminal or a device (shortcuts).
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [expanded, showStack]);

  const open = () => {
    window.clearTimeout(retract.current);
    setNavOpen(true);
  };

  // Idle: hovering opens the six links (Navigation board). Live: the pill is the activity, and
  // hovering an alert holds it (Island v2 board, "Holds; hover pauses the timer").
  const onPointerEnter = (e: PointerEvent) => {
    if (alert) island.holdAlert(true);
    if (!isNav || e.pointerType !== "mouse" || !desktopHover()) return;
    if (primary) {
      window.clearTimeout(retract.current);
      return;
    }
    open();
  };

  const onPointerLeave = () => {
    island.holdAlert(false);
    window.clearTimeout(peekTimer.current);
    setPeekId(null);
    window.clearTimeout(retract.current);
    window.clearTimeout(stackTimer.current);
    if (stackOpen === "pointer") setStackOpen(false);
    retract.current = window.setTimeout(() => {
      // Never retract while the links hold keyboard focus.
      if (root.current?.contains(document.activeElement)) return;
      setNavOpen(false);
    }, RETRACT_MS);
  };

  const onFocus = (e: FocusEvent) => {
    if (!isNav || !desktopWidth() || navOpen || primary) return;
    if (!(e.target instanceof Element) || !e.target.matches(":focus-visible"))
      return;
    if (e.target.hasAttribute("data-island-centre")) {
      focusCurrentLink.current = true;
      open();
    }
  };

  const onBlur = (e: FocusEvent) => {
    const next = e.relatedTarget;
    if (next instanceof Node && root.current?.contains(next)) return;
    // Tabbing out of an open card closes it (a removed element's blur has no relatedTarget).
    // An overlay opened from the card (the queue sheet, 5.3) keeps it open behind.
    if (expanded && next instanceof Element && !next.closest("[data-overlay]"))
      island.collapse();
    if (stackOpen === "keyboard") setStackOpen(false);
    if (root.current?.matches(":hover, [data-hand-hover]")) return;
    setNavOpen(false);
  };

  const onCentreClick = () => {
    if (desktopWidth() && desktopHover()) open();
    else useStore.getState().ui.setMenuOpen(true);
  };

  /** The pill: open its card, or (no card) make it the visitor's pick. */
  const activate = (a: IslandActivity) => {
    setStackOpen(false);
    setPeekId(null);
    if (a.view.Expanded) island.expand(a.id);
    else island.pin(a.id);
  };

  // The one focus stop's keys (board, "Keyboard").
  const onStopKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      island.cycle(e.key === "ArrowRight" ? 1 : -1);
    } else if (e.key === "ArrowDown" && ordered.length > 1) {
      e.preventDefault();
      setStackOpen("keyboard");
    }
  };

  // The circle: click swaps; mouse hover (or a touch long-press) opens the stack.
  const onCircleEnter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || overflow.length === 0) return;
    window.clearTimeout(stackTimer.current);
    stackTimer.current = window.setTimeout(
      () => setStackOpen("pointer"),
      STACK_HOVER_MS,
    );
  };
  const onCircleDown = (e: PointerEvent) => {
    longPressed.current = false;
    if (e.pointerType === "mouse") return;
    window.clearTimeout(pressTimer.current);
    pressTimer.current = window.setTimeout(() => {
      longPressed.current = true;
      setStackOpen("pointer");
    }, LONG_PRESS_MS);
  };
  const onCircleUp = () => window.clearTimeout(pressTimer.current);
  const onCircleClick = () => {
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }
    if (secondary) island.pin(secondary.id);
  };

  const shapeTransition = reduced
    ? { duration: 0 }
    : shape === "expanded"
      ? EXPAND
      : RESIZE;
  const swap = reduced ? FADE : SWAP;

  const centre = () => (
    <button
      type="button"
      data-island-centre
      data-island-stop
      data-cursor="orbit"
      aria-label={`${copy.nav.island}: ${number ? `${number} ` : ""}${label}`}
      aria-expanded={navOpen || menuOpen}
      onClick={onCentreClick}
      className={cn(
        "flex h-full cursor-pointer items-center gap-2 rounded-chip px-4",
        focusRing,
      )}
    >
      {peek ? (
        <>
          <span className="text-caption-2 font-mono text-island-text-secondary">
            {number}
          </span>
          <span className="text-subhead text-island-text-secondary">
            {label}
          </span>
          <ArrowRight aria-hidden className="size-4 text-island-accent" />
          {peek.prefix ? (
            <span className="text-caption-2 font-mono text-island-accent">
              {peek.prefix}
            </span>
          ) : null}
          <span className="text-subhead font-semibold text-island-text">
            {peek.name}
          </span>
          <kbd
            aria-hidden
            className="flex h-5 min-w-5 items-center justify-center rounded-key border border-island-border text-caption-2 font-mono text-island-text-secondary"
          >
            ↵
          </kbd>
        </>
      ) : (
        <>
          {number ? (
            <span className="text-caption-2 font-mono text-island-accent">
              {number}
            </span>
          ) : null}
          <span className="text-subhead font-semibold text-island-text">
            {label}
          </span>
          <ChapterDots current={index} />
        </>
      )}
      {playing ? <EqBars className="ml-1 text-island-accent" /> : null}
    </button>
  );

  let content: ReactNode;
  let contentKey: string = shape;
  if (shape === "alert" && alert) {
    content = <IslandAlertView alert={alert} queued={queued} />;
    contentKey = `alert-${alert.id}`;
  } else if (shape === "expanded" && expanded?.view.Expanded) {
    const Expanded = expanded.view.Expanded;
    content = (
      <div
        data-island-card
        role="group"
        aria-label={expanded.view.label(expanded.data)}
        className="w-full p-4"
      >
        <Expanded data={expanded.data} />
      </div>
    );
    contentKey = `expanded-${expanded.id}`;
  } else if (shape === "nav") {
    content = (
      <ul className="flex h-full items-center gap-1 px-1">
        {chapters.map((c, i) => {
          const isCurrent = c === current;
          return (
            <li key={c.id} className="relative h-10">
              {isCurrent ? (
                <m.span
                  aria-hidden
                  layoutId="island-current"
                  className="absolute inset-0 rounded-chip bg-island-text"
                  transition={shapeTransition}
                />
              ) : null}
              <ChapterLink
                chapter={c.id}
                aria-current={isCurrent ? "location" : undefined}
                className={cn(
                  "relative flex h-full items-center rounded-chip px-4 text-subhead transition-colors duration-150 ease-out",
                  isCurrent
                    ? "text-island-bg"
                    : "text-island-text-secondary hover:text-island-text",
                  focusRing,
                )}
              >
                <span className="sr-only">{chapterNumber(i)} </span>
                {c.name}
              </ChapterLink>
            </li>
          );
        })}
      </ul>
    );
  } else if (shape === "live" && primary) {
    const Compact = primary.view.Compact;
    const Peek = primary.view.Peek;
    content = (
      <button
        type="button"
        data-island-stop
        data-cursor="orbit"
        aria-label={islandCopy.live(
          primary.view.label(primary.data),
          ordered.length,
        )}
        aria-haspopup={primary.view.Expanded ? "dialog" : undefined}
        aria-expanded={showStack || undefined}
        onClick={() => activate(primary)}
        onKeyDown={onStopKey}
        onPointerEnter={(e) => {
          if (!hoverable || e.pointerType !== "mouse") return;
          const id = primary.id;
          window.clearTimeout(peekTimer.current);
          peekTimer.current = window.setTimeout(() => setPeekId(id), PEEK_MS);
        }}
        onPointerLeave={() => {
          window.clearTimeout(peekTimer.current);
          setPeekId(null);
        }}
        className={cn(
          "flex h-full cursor-pointer items-center rounded-chip",
          variant === "phone"
            ? "w-full px-2.5"
            : variant === "notch"
              ? "max-w-80 pr-3 pl-1.5"
              : "max-w-[calc(100vw-180px)] pr-4 pl-1.5 lg:max-w-90",
          focusRing,
        )}
      >
        {/*
         * The button stays mounted while the primary changes (← →, a swap), so keyboard focus
         * stays on the island's one stop; only what's inside swaps.
         */}
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span
            key={`${primary.id}${peeking ? "-peek" : ""}`}
            layout="position"
            className="flex items-center"
            variants={swap}
            initial="enter"
            animate="shown"
            exit="leave"
            transition={{ layout: shapeTransition }}
          >
            {variant === "phone" ? (
              // The phone's island (board, "On the phone"): lead and trail either side of the
              // camera, like the real one.
              <span className="flex w-full [zoom:0.82] items-center justify-between gap-10">
                <primary.view.Minimal data={primary.data} />
                {primary.view.Trail ? (
                  <primary.view.Trail data={primary.data} />
                ) : null}
              </span>
            ) : variant === "notch" ? (
              <span className="flex [zoom:0.72] items-center">
                <Compact data={primary.data} />
              </span>
            ) : peeking && Peek ? (
              <Peek data={primary.data} />
            ) : (
              <Compact data={primary.data} />
            )}
          </m.span>
        </AnimatePresence>
      </button>
    );
    // The notch's second activity: inside it, on the right (click swaps; ← → from the stop).
    const Second = secondary?.view.Minimal;
    if (variant === "notch" && secondary && Second)
      content = (
        <>
          {content}
          <button
            type="button"
            tabIndex={-1}
            data-cursor="orbit"
            aria-label={islandCopy.swap(secondary.view.label(secondary.data))}
            onClick={() => island.pin(secondary.id)}
            className="flex h-full [zoom:0.72] cursor-pointer items-center border-l border-island-border pr-3 pl-2"
          >
            <Second data={secondary.data} />
          </button>
        </>
      );
    contentKey = "live";
  } else if (isNav) {
    content = centre();
  } else {
    // Idle in a device: the notch and the phone's island are empty black shapes.
    content = <span aria-hidden className="block" />;
  }

  // Island v2 board: pill 48 (42 on phones), alert 60, card 420 × auto (full width − 10 px on
  // phones); idle and the links keep the 2.4 sizes. In devices (part 3): the notch is 32 high and
  // at least 176 wide; the phone's island 37 × 126 like the frame's, its card the screen − 16.
  const size =
    shape === "alert"
      ? alert?.long
        ? "min-h-15"
        : "h-15"
      : variant === "notch"
        ? shape === "expanded"
          ? "w-105"
          : "h-8 min-w-44"
        : variant === "phone"
          ? shape === "expanded"
            ? "w-[386px]"
            : "h-[37px] min-w-[126px]"
          : shape === "nav"
            ? "h-12"
            : shape === "expanded"
              ? "w-[calc(100vw-20px)] lg:w-105"
              : shape === "live"
                ? peeking
                  ? "h-11.5 lg:h-13"
                  : "h-10.5 lg:h-12"
                : "h-11";
  const r =
    shape === "expanded"
      ? 38
      : shape === "alert"
        ? 30
        : variant === "notch"
          ? NOTCH_RADIUS
          : variant === "phone"
            ? 19
            : shape === "live"
              ? (wide ? 24 : 21) + (peeking ? 2 : 0)
              : shape === "nav"
                ? 24
                : 22;
  // The notch hangs from the menu bar: square on top, round below (it drops down to expand).
  const radius =
    variant === "notch"
      ? {
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
          borderBottomLeftRadius: r,
          borderBottomRightRadius: r,
        }
      : { borderRadius: r };
  /** The top centre and the alerts-only place show nothing when there's nothing to show. */
  const hidden =
    shape === "idle" && (variant === "top" || variant === "alerts");

  const Minimal = secondary?.view.Minimal;

  return (
    <div
      ref={root}
      className={cn(
        "relative flex gap-2",
        variant === "notch" ? "items-start" : "items-center",
        hidden && "hidden",
      )}
      data-island-root
      data-island-variant={variant}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {/* The goo (board): blur the shapes' alpha, then cut it sharp, so near shapes join. */}
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter
          id="island-goo"
          x="-20%"
          y="-40%"
          width="140%"
          height="180%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </svg>
      <div
        ref={shapes}
        data-island-shapes
        className="relative flex items-center gap-2"
      >
        <LayoutGroup>
          <m.div
            layout
            data-island={shape}
            className={cn(
              "relative flex items-center overflow-hidden bg-island-bg text-island-text",
              variant === "notch" || variant === "phone"
                ? "border-0"
                : "border border-island-border shadow-lift",
              size,
            )}
            style={radius}
            transition={{ layout: shapeTransition }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <m.div
                key={contentKey}
                layout="position"
                className={cn(
                  "flex h-full items-center",
                  shape === "expanded" && "w-full",
                )}
                variants={swap}
                initial="enter"
                animate="shown"
                exit="leave"
                transition={{ layout: shapeTransition }}
              >
                {content}
              </m.div>
            </AnimatePresence>
          </m.div>
          {/*
           * popLayout: a leaving circle steps out of the row at once (it merges back through the
           * goo where it stood), so the pill or the card centres in one move, not two.
           */}
          <AnimatePresence mode="popLayout" initial={false}>
            {secondary && Minimal && shape === "live" && separateCircle ? (
              <m.button
                key="island-circle"
                layout
                type="button"
                // One focus stop (board, "Keyboard"): ← → reach the second activity instead.
                tabIndex={-1}
                data-cursor="orbit"
                data-island-circle
                aria-label={islandCopy.swap(
                  secondary.view.label(secondary.data),
                )}
                onClick={onCircleClick}
                onPointerEnter={onCircleEnter}
                onPointerLeave={() => window.clearTimeout(stackTimer.current)}
                onPointerDown={onCircleDown}
                onPointerUp={onCircleUp}
                onPointerCancel={onCircleUp}
                onContextMenu={(e) => e.preventDefault()}
                className={cn(
                  "relative flex shrink-0 cursor-pointer items-center justify-center rounded-chip bg-island-bg text-island-text select-none",
                  variant === "phone"
                    ? "size-[37px] [&>span]:[zoom:0.82]"
                    : "size-10.5 border border-island-border shadow-lift lg:size-12",
                )}
                // Split / merge: out of (and back into) the pill's right edge, through the goo.
                // Reduced motion: it fades in beside the pill (board).
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 1, scale: 0.5, x: TUCK_X }
                }
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.5, x: TUCK_X }
                }
                transition={
                  reduced
                    ? { duration: 0.15 }
                    : {
                        ...RESIZE,
                        opacity: { duration: 0.1, delay: 0.24 },
                      }
                }
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <m.span
                    key={secondary.id}
                    className="flex items-center justify-center"
                    variants={swap}
                    initial="enter"
                    animate="shown"
                    exit="leave"
                  >
                    <Minimal data={secondary.data} />
                  </m.span>
                </AnimatePresence>
                {overflow.length > 0 ? (
                  <span
                    aria-hidden
                    className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-chip bg-island-text px-1 text-caption-2 font-semibold text-island-bg tabular-nums"
                  >
                    {islandCopy.more(overflow.length)}
                  </span>
                ) : null}
              </m.button>
            ) : null}
          </AnimatePresence>
        </LayoutGroup>
      </div>
      <AnimatePresence>
        {showStack ? (
          <IslandStack
            key="stack"
            activities={ordered}
            keyboard={stackOpen === "keyboard"}
            reduced={reduced}
            onPick={(a) => {
              activate(a);
              // The row goes with the stack: keep focus on the island (a card moves it in).
              if (!a.view.Expanded)
                requestAnimationFrame(() =>
                  root.current
                    ?.querySelector<HTMLElement>("[data-island-stop]")
                    ?.focus({ preventScroll: true }),
                );
            }}
          />
        ) : null}
      </AnimatePresence>
      <p aria-live="polite" className="sr-only">
        {alert
          ? [
              alert.text,
              alert.detail,
              alert.count > 1 ? islandCopy.times(alert.count) : "",
            ]
              .filter(Boolean)
              .join(". ")
          : ""}
      </p>
    </div>
  );
}

/** Six dots, the current one stretched into a teal dash (moved with layout = transform). */
function ChapterDots({ current }: { current: number }) {
  return (
    <span aria-hidden className="flex items-center gap-1">
      {chapters.map((c, i) => (
        <m.span
          key={c.id}
          layout
          transition={{ type: "spring", duration: 0.35, bounce: 0 }}
          className={cn(
            "h-1 rounded-chip",
            i === current
              ? "w-4 bg-island-accent"
              : "w-1 bg-island-text-secondary/50",
          )}
        />
      ))}
    </span>
  );
}
