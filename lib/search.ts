/*
 * The one search ranking for the device interfaces (R2.3's Spotlight, moved here in R2.4 for
 * cherryOS's Search): exact > prefix > word start > contains > the subtitle, ties by the order of
 * the hits' kinds. Pure; each device builds its own index of hits.
 */

export type Searchable = { kind: string; title: string; sub: string };

function score(hit: Searchable, q: string): number {
  const title = hit.title.toLowerCase();
  if (title === q) return 5;
  if (title.startsWith(q)) return 4;
  if (title.split(/[\s./@-]+/).some((w) => w.startsWith(q))) return 3;
  if (title.includes(q)) return 2;
  if (hit.sub.toLowerCase().includes(q)) return 1;
  return 0;
}

/** The hits for a query, best first (an empty query finds nothing, as on the real thing). */
export function rankHits<H extends Searchable>(
  index: readonly H[],
  query: string,
  kindOrder: readonly H["kind"][],
  limit = 8,
): H[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return index
    .map((hit) => ({ hit, s: score(hit, q) }))
    .filter((x) => x.s > 0)
    .sort(
      (a, b) =>
        b.s - a.s || kindOrder.indexOf(a.hit.kind) - kindOrder.indexOf(b.hit.kind),
    )
    .slice(0, limit)
    .map((x) => x.hit);
}
