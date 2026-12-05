/**
 * The island v2's words (R2.8). Kept out of content/copy.ts (every page loads that): only the
 * island and the features that push activities load these.
 */
export const islandCopy = {
  /** The one focus stop's name: "Live: Music playing, Gehra. 3 live. Enter to open, arrows to switch". */
  live: (label: string, count: number) =>
    count > 1
      ? `Live: ${label}. ${count} live. Enter to open, arrows to switch`
      : `Live: ${label}. Enter to open`,
  /** The circle: "Switch to Hand mode". */
  swap: (label: string) => `Switch to ${label}`,
  /** The circle's badge and the stack's name. */
  more: (n: number) => `+${n}`,
  stack: (n: number) => `Live · ${n}`,
  stackHint: "↑ ↓ to pick · Enter to open",
  stackLabel: "Everything live",
  /** An alert that came twice. */
  times: (n: number) => `×${n}`,
  /** The queue's dots. */
  queued: (n: number) => `${n} more after this`,
  music: {
    label: (title: string) => `Music playing, ${title}`,
    paused: (title: string) => `Music paused, ${title}`,
    openSmokify: "Open the queue",
  },
  hand: {
    viewfinder: "Tony · Hand",
    sensitivity: "Pinch to click · open palm to scroll",
    hint: "Hold still to click · open palm for music",
    pause: "Pause",
    resume: "Resume",
    openTony: "Open Tony",
    stop: "Stop",
    paused: "Paused",
    label: (fps: number) => `Hand mode, ${Math.round(fps)} fps`,
  },
  game: {
    playing: (name: string) => `${name} · Playing`,
    paused: (name: string) => `${name} · Paused`,
    best: (best: string, rank?: number) =>
      rank ? `Best ${best} · rank #${rank}` : `Best ${best}`,
    left: (score: string, time: string) => `${score} · ${time} left`,
    pause: "Pause",
    resume: "Resume",
    restart: "Restart",
    exit: "Exit",
    label: (name: string, score: string) => `${name}, score ${score}`,
  },
  sending: {
    title: (to: string) => `Sending to ${to}`,
    from: {
      phone: "cherryMessage · from the phone",
      site: "From the contact form",
      terminal: "From the terminal",
    },
    to: "Nasheet",
    delivered: "Delivered",
    label: (to: string) => `Sending a message to ${to}`,
  },
  /** The route context (R2.8): where you are, for 1.2 s after a route change. */
  context: {
    here: "You're here",
    label: (name: string) => `You're on ${name}`,
  },
  /** Peek subtitles (a 300 ms hover on the pill). */
  peek: {
    gameLeft: (time: string) => `${time} left`,
  },
  now: {
    title: "Now",
    label: "What I'm doing now",
  },
} as const;
