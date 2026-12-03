# R2 progress

Frames: `stuff/reference/r2/` (gitignored). One section per chunk: what's done, what's left,
decisions.

---

## R2.1 Desk shape and home — part 1 of 2 (2026-12-03)

### Done
- **desk.glb replaces room.glb** (`content/chapters.ts`, the gate's preload: 125 KB gzipped).
  `room.glb` and `content/screen.ts` (the code on the old laptop) are deleted.
- **Objects** (`content/room.ts`): the 13 nodes, ids 0–12 in this order: laptop, lamp, speaker,
  camera, controller, phone, can, keyboard, mouse, poster1–3, plant. `uHot[13]`,
  `ROOM_OBJECT_COUNT` 13. Shares add up to 75%, ambience 25%.
- **Drawn faces** (`canvas/shapes/deskTextures.ts`): the laptop's mini tictacOS desktop (menu bar,
  a Files window, a filled window, an 8-icon dock), the phone's lock screen (21:44, a date bar,
  the cherry, a teal widget), the three posters (FRANTZ, MODAL SOUL, ENTERGALACTIC as original
  type designs). Drawn on small canvases in SF Pro Display Bold, as **channel masks** (red teal,
  green amber, blue white, red + green the shape's own mix; alpha = density), so no palette value
  lives in code. Sampled as kind 1; screens keep their row in `aRoom.w` (the intro types them in
  by row, `SCREEN_ROWS` 11), posters are always shown. Face planes were measured from the mesh
  (largest flat faces): laptop screen insert, phone front, poster quads.
- **Shapes** (`canvas/shapes/room.ts`): rewritten for the desk. No steam (kind 8 and `uSteam`
  removed everywhere), no screen cursor (kind 2 unused). The pool sits between the laptop and
  the speaker under the lamp's head (`roomGeometry.pool / shade / bulb`, measured from the lamp).
- **Desktop view:** fitted to 5.85 wide, tilt **14°** (was 25°; the board's desk is flatter),
  lift 0.2.
- **Phone layout:** the board's two rows. The wall (ivy and posters, `PhonePlace.y` = the height
  their bottom sits at), then the laptop and lamp, then the phone, speaker and camera, then the
  can and controller at the edge. The keyboard and mouse aren't on the phone desk (they become dust). The
  lamp, pool and cone are on phones now (the old room had no lamp there). Fitted to 1.62 wide,
  lift 0.06, tilt 40° (unchanged).
- **Light theme:** white marks (21:44, FRANTZ) use a darker grey in light (0.18, was 0.42) so they
  read as dark ink.
- **Intro** (`app/page.tsx`): from lg, `pl-[30.3vw]` and 108 px under the nav: (436, 137) at 1440,
  as drawn. Line 2 is the board's "This is my actual desk. Everything on it opens." The hint row's
  last item is "` the keyboard opens the Terminal" (was the Hand hint). Phone hint: "Or jump
  straight in:".
- **Clicks** (`roomActions.ts`): laptop → /work, phone → /about, controller → /arcade, camera →
  Hand mode, speaker → the island player, lamp → theme, can → Now card, keyboard → Terminal, ivy
  → secret. Mouse and posters: none. Until the interfaces exist (R2.2+), these are the old pages.
  Focus morph: the laptop also holds Skills, the phone also Contact (`alsoPages`).
- **Keys:** `H` toggles Hand mode as well as `A` (both lit on the ? overlay).
- **Tags:** the old style with the new labels: "03·04 tictacOS", "02·06 cherryOS", "05
  JoyStation", "H Tony", "Smokify", "· Now", "T Lights" (new `place: "right"`, beside the lamp),
  the poster titles. Keyboard, mouse and ivy have none.
- **Fallback cards** (no WebGL): the six devices, in the old card style.
- **Now card:** `content/now.ts` chunk R2.1, total 95 (79 + R2's 16).

### Checked
- `typecheck`, `lint`, `test` (156) and `build` pass. No console errors in any run.
- Screenshots: 1440 dark, light, laptop hover, reduced motion (the settled desk), a first visit
  through the gate (name → desk), and 390 dark (two rows, clear of the title and the chips).
- Clicks in the browser: every device above does what's listed; the phone's first tap opens the
  sheet ("03 Work … Or tap the laptop again") and the second opens /work.
- **Performance (production):** idle frames p50 6.1 / p95 6.2 ms, 0 over 20 ms. The desk's longest
  single compute task is 38 ms (dev; 71 before the images were drawn in their own idle steps).
  The ~300 ms and ~160 ms long tasks after load are **from before R2.1**: the previous commit's
  build has the same ones (300–430 ms at ~0.75 s, ~160 ms at load). Probably three / WebGL
  start-up; a 10.4 follow-up.

### Left
Nothing from part 1; see part 2 below.

### Decisions
- Frames and icons stay in `stuff/` (CLAUDE.md updated).
- The hover card for posters (album card, "Play in Smokify") waits for Smokify (R2.5).
- The mouse is decorative. `H` = Hand mode, alongside `A`.
- Speaker → island player and keyboard → terminal drawer until `/music` (R2.5) and
  `/work?app=terminal` (R2.3) exist.
- The desk images are drawn in code, not loaded as files (no new requests, theme-aware colour).

### [manual] for Nasheet
- The desk by eye at your screen sizes, especially the ivy's right edge against the intro (they
  nearly touch at 1440) and whether the 14° view feels right.
- The phone layout on a real phone (the board's frame seems taller than 844).
- 60 fps on the low-end laptop and a mid-range phone with the desk (60k points, unchanged).

---

## R2.1 Desk shape and home — part 2 of 2 (2026-12-03) · **R2.1 done**

### Done
- **Object data** (`content/room.ts`): per object its `icon` (`AppIconId`), the board's `line`,
  `apps` (laptop: Projects, Skills, Terminal, Orchard, Résumé; phone: Me, Messages, Photos,
  Smokify, Indore), `keys` (laptop 3 · 4, phone 2 · 6, camera H, controller 5, speaker M, lamp T,
  keyboard `), `where` (the card footer: /work, /about, Hand mode, /arcade, In the island, No
  page), the sheet's `cta`, and `roomChips`. `action` and `key` are gone. `roomInfo()` is the one
  reader (card, sheet, chips, hidden links, fallback cards).
- **Icons** (`components/home/AppIcon.tsx`, server-safe, sizes 28 / 32 / 40 / 48): tictacOS =
  your cherry mark on a light tile, cherryOS = the cherry on a dark tile (the iOS dark icon), the
  rest are lucide glyphs or drawn here (Smokify: three smoke curls; Tony: an aperture; JoyStation:
  a gamepad; Orchard: a globe, not a compass). `components/media/icons/CherryMark.tsx` is your
  SVG mark as an inline icon. Tile colours are tokens (`--color-app-*` in `globals.css`), the same
  in both themes.
- **Hover card v2** (`HoverCard.tsx` + `AppRow.tsx`): icon, name, line, ↗; the apps row for the
  two computers; "Click, or [3] · [4]" and the footer text. The six devices, the can and the
  keyboard have cards; the posters, mouse and ivy don't.
- **Tags:** placed as on the board; "T Lights" now sits beside the arm (`tag.at`, fractions of the
  box) instead of past the base.
- **Phone:** the sheet (icon, name and line, apps row, "Open cherryOS →", "Or tap it again"),
  the white pin with just the name, and the chip row (cherryOS, tictacOS, JoyStation, Smokify,
  each with its icon; Smokify is a small client button, `RoomActionButton`).
- **Island peek:** "01 Home → 03·04 tictacOS ↵" for any object with a card (was pages only).
- **Hidden links:** "tictacOS: Work, Skills and a Terminal. Opens the laptop." and so on.
- **No-WebGL cards:** the six devices with icon, name and line.

### Checked
- `typecheck`, `lint`, `test` (156) and `build` pass; no console errors.
- Hover screenshots of all six devices at 1440 (dark), the laptop hover in light, phone 390 idle
  (chips) and the first tap on the phone and on the laptop (sheet), the no-WebGL cards at 1440
  and 390 (Chromium with WebGL off).
- First-load JS on `/`: **214.7 KB** (+0.5: the chip row's icons and the Smokify button).

### Decisions
- The cherryOS icon is your dark iOS tile, not the board's red one (your asset wins).
- Tony's line drops "Playback opens Photos." until Photos exists (R2.12). Smokify's footer says
  "In the island" until /music exists (R2.5).
- No chip for Tony on phones: Hand mode needs a laptop.

### [manual] for Nasheet
- The icons by eye (the dark cherryOS tile is low-contrast on the dark card), and the lines.

---

## R2.1 follow-up: a static, denser desk (2026-12-03, Nasheet: "remove the hover particle effect,
keep it static, add more particles, build it like the reference")

The reference is the Home v3 board's idle frame (no separate photo exists in the repo).

### Done
- **Static on Home** (`particles.vert.glsl`, `Particles.tsx`): no drift, no pointer push or click
  ripples (mouse or hand), no 3° lean toward the pointer while the desk is shown. Other pages are
  unchanged.
- **Hover:** the hot object brightens (colour 1.35x); the rest dim to 35% (the board's number).
  The 1.25x size pop is gone.
- **More particles:** `MAX_PARTICLES` 60k → **100k**; tiers high 100k, medium 60k, low 30k
  (`lib/quality.ts`; CLAUDE.md §6 updated). The ambience went from 25% to 14%, so the objects get
  86%: object shares are now relative and normalised (`room.ts` `counts()`).
- **Brighter objects:** desk objects draw 1.15x bigger at 1.3x alpha (clamped), screens and
  posters 1.05x.
- **Keyboard** share 0.045 → 0.02 and the mouse 0.01 → 0.006: a faint band, as on the board.

### Checked
- `typecheck`, `lint`, `test` (156), `build`.
- Screenshots: 1440 dark idle, laptop hover (others dimmed, nothing moved), 1440 light, 390 dark.
- **Production at 100k:** idle frames p50 6.1 / p95 6.2 ms, 0 over 20 ms (3 runs). Long tasks after
  load: ~75–90 ms at load and ~190–200 ms at ~0.6 s, both smaller than the previous commit's
  baseline (160–175 and 300–430). The desk's longest compute task: 40 ms (dev).

### [manual] for Nasheet
- 60 fps on the low-end laptop and a mid-range phone: the high tier now draws 100k points twice
  on Home (the reflection). If a device struggles, the PerformanceMonitor steps it down to 60k /
  30k; tell me if that kicks in too often.
