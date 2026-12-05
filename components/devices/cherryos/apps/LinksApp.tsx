"use client";

import { AtSign, ExternalLink, FileText, Link2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { cherryCopy } from "@/content/cherryos";
import { profile } from "@/content/profile";
import { platformName, socials } from "@/content/socials";
import { launch } from "../apps";
import { AppHeader } from "./AppHeader";
import { AppScroll } from "./AppScroll";

/* Links (R2.4 part 2): email, the résumé, and each social as a plain row (the R2 brand rule: no
   third-party logos on links). */


export function LinksApp() {
  const t = cherryCopy.links;
  const router = useRouter();
  return (
    <AppScroll>
      <AppHeader title={t.title} />
      <div className="flex flex-col gap-3 px-4">
        <div className="cherry-group">
          <a className="cherry-row cherry-press" href={`mailto:${profile.email}`}>
            <AtSign className="size-5 text-[var(--cherry-label)]" />
            <span className="min-w-0 flex-1">
              {t.email}
              <span className="block truncate text-[13px] text-[var(--cherry-label)]">{profile.email}</span>
            </span>
          </a>
          <button type="button" className="cherry-row cherry-press w-full text-left" onClick={() => launch(router, "resume")}>
            <FileText className="size-5 text-[var(--cherry-label)]" />
            <span className="min-w-0 flex-1">
              {t.resume}
              <span className="block text-[13px] text-[var(--cherry-label)]">{t.resumeSub}</span>
            </span>
          </button>
        </div>
        <div>
          <p className="cherry-group-title">{t.elsewhere}</p>
          <div className="cherry-group">
            {socials.map((s) => (
              <a
                key={s.platform}
                className="cherry-row cherry-press"
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Link2 className="size-5 text-[var(--cherry-label)]" />
                <span className="min-w-0 flex-1">
                  {platformName[s.platform]}
                  <span className="block truncate text-[13px] text-[var(--cherry-label)]">{s.handle}</span>
                </span>
                <ExternalLink className="size-4 text-[var(--cherry-label)]" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </AppScroll>
  );
}
