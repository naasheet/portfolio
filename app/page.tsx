import { RoomLinks } from "@/components/home/RoomLinks";
import { RoomOverlayLoader } from "@/components/home/RoomOverlayLoader";
import { AppIcon } from "@/components/home/AppIcon";
import { RoomActionButton } from "@/components/home/RoomActionButton";
import { roomInfo } from "@/components/home/roomInfo";
import { TransitionLink } from "@/components/nav/TransitionLink";
import { Kbd } from "@/components/ui/Kbd";
import { LocalTime } from "@/components/ui/LocalTime";
import { focusRing } from "@/components/ui/controlStyles";
import { copy } from "@/content/copy";
import { profile } from "@/content/profile";
import { roomChips } from "@/content/room";
import { homeMetadata } from "@/lib/seo";

export const metadata = homeMetadata;

const t = copy.home;

/** The teal full stop after a title (Home board). */
const Stop = () => <span className="text-accent-primary">.</span>;

/** A phone chip: the app icon and its name (Home v3 board). */
const chip = `flex h-11 items-center gap-2 rounded-chip glass pr-4 pl-2 text-callout text-text-primary ${focusRing}`;

/** Hint separator. */
const Dot = () => (
  <span aria-hidden className="size-1 rounded-chip bg-text-tertiary" />
);

/**
 * Home (R.1, R2.1): the desk is the canvas; this is the intro and the hint row over it.
 * Exactly one screen tall, so nothing on Home scrolls. Desktop (md up): status line, "Hi, I'm Nasheet.", two lines, and
 * the hint row centred at the bottom. Phone: the eyebrow, "This is my desk." and a chip row
 * to the five pages above the Ask button.
 */
export default function Home() {
  return (
    <div className="relative h-dvh overflow-hidden">
      {/* Phone (Home — phone 390). */}
      {/* Below the nav row, which sits under the notch (88 px without one). */}
      <section
        data-intro-fade
        className="flex flex-col gap-2 px-6 pt-[calc(var(--nav-inset-top)+68px)] md:hidden"
      >
        <p className="text-caption-1 font-mono text-text-secondary uppercase">
          {t.eyebrow}
        </p>
        <h1 className="text-title-1 font-bold">
          {t.phoneTitle}
          <Stop />
        </h1>
      </section>

      {/* Desktop (Home v3, R2.1): from lg the intro sits in the gap between the ivy and the */}
      {/* posters, about (436, 128) at 1440 (30.3% across; the desk scales with the width). */}
      {/* data-room-avoid: the desk's hover card keeps clear of it (R.4). */}
      <section
        data-room-avoid
        data-intro-fade
        className="hidden w-fit flex-col gap-4 px-12 pt-[calc(var(--nav-inset-top)+92px)] md:flex lg:pt-[calc(var(--nav-inset-top)+108px)] lg:pr-0 lg:pl-[30.3vw]"
      >
        <p className="flex items-center gap-2 text-subhead text-text-secondary">
          <span aria-hidden className="relative inline-flex size-2">
            <span className="absolute inset-0 animate-status-pulse rounded-chip bg-status-success" />
            <span className="relative size-2 rounded-chip bg-status-success" />
          </span>
          {t.status} · {profile.location.city}
          <LocalTime className="text-footnote font-mono text-text-tertiary tabular-nums" />
        </p>
        <h1 className="text-stat-3 font-bold">
          {t.title}
          <Stop />
        </h1>
        <p className="text-body text-text-secondary">
          {t.lines[0]}
          <br />
          {t.lines[1]}
        </p>
      </section>

      {/* The room for the keyboard and screen readers (R.4): visually hidden, the Tab stops. */}
      <div data-room-only>
        <RoomLinks />
      </div>

      {/* Hint row, desktop. */}
      <p
        data-room-only
        data-intro-fade
        className="absolute inset-x-0 bottom-10 hidden items-center justify-center gap-3 text-footnote text-text-secondary md:flex"
      >
        {t.hints.look}
        <Dot />
        <span className="flex items-center gap-2">
          <Kbd>Tab</Kbd>
          {t.hints.or}
          <Kbd>2</Kbd>
          <span aria-hidden>–</span>
          <span className="sr-only">to</span>
          <Kbd>6</Kbd>
        </span>
        <Dot />
        <span className="flex items-center gap-2">
          <Kbd>`</Kbd>
          {t.hints.keyboard}
        </span>
      </p>

      {/* The room's tags, hover card and hit areas (R.4), over the canvas. */}
      {/* Also the no-WebGL / Save-Data cards (R.5): the same objects as glass link cards. */}
      <RoomOverlayLoader />

      {/* Chip row, phone (Home v3 board, "Idle"): straight into each interface, above Ask. */}
      <nav
        data-room-only
        data-intro-fade
        aria-label={t.hints.pages}
        className="absolute inset-x-0 bottom-[calc(var(--layer-inset-bottom)+80px)] flex flex-col gap-4 md:hidden"
      >
        <p className="px-6 text-subhead text-text-secondary">{t.hints.phone}</p>
        <ul className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-6">
          {roomChips.map((id) => {
            const info = roomInfo(id);
            if (!info) return null;
            const body = (
              <>
                <AppIcon icon={info.icon} size="xs" />
                {info.name}
              </>
            );
            return (
              <li key={id} className="shrink-0">
                {info.route ? (
                  <TransitionLink href={info.route} className={chip}>
                    {body}
                  </TransitionLink>
                ) : (
                  <RoomActionButton id={id} className={chip}>
                    {body}
                  </RoomActionButton>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
