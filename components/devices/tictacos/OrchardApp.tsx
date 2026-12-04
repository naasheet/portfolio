"use client";

import {
  ChevronLeft,
  ChevronRight,
  Lock,
  PanelLeft,
  RotateCw,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { CaseStudyHeader } from "@/components/case-study/CaseStudyHeader";
import { CaseStudyHero } from "@/components/case-study/CaseStudyHero";
import { CaseStudyLayout } from "@/components/case-study/CaseStudyLayout";
import { ProjectNav } from "@/components/case-study/ProjectNav";
import { chapters } from "@/content/chapters";
import { copy } from "@/content/copy";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { tictacCopy } from "@/content/tictacos";
import type { TocEntry } from "@/lib/content/caseStudies";
import { ScrollRootContext } from "@/lib/hooks/useScrollRoot";
import { siteUrl } from "@/lib/site";
import { openApp } from "./actions";

const o = tictacCopy.orchard;
const t = copy.caseStudy;
const workRoute = chapters.find((c) => c.id === "work")?.route ?? "/work";
const studies = projects.filter((p) => p.hasCaseStudy);

/** The host shown in the address bar ("nasheet.dev"). */
const host = (() => {
  try {
    return new URL(siteUrl).host;
  } catch {
    return "localhost";
  }
})();

/** Orchard's address bar (R2.3, board: "Orchard — a case study"): the real route. */
export function OrchardToolbar({
  slug,
  doc,
}: {
  slug?: string;
  doc?: "resume";
}) {
  const path = doc === "resume" ? profile.resume : `${workRoute}/${slug ?? ""}`;
  return (
    <div className="flex flex-1 items-center gap-1.5 pl-3">
      <button
        type="button"
        className="tictac-control"
        aria-label={tictacCopy.items.back}
        onClick={() => window.history.back()}
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        className="tictac-control"
        aria-label={tictacCopy.items.forward}
        onClick={() => window.history.forward()}
      >
        <ChevronRight className="size-4" />
      </button>
      <span className="tictac-control" aria-hidden>
        <PanelLeft className="size-4" />
      </span>
      <p
        aria-label={o.address}
        className="mx-auto flex h-7 w-full max-w-[460px] items-center justify-center gap-1.5 rounded-md bg-[var(--tt-control)] px-3 text-[12px] text-[var(--tt-ink-2)]"
      >
        <Lock className="size-3 shrink-0" />
        <span className="truncate">
          {host}
          {path}
        </span>
        <RotateCw className="ml-auto size-3 shrink-0 opacity-60" />
      </p>
    </div>
  );
}

type Body = ComponentType;

/**
 * Orchard, the browser (R2.3, board: "Orchard — a case study"): the existing case-study page inside
 * a browser window, or the résumé PDF (the dock's CV). The case study is the same composition as
 * its page (CaseStudyLayout), loaded here by slug (the MDX module, on demand), so the window keeps
 * its content whatever the URL does. It scrolls in the window: ScrollRootContext hands the
 * scroller to the reading progress, the contents and the count-ups, and the layout's container
 * queries follow the window's width. "All work" opens Files; prev / next stay in Orchard.
 */
export function OrchardApp({ slug, doc }: { slug?: string; doc?: "resume" }) {
  const router = useRouter();
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  const attach = useCallback((el: HTMLDivElement | null) => {
    scroller.current = el;
    setRoot(el);
  }, []);
  const [loaded, setLoaded] = useState<{ slug: string; Body: Body } | null>(
    null,
  );
  const [toc, setToc] = useState<TocEntry[]>([]);
  const project = doc ? undefined : studies.find((p) => p.slug === slug);

  // Load the case study's MDX body when the slug changes.
  useEffect(() => {
    if (!project) return;
    let live = true;
    void import(`@/content/case-studies/${project.slug}.mdx`).then(
      (mod: { default: Body }) => {
        if (live) setLoaded({ slug: project.slug, Body: mod.default });
      },
    );
    return () => {
      live = false;
    };
  }, [project]);

  // Back to the top for a new case study; the contents come from the rendered <Section>s.
  const Body = loaded && loaded.slug === project?.slug ? loaded.Body : null;
  useEffect(() => {
    if (!Body) return;
    // After the body has painted: read its sections.
    const frame = requestAnimationFrame(() => {
      const el = scroller.current;
      if (!el) return;
      el.scrollTop = 0;
      setToc(
        [...el.querySelectorAll<HTMLElement>("article section[id]")].map(
          (s) => ({
            id: s.id,
            title: s.querySelector("h2")?.textContent ?? "",
          }),
        ),
      );
    });
    return () => cancelAnimationFrame(frame);
  }, [Body]);

  if (doc === "resume") {
    return (
      <iframe
        src={profile.resume}
        title={o.resume}
        className="size-full border-t border-[var(--tt-hairline)] bg-[var(--tt-white)]"
      />
    );
  }

  const i = studies.findIndex((p) => p.slug === project?.slug);
  const navItem = (q?: (typeof studies)[number]) =>
    q
      ? {
          href: `${workRoute}/${q.slug}`,
          slug: q.slug,
          title: q.title,
          cover: q.cover,
        }
      : undefined;

  return (
    <div
      ref={attach}
      className="size-full [scrollbar-width:thin] overflow-y-auto overscroll-contain border-t border-[var(--tt-hairline)] bg-bg-base text-text-primary"
      data-lenis-prevent
    >
      <ScrollRootContext.Provider value={root}>
        {project && Body && root ? (
          <CaseStudyLayout
            header={
              <CaseStudyHeader
                project={project}
                backHref={workRoute}
                onBack={() => openApp(router, "files")}
              />
            }
            hero={
              <CaseStudyHero slug={project.slug} src={project.cover} alt="" />
            }
            toc={toc}
            body={<Body />}
            nav={
              <ProjectNav
                className="mt-24 mb-12"
                prev={navItem(studies[i - 1])}
                next={navItem(studies[i + 1])}
                labels={{ previous: t.previous, next: t.next }}
                onOpen={(s) => openApp(router, "orchard", s)}
              />
            }
          />
        ) : (
          <p className="p-12 text-[13px] text-[var(--tt-ink-3)]">{o.loading}</p>
        )}
      </ScrollRootContext.Provider>
    </div>
  );
}
