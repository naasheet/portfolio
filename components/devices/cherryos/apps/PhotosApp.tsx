"use client";

import { ChevronLeft, Search } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cherryCopy } from "@/content/cherryos";
import {
  PHOTO_COLLECTIONS,
  profile,
  type Photo,
  type PhotoCollection,
} from "@/content/profile";
import { cn } from "@/lib/utils";
import { openSearch } from "../phoneState";
import { AppHeader } from "./AppHeader";
import { PhotoViewer } from "./PhotoViewer";

const t = cherryCopy.photos;

type Zoom = "years" | "months" | "days" | "all";
const ZOOMS: readonly Zoom[] = ["years", "months", "days", "all"];
/** Columns per zoom (the further out, the smaller the tiles). */
const COLS: Record<Zoom, number> = { years: 5, months: 4, days: 3, all: 4 };

/** Until profile.photos has photos: dim tiles marked as placeholders (TODO(content)). */
const PLACEHOLDERS = 12;

/** A photo, or a numbered placeholder. */
export type PhotoItem = { photo: Photo | null; index: number };

const KEY: Record<Exclude<Zoom, "all">, (d: string) => string> = {
  years: (d) => d.slice(0, 4),
  months: (d) => d.slice(0, 7),
  days: (d) => d,
};

function heading(zoom: Exclude<Zoom, "all">, key: string): string {
  if (zoom === "years") return key;
  const date = new Date(`${zoom === "months" ? `${key}-01` : key}T12:00:00Z`);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    ...(zoom === "months"
      ? { month: "long", year: "numeric" }
      : { weekday: "short", day: "numeric", month: "long", year: "numeric" }),
  }).format(date);
}

/** Groups for a zoom (all: one group); newest first when dated. */
function groupsFor(items: readonly PhotoItem[], zoom: Zoom) {
  if (zoom === "all") return [{ key: "all", title: null as string | null, items }];
  const map = new Map<string, PhotoItem[]>();
  for (const item of items) {
    const taken = item.photo?.taken;
    if (!taken) continue;
    const key = KEY[zoom](taken);
    map.set(key, [...(map.get(key) ?? []), item]);
  }
  return [...map.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([key, list]) => ({ key, title: heading(zoom, key), items: list }));
}

function Tile({ item, onOpen }: { item: PhotoItem; onOpen: () => void }) {
  const { photo, index } = item;
  return (
    <button
      type="button"
      aria-label={photo ? photo.alt : `${t.placeholder} ${index + 1}`}
      className="cherry-photo cherry-press"
      onClick={onOpen}
    >
      {photo ? (
        <Image src={photo.src} alt="" fill sizes="120px" className="object-cover" />
      ) : (
        <span aria-hidden className={cn("cherry-photo-ph", `cherry-photo-ph--${index % 6}`)} />
      )}
    </button>
  );
}

/**
 * Photos (R2.4 part 2; board "Photos"): my photos (the old About grid's `profile.photos`) in a
 * library grid; Years / Months / Days group them by `taken` (disabled while no photo is dated),
 * All is every photo; the glass tab bar's Collections shows one album per `collection` (desk,
 * places, people), and its search opens cherryOS's Search. Tap a photo for the viewer. Until the
 * photos exist the grid shows marked placeholders.
 */
export function PhotosApp() {
  const real = profile.photos;
  const items: PhotoItem[] =
    real.length > 0
      ? real.map((photo, index) => ({ photo, index }))
      : Array.from({ length: PLACEHOLDERS }, (_, index) => ({ photo: null, index }));
  const dated = real.some((p) => p.taken);
  const albums = PHOTO_COLLECTIONS.map((c) => ({
    id: c,
    items: items.filter((i) => i.photo?.collection === c),
  })).filter((a) => a.items.length > 0);

  const [zoom, setZoom] = useState<Zoom>("all");
  const [tab, setTab] = useState<"library" | "collections">("library");
  const [album, setAlbum] = useState<PhotoCollection | null>(null);
  const [viewing, setViewing] = useState<{ list: readonly PhotoItem[]; at: number } | null>(null);

  const shown = album ? (albums.find((a) => a.id === album)?.items ?? []) : items;
  const groups = groupsFor(shown, album ? "all" : zoom);

  return (
    <div className="cherry-app-dark relative h-full">
      <div data-cherry-scroll data-lenis-prevent tabIndex={-1} className="cherry-scroll">
        <AppHeader
          title={album ? t.collections[album] : t.title}
          sub={
            real.length > 0
              ? `${t.count(shown.length)} · ${t.subtitle}`
              : `${t.placeholderCount} · ${t.subtitle}`
          }
          trailing={
            album ? (
              <button
                type="button"
                className="cherry-glass cherry-glass--dark cherry-pill-btn cherry-press"
                onClick={() => setAlbum(null)}
              >
                <ChevronLeft className="-ml-1 size-5" />
                {t.tabs.collections}
              </button>
            ) : null
          }
        />

        {tab === "collections" && !album ? (
          <ul className="cherry-albums">
            {albums.length === 0 ? <li className="cherry-app-sub">{t.empty}</li> : null}
            {albums.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  className="cherry-album cherry-press"
                  onClick={() => setAlbum(a.id)}
                >
                  <span className="cherry-album-cover">
                    {a.items[0]?.photo ? (
                      <Image src={a.items[0].photo.src} alt="" fill sizes="180px" className="object-cover" />
                    ) : null}
                  </span>
                  <span className="mt-1.5 block text-[15px] font-semibold">{t.collections[a.id]}</span>
                  <span className="block text-[13px] text-[var(--cherry-label)]">{a.items.length}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          groups.map((g) => (
            <section key={g.key}>
              {g.title ? <h3 className="cherry-photo-group">{g.title}</h3> : null}
              <div
                className="cherry-photo-grid"
                style={{ gridTemplateColumns: `repeat(${COLS[album ? "all" : zoom]}, minmax(0, 1fr))` }}
              >
                {g.items.map((item, i) => (
                  <Tile key={item.index} item={item} onOpen={() => setViewing({ list: g.items, at: i })} />
                ))}
              </div>
            </section>
          ))
        )}
        <div className="h-[calc(var(--cherry-bottom)+150px)]" />
      </div>

      {/* The board's floating controls: the zoom levels, then the glass tab bar and search. */}
      <div className="cherry-photo-bar">
        {tab === "library" && !album ? (
          <div className="flex gap-2" role="group" aria-label={t.title}>
            {ZOOMS.map((z) => (
              <button
                key={z}
                type="button"
                aria-pressed={zoom === z}
                disabled={z !== "all" && !dated}
                className="cherry-glass cherry-glass--dark cherry-seg cherry-press"
                onClick={() => setZoom(z)}
              >
                {t.zoom[z]}
              </button>
            ))}
          </div>
        ) : null}
        <div className="flex items-center gap-3">
          <div className="cherry-glass cherry-glass--dark cherry-tabs" role="group">
            {(["library", "collections"] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                disabled={id === "collections" && albums.length === 0}
                className="cherry-tab cherry-press"
                onClick={() => {
                  setTab(id);
                  setAlbum(null);
                }}
              >
                {t.tabs[id]}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label={t.tabs.search}
            className="cherry-glass cherry-glass--dark cherry-round-sm cherry-press"
            onClick={openSearch}
          >
            <Search className="size-[18px]" />
          </button>
        </div>
      </div>

      {viewing ? (
        <PhotoViewer list={viewing.list} start={viewing.at} onClose={() => setViewing(null)} />
      ) : null}
    </div>
  );
}
