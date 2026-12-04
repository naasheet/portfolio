import type { ReactNode } from "react";
import type { TocEntry } from "@/lib/content/caseStudies";
import { ReadingProgress } from "./ReadingProgress";
import { TableOfContents } from "./TableOfContents";

/**
 * A case study's layout (4.5; Case study frames), shared by its page and tictacOS's Orchard
 * window (R2.3): the reading progress, the header and hero, then contents | body | margin notes,
 * then the prev / next cards and an optional footer. Its breakpoints are container queries on
 * the full-width wrapper (`@3xl` = 48rem, `@5xl` = 64rem, `@[88rem]` for margin notes), so the
 * page lays out by the window's width and Orchard by its own.
 */
export function CaseStudyLayout({
  header,
  hero,
  toc,
  body,
  nav,
  footer,
}: {
  header: ReactNode;
  hero: ReactNode;
  toc: readonly TocEntry[];
  body: ReactNode;
  nav?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="@container">
      <ReadingProgress />
      <div className="px-4 @3xl:px-12">
        {header}
        {hero}
        <div className="mt-6 @5xl:mt-12 @5xl:grid @5xl:grid-cols-[minmax(0,248px)_minmax(0,720px)_minmax(0,1fr)] @5xl:gap-x-12">
          <div className="hidden @5xl:block">
            <TableOfContents variant="desktop" entries={toc} />
          </div>
          <TableOfContents
            variant="phone"
            entries={toc}
            className="mb-10 @5xl:hidden"
          />
          <article className="relative space-y-16">{body}</article>
        </div>
        {nav}
        {footer}
      </div>
    </div>
  );
}
