"use client";

import { ChevronLeft, FileText, Link2, Mail, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { cherryCopy } from "@/content/cherryos";
import { profile } from "@/content/profile";
import { socials } from "@/content/socials";
import { launch, toHome } from "../apps";
import { ClockText } from "../ClockText";

const t = cherryCopy.contacts;

/** A group of contact fields (the board's rounded dark cards), rows split by hairlines. */
function Group({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <section id={id} className="cherry-group">
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="cherry-field">
      <p className="cherry-field-label">{label}</p>
      <div className="cherry-field-value">{children}</div>
    </div>
  );
}

const PLATFORM: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  x: "X",
  dribbble: "Dribbble",
  behance: "Behance",
  email: "Email",
};

/**
 * Contacts → My Card = the About page (R2.4, board "About me — My Card"): a contact poster with my
 * photo and name, "‹ Contacts" and Share, four actions (message, mail, résumé, links), then the
 * About content as contact fields. Everything comes from content/profile.ts and socials.ts.
 * Scrolls inside the phone.
 */
export function ContactsApp() {
  const router = useRouter();
  const scroller = useRef<HTMLDivElement>(null);
  const [shared, setShared] = useState(false);
  const [first, ...rest] = profile.name.split(" ");
  const photo = profile.photos[0];

  const share = async () => {
    const url = `${window.location.origin}/about`;
    try {
      if (navigator.share) {
        await navigator.share({ title: t.shareTitle, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      // Cancelled or not allowed: nothing to do.
    }
  };

  const action = "cherry-glass cherry-glass--dark cherry-action cherry-press";

  return (
    <div
      ref={scroller}
      tabIndex={-1}
      data-cherry-scroll
      data-lenis-prevent
      className="cherry-scroll cherry-app-dark"
    >
      <header className="cherry-poster">
        <div className="cherry-poster-bar">
          <button
            type="button"
            className="cherry-glass cherry-glass--dark cherry-pill-btn cherry-press"
            onClick={() => toHome(router)}
          >
            <ChevronLeft className="-ml-1 size-5" />
            {t.back}
          </button>
          <button
            type="button"
            aria-live="polite"
            className="cherry-glass cherry-glass--dark cherry-pill-btn cherry-press"
            onClick={share}
          >
            {shared ? t.shared : t.share}
          </button>
        </div>
        {/* TODO(content): profile.photos[0] becomes the poster's photo. */}
        <div className="cherry-poster-photo" aria-hidden>
          {photo ? null : <span className="cherry-poster-label">{t.photo}</span>}
        </div>
        <h2 className="cherry-poster-name">
          <span className="block">{first}</span>
          <span className="block">{rest.join(" ")}</span>
        </h2>
      </header>

      <div className="cherry-actions">
        <button type="button" className={action} onClick={() => launch(router, "messages")}>
          <MessageCircle className="size-[18px]" />
          {t.actions.message}
        </button>
        <a className={action} href={`mailto:${profile.email}`}>
          <Mail className="size-[18px]" />
          {t.actions.mail}
        </a>
        <a className={action} href={profile.resume} target="_blank" rel="noopener">
          <FileText className="size-[18px]" />
          {t.actions.resume}
        </a>
        <button
          type="button"
          className={action}
          onClick={() =>
            scroller.current
              ?.querySelector("#cherry-links")
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        >
          <Link2 className="size-[18px]" />
          {t.actions.links}
        </button>
      </div>

      <div className="cherry-fields">
        <Group>
          <Field label={t.fields.bio}>{profile.tagline}</Field>
        </Group>
        <Group>
          <Field label={t.fields.basedIn}>
            {profile.location.city} · <ClockText format="time" /> {profile.location.zoneLabel}
          </Field>
          <Field label={t.fields.studying}>{profile.degree}</Field>
          <Field label={t.fields.openTo}>{profile.openTo}</Field>
        </Group>
        <Group>
          <Field label={t.fields.notes}>
            {profile.bio.map((p) => (
              <p key={p.slice(0, 24)} className="mb-2 last:mb-0">
                {p}
              </p>
            ))}
          </Field>
        </Group>
        <Group>
          <Field label={t.fields.offScreen}>{profile.offScreen}</Field>
          <Field label={t.fields.interests}>{profile.interests.join(" · ")}</Field>
        </Group>
        <Group id="cherry-links">
          <Field label={t.fields.email}>
            <a className="cherry-link" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </Field>
          {socials.map((s) => (
            <Field key={s.platform} label={PLATFORM[s.platform] ?? s.platform}>
              <a className="cherry-link" href={s.url} target="_blank" rel="noopener noreferrer">
                {s.handle} ↗
              </a>
            </Field>
          ))}
        </Group>
      </div>
    </div>
  );
}
