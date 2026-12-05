/*
 * cherryOS Search's index (R2.4 part 2): the phone's apps, my card's fields, the site's pages,
 * projects and links, all from their one source (content/). Ranked by lib/search.ts, the same rule
 * as tictacOS's Spotlight. Pure, so it's tested on its own; SearchSheet.tsx runs the hits.
 */
import { chapters } from "@/content/chapters";
import { cherryCopy } from "@/content/cherryos";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { platformName, socials } from "@/content/socials";
import { rankHits } from "@/lib/search";
import { HOME_APPS, type CherryAppId } from "./apps";

const k = cherryCopy.search.kinds;
const f = cherryCopy.contacts.fields;

export type CherryHit =
  | { kind: "app"; id: string; title: string; sub: string; app: CherryAppId }
  | { kind: "field"; id: string; title: string; sub: string }
  | { kind: "page"; id: string; title: string; sub: string; route: string }
  | { kind: "project"; id: string; title: string; sub: string; href: string }
  | { kind: "link"; id: string; title: string; sub: string; url: string };

const KIND_ORDER: CherryHit["kind"][] = ["app", "field", "project", "page", "link"];

export function buildCherryIndex(): CherryHit[] {
  const hits: CherryHit[] = HOME_APPS.map((app) => ({
    kind: "app",
    id: `app:${app}`,
    title: cherryCopy.apps[app],
    sub: k.app,
    app,
  }));
  // My card: the field's label is what you search for ("studying"), its value shows under it.
  const fields: [string, string][] = [
    [f.bio, profile.tagline],
    [f.basedIn, profile.location.city],
    [f.studying, profile.degree],
    [f.openTo, profile.openTo],
    [f.offScreen, profile.offScreen],
    [f.interests, profile.interests.join(" · ")],
    [f.email, profile.email],
  ];
  for (const [label, value] of fields)
    hits.push({ kind: "field", id: `field:${label}`, title: label, sub: `${k.field} · ${value}` });
  for (const p of projects) {
    const href = p.hasCaseStudy ? `/work/${p.slug}` : (p.links.live ?? p.links.repo ?? "/work");
    hits.push({ kind: "project", id: `project:${p.slug}`, title: p.title, sub: `${k.project} · ${p.summary}`, href });
  }
  for (const c of chapters)
    hits.push({ kind: "page", id: `page:${c.id}`, title: c.name, sub: `${k.page} · ${c.route}`, route: c.route });
  for (const s of socials)
    hits.push({ kind: "link", id: `link:${s.platform}`, title: platformName[s.platform], sub: `${k.link} · ${s.handle}`, url: s.url });
  return hits;
}

/** The hits for a query, best first (an empty query finds nothing). */
export function searchCherry(index: readonly CherryHit[], query: string, limit = 8): CherryHit[] {
  return rankHits(index, query, KIND_ORDER, limit);
}
