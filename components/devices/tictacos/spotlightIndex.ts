/*
 * Spotlight's index and ranking (R2.3, board: "Spotlight (⌘ Space)"): projects, tictacOS's apps,
 * the site's pages, skills and terminal commands, all from their one source (content/, the command
 * registry). Pure, so it's tested on its own; Spotlight.tsx runs the hits.
 */
import { chapters } from "@/content/chapters";
import { projects } from "@/content/projects";
import { skillAreas } from "@/content/skills";
import { tictacCopy } from "@/content/tictacos";
import { commands } from "@/lib/commands/registry";
import type { TictacAppId } from "./windows";

const sp = tictacCopy.spotlight;

export type Hit =
  | {
      kind: "project";
      id: string;
      title: string;
      sub: string;
      slug: string;
      caseStudy: boolean;
      index: number;
    }
  | { kind: "app"; id: string; title: string; sub: string; app: TictacAppId }
  | { kind: "page"; id: string; title: string; sub: string; route: string }
  | { kind: "skill"; id: string; title: string; sub: string }
  | { kind: "command"; id: string; title: string; sub: string };

/** The order kinds appear in when scores tie (the board lists projects first). */
const KIND_ORDER: Hit["kind"][] = [
  "project",
  "app",
  "page",
  "skill",
  "command",
];

export function buildIndex(): Hit[] {
  const hits: Hit[] = [];
  projects.forEach((p, index) =>
    hits.push({
      kind: "project",
      id: `project:${p.slug}`,
      title: p.title,
      sub: sp.projectKind(p.hasCaseStudy),
      slug: p.slug,
      caseStudy: p.hasCaseStudy,
      index,
    }),
  );
  (Object.keys(tictacCopy.apps) as TictacAppId[]).forEach((app) =>
    hits.push({
      kind: "app",
      id: `app:${app}`,
      title: tictacCopy.apps[app],
      sub: sp.kinds.app,
      app,
    }),
  );
  for (const c of chapters)
    hits.push({
      kind: "page",
      id: `page:${c.id}`,
      title: c.name,
      sub: `${sp.kinds.page} · ${c.route}`,
      route: c.route,
    });
  hits.push({
    kind: "page",
    id: "page:music",
    title: tictacCopy.dock.smokify,
    sub: `${sp.kinds.page} · /music`,
    route: "/music",
  });
  const seen = new Set<string>();
  for (const area of skillAreas)
    for (const skill of area.skills) {
      const key = skill.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      hits.push({
        kind: "skill",
        id: `skill:${key}`,
        title: skill.name,
        sub: sp.skillKind(area.name),
      });
    }
  for (const c of commands)
    hits.push({
      kind: "command",
      id: `command:${c.name}`,
      title: c.name,
      sub: `${sp.kinds.command} · ${c.description}`,
    });
  return hits;
}

/** How well `hit` matches `q` (lower-cased, trimmed): 0 is no match. */
function score(hit: Hit, q: string): number {
  const title = hit.title.toLowerCase();
  if (title === q) return 5;
  if (title.startsWith(q)) return 4;
  if (title.split(/[\s./-]+/).some((w) => w.startsWith(q))) return 3;
  if (title.includes(q)) return 2;
  if (hit.sub.toLowerCase().includes(q)) return 1;
  return 0;
}

/** The hits for a query, best first (empty query: nothing, as on the real thing). */
export function search(index: readonly Hit[], query: string, limit = 8): Hit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return index
    .map((hit) => ({ hit, s: score(hit, q) }))
    .filter((x) => x.s > 0)
    .sort(
      (a, b) =>
        b.s - a.s ||
        KIND_ORDER.indexOf(a.hit.kind) - KIND_ORDER.indexOf(b.hit.kind),
    )
    .slice(0, limit)
    .map((x) => x.hit);
}
