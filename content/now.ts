/*
 * The Now card (opened from the can on the desk, R2.1; was the mug). Nasheet's
 * own facts. Update it as the work moves: the chunk, the count, the coffee, the last commit.
 * Follow-up: generate `lastCommit` from git at build time when the card is built.
 */
export const now = {
  headline: "Building this site, one chunk at a time.",
  /** The chunk in progress. */
  chunk: "R2.5",
  /** Finished chunks: 0.1–0.6, 1.1–1.7, 2.1–2.5, 3.1–3.6, R.1–R.7, 4.1, 4.2 (replaced), 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 5.1–5.5, 6.1–6.6, 8.1–8.5, R2.1, R2.2, R2.3, R2.4. */
  chunksDone: 59,
  /** The build plan's 72 chunks, phase R's 7 and phase R2's 16. */
  chunksTotal: 95,
  coffeeToday: 3,
  lastCommit: {
    hash: "0058699",
    /** ISO time; the card shows it as "2 h ago". */
    at: "2026-12-04T22:47:21+05:30",
    message: "feat(R2.2): laptop and phone open moves, phones' grow, part 2 of 3",
  },
} as const;
