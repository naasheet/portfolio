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

---

## R2.2 Device shell and routing — part 1 of 3 (2026-12-04)

Frames: the first slice of each device board (`R2.3_tictacOS_01`, `R2.4_cherryOS_01`,
`R2.12_tony_01`, `R2.6_joystation_01`, `R2.5_smokify_01`) and the home board's "What each object
opens" table (`R2.1-R2.7_home_05`). The prompt's `docs/frames/r2/` doesn't exist; the frames are in
`stuff/reference/r2/`.

### Done
- **Route → device + app** (`content/devices.ts`): `devices` (name, icon, route, apps; the first
  app is the default) and `deviceRoutes`. `deviceAt(path, search)` is the one rule:
  `/work` laptop · files, `/work/[slug]` laptop · orchard, `/skills` laptop · cherry (About This
  Cherry), `/about` phone · contacts, `/contact` phone · messages, `/arcade` controller · home,
  `/arcade/<app>` that app (slice, stack, trophies; else home), `/music` speaker · player.
  `?app=<id>` picks another app of the same device (`/work?app=terminal`); an unknown id is
  ignored. The camera (Tony) has no route: it's an overlay (part 3, R2.12).
- **Route groups:** `app/(laptop)/{work,skills}`, `app/(phone)/{about,contact}`,
  `app/(controller)/arcade`, `app/(speaker)/music`. Each group's `layout.tsx` renders
  `<DeviceShell device="…">`, so moving between routes of one device keeps the shell mounted
  (checked: the same element from /about to /contact). URLs are unchanged.
- **`/music`:** a placeholder ("Smokify", one line) inside the speaker's shell; in the sitemap.
  `lib/seo.ts` `routeMetadata()` for routes outside the six pages.
- **Store:** a `device` slice (`id`, `app`). Written only by `components/layer/DeviceWatcher.tsx`
  (persistent layer, inside a Suspense boundary for `useSearchParams`), which also keeps
  `html[data-device]` in step. ThemeScript sets `data-device` before paint from the same table, so a
  reload never flashes the nav.
- **DeviceShell** (`components/devices/DeviceShell.tsx`): focus trap (`useFocusTrap`, first focus on
  the shell itself; Tab never left it in 60 presses), the device bar (the device's icon, "tictacOS ·
  Files", "Esc put it down", a close button) where the nav row sits, `data-app`.
- **Nav hidden** while a device is open (`:root[data-device] .site-nav`: slides up, then
  `visibility: hidden`, out of the Tab order). Your call (R2.2 questions): R2.8 can bring the
  island back over devices.
- **Opening / closing** (`lib/devices.ts`): `openDevice(router, device, app?)` pushes the route at
  once; every desk path (click, hidden links, phone sheet, chips, keys 2–6) goes there.
  `closeDevice(router)`: Back when the desk pushed this very path (`cameFromHome()` in
  `pageTransition.ts`, set by `navigate()` from `/`, with the exit fade first: `leaveBack()`), else a
  push to `/` (a direct load, or deeper in the device). Esc is the last step of the Esc chain (chat
  → terminal → island card → device); the bar's button does the same.
- **Desk objects** (`content/room.ts`): `opens: { kind: "device", device }` for the laptop, phone,
  controller and **speaker (now `/music`, "Open Smokify")**; `alsoPages`, `roomObjectForPage` and
  the `music` action are gone. The camera stays Hand mode, the keyboard the terminal drawer, until
  Tony (R2.12) and tictacOS's Terminal (R2.3).
- **Canvas** (`RouteMorph.tsx`): a device route keeps the desk, pulled toward the background
  (`DEVICE_FADE` 0.8), so opening a device dims the desk and closing it brightens it again (0.9 s
  with the page). The page shapes (sphere, laptop, rings, controller, envelope), their placements
  and R.4's focus / burst morph aren't on any route now; the shapes stay registered for
  `particles <shape>`. The desk no longer turns or lifts with a page's scroll (`Particles.tsx`:
  the scroll response × (1 − uRoom)).
- **Transition for now:** the 2.5 page transition (300 ms; reduced motion a 200 ms fade). A direct
  load shows the device already open (the first page of a visit never animates).

### Checked (production build, headless Chromium)
- `typecheck`, `lint`, `test` (**175**, +19: `lib/__tests__/devices.test.ts`), `build`.
- Every route opens the right device and app (bar text): the 7 routes above, `?app=terminal`,
  `/work/eco-waste-analyzer` (Orchard); `/`, `/terminal`, `/dev` have no device and show the nav.
- **Desk → laptop → scroll to 699 → Esc → `/` (went Back) → Forward → `/work` at 699 → Back → `/`.**
- Direct load `/contact` → Esc → `/` (pushed) → Back → `/contact`; the close button → `/`.
- `html[data-device]` is already set at DOMContentLoaded on a direct load.
- Screenshots: 1440 light (/work), 1440 dark (/about), 390 dark (/contact). No horizontal scroll at
  390. Reduced motion: open and close are the 200 ms fade (`.page` transition opacity 0.2 s).
- Console: only three's `THREE.Clock` deprecation warning, which was there before.
- First-load JS on `/`: **216.2 KB** (+1.5: DeviceWatcher and the device table, which run on load).

### Left (parts 2 and 3)
- **Part 2:** the laptop (dolly into the screen 0–600 ms, bezel past the edges 600–850, boot with
  the cherry and a thin bar 850–1900 on the first visit only; login stays R2.3) and the phone (lifts
  off the stand, turns upright and flies to the centre 0–700, desk blurs to 10 px at 45% from 400,
  screen wakes at 700). Close reverses. Phones (< 768 px): one shared "grow from the tapped
  object to full screen" (~450 ms) for every device (your call). Plan: the desk is static, so once a
  device has settled the canvas can stop rendering and a CSS blur costs only one composite.
- **Part 3:** the camera (zoom into the lens + the round eyecup vignette 0–650; it needs an
  overlay open path with no route: a store flag, not DeviceWatcher's URL), the controller (blue
  glow, zoom past it 0–500, light streaks 500–1300; the mark and Who's playing are R2.6) and the
  speaker (rings from the speaker, then the sheet up with a 450 ms spring; down on close).

### Decisions
- Nav and island hidden while a device is open; the shell's bar is the way back.
- The speaker opens `/music` now.
- Phones get one shared full-screen grow instead of the five desktop moves (part 2).
- Pages moved into route groups (URLs unchanged).
- Inside the shell, the old pages still scroll the document (Lenis, ScrollTrigger, scroll memory
  unchanged) until each interface has its own windows (R2.3–R2.6).
- `DEVICE_FADE` 0.8 (0.7 competed with the text in light theme).

### Known
- **Phone desk behind a device:** in dark, the phone layout's ivy and posters still glow behind the
  page (100k points in 1.62 units add up under the additive blend, so the fade dims each point but
  not the pile). The real cherryOS screen (R2.4) and part 2's full-screen open cover it; if not,
  fade harder on phones.
- With `cacheComponents`, Next keeps the last route hidden (React Activity) after a navigation, so a
  closed shell stays in the DOM, hidden, with its effects (the focus trap) unmounted.
- Island alerts (theme, sound) aren't visible while a device is open (the nav is hidden).

### [manual] for Nasheet
- The bar (icon, "tictacOS · Files", "Esc put it down", ✕) and the hidden nav on your screens;
  whether the dimmed desk (0.8) is right behind the pages in both themes.
- Back / Forward and Esc on a real phone (the system Back gesture).

---

## R2.2 Device shell and routing — part 2 of 3 (2026-12-04)

Frames: `R2.3_tictacOS_01` (Opening the laptop) and `R2.4_cherryOS_01` (Picking up the phone).

### Decisions (Nasheet: "go" on the recommendations)
- **The phone expands to full screen** at ~1000 ms for now and the page fades in; R2.4 keeps it in
  hand with cherryOS inside.
- **Opaque screens:** the laptop and the phone (and every device below 768 px) have an opaque
  `bg/base` screen behind the page, so on those routes the desk no longer shows behind the page
  (`deskFade()`: 0 for laptop and phone, `DEVICE_FADE` 0.8 for the rest). Once a device covers
  the view, **the canvas stops drawing** (`ui.canvasCovered`, FrameDriver; one frame on resize).
- **The boot plays once per browser** (`localStorage["tictacos-booted"]`; /dev "Devices" → Replay).

### Done
- **Laptop (desktop):** `canvas/particles/dolly.ts` moves the camera from rest straight onto the
  screen's normal until the screen fills `LAPTOP_SCREEN_FILL` (0.86) of the view, facing it square
  (0.6 s, `power2.inOut`; RouteMorph → `deviceTo`). The shader keeps the laptop crisp (its points
  shrink back toward their resting size) and puts the rest out of focus (×2.6 size, 20% alpha);
  points are capped at 72 px and fade right at the lens. The DOM bezel
  (`tictacos/LaptopStage.tsx`: black screen, 1.8% frame) is sized to the same rectangle, fades
  in at 0.5 s, and scales past the edges 0.6–0.85 s. First visit: the boot (black, the cherry,
  a 160 px bar filling 0.85–1.9 s), then the page fades in (250 ms). Later visits: the page at
  0.85 s. The room layout now carries the laptop's screen face (`RoomLayout.screen`, shape units).
- **Phone (desktop):** `cherryos/PhoneStage.tsx`: a 402 × 874 screen in a 12 px frame with the
  Dynamic Island. It starts on the particle phone's projected box (`room.view`), tipped back 24°
  and leaning 9°, and flies upright to the centre (x and y on different curves, so it arcs) at
  86% of the view's height, 0–0.7 s; its particles fade out as it lifts (`uLift`, 0.25 s). The
  desk blurs (10 px) under a 55% scrim (the frame's 45% brightness) from 0.4 s, and the screen
  wakes at 0.7 s to a plain lock screen: the date and time where I am (written after mount;
  `new Date()` in render breaks the prerender). Then, for now, it grows to full screen (1.0 s)
  and the page fades in (1.2 s).
- **Phones (< 768 px), every device:** a solid card (`surface/solid`, hairline border) grows from
  the tapped object's box to full screen (0.45 s, `power3.inOut`), then the page fades in.
- **Desktop controller and speaker:** a 300 ms fade until their moves (part 3).
- **Close reverses** (Esc or ✕): the page fades out, revealing the stage where the open left it.
  The laptop's bezel shrinks back onto the particle screen and hands over (the canvas then dollies
  out over Home, 0.6 s). The phone shrinks back into your hand and flies down to the stand (the
  desk un-blurs, the particle phone comes back). On phones the card shrinks back to the object.
  Esc during an open runs the open backwards (2× speed). **Browser Back** gets only the canvas
  half (the shell is gone at once): the dolly out, the particle phone fading back.
- **Plumbing:** `navigate()` from `/` to a device route pushes at once and sets the desk-open flag
  (`peekDeskOpen` / `takeDeskOpen`): the shell (layout effect, before paint) plays its move; the
  template (whose layout effect runs after its children's) takes the flag and skips its own enter.
  `closeDevice()` waits for the shell's registered closer (`setDeviceCloser`), then goes Back /
  home with no second exit fade. Moves: `components/devices/moves.ts` (timelines and timings).
  The canvas follows the route only (`device.id` → dolly / lift), never the DOM.
- **Device CSS:** `tictacos/tictacos.css` and `cherryos/cherryos.css`, plain global CSS with a
  `tictac-` / `cherry-` prefix. **CSS Modules don't work in this project**: the Turbopack rule in
  `next.config.ts` sends every `*.css` through `@tailwindcss/turbopack` as global CSS, so a
  `.module.css` compiles unhashed and its import exports nothing (found in QA: the boot rendered
  unstyled).

### Checked (production build, headless Chromium)
- `typecheck`, `lint`, `test` (175), `build`; console: only three's `THREE.Clock` warning (old).
- **Laptop, first visit, timed per frame from the key press:** shell at 101 ms (the route commit),
  bezel fading in 572–646, boot from 919, the page fading in 1978–2208; `tictacos-booted` saved.
  Screenshots: the dolly mid-way (the laptop sharp, the ivy out of focus), the bezel landing on the
  particle screen (dark and light), the boot (matches frame 3), `/work` open.
- **Second visit:** no boot. **Canvas paused** once covered: 66 draws, still 66 a second later.
- **Esc on `/work`:** the bezel shrinks back, then `/` (went Back), nav visible.
- **Phone, desktop:** phone visible 0.57 s, scrim 0.57–0.77, wake 0.91–0.96, page 1.36–1.46, then
  the stage hides. Screenshots: lifting off the stand (tilted), in hand (lock screen, blurred desk),
  flying back on Esc; ends on `/`.
- **390, JoyStation and cherryOS chips:** the card grows from the object; ✕ shrinks it back; `/`.
- **Back 400 ms into the laptop's open:** `/`, nav visible, no stage element left visible;
  Forward → `/work` shown in place (page at full opacity).
- **Reduced motion:** no phone, the `.page` 200 ms fade; Esc → `/`.
- **Frames:** this browser runs at a fixed ~27.6 fps (36 ms frames idle, even on `/work` with the
  canvas paused), so it can't measure 60 fps: no frame during the dolly, the open page or the dolly
  out was longer than an idle one (max 36.7 vs 36.5 ms).
- First-load JS on `/`: **216.4 KB** (+0.2: the desk-open flag in `navigate()`; the moves load with
  the device routes).

### Known
- The desk only dollies on the desktop layout; resizing mid-move isn't re-fitted on the DOM side
  (the bezel is sized when it starts).
- Leaving Home mid-intro (the name still forming) opens the device over the name; the intro's
  kill path then settles the desk.
- On Back the DOM half is skipped (by design, part 1's note).

### Left (part 3)
- The camera (zoom into the lens + the eyecup vignette, an overlay with no route: a store flag),
  the controller (blue glow, zoom past it, light streaks 500–1300 ms), the speaker (rings, then the
  sheet up with a 450 ms spring). Until then they fade (desktop) or grow (phones).

### [manual] for Nasheet
- **60 fps during the dolly and the phone's flight** on your laptop and the low-end one (the dolly
  draws 100k points with bigger out-of-focus ones; the phone's backdrop blur is live for 0.3 s).
- The feel: the dolly's speed and the out-of-focus amount (`uDolly` factors in
  `particles.vert.glsl`), the bezel hand-off, the phone's arc and stand tilt (`PHONE` in
  `moves.ts`), the 450 ms grow on a real phone.
- The interim full-screen phone (until R2.4) and the lock screen's red.

---

## R2.2 Device shell and routing — part 3 of 3 (2026-12-04) · **R2.2 done**

Frames: `R2.12_tony_01` (Raising the camera), `R2.6_joystation_01` (Picking up the controller),
`R2.5_smokify_01` (Opening the speaker).

### Decisions (Nasheet: "go" on the recommendations)
- **Tony's placeholder** until R2.12: a black viewfinder with the four focus corners, one line
  and **Start Hand mode** (Hand mode, then the camera is put down). `H` stays Hand mode.
- **Tony has no history entry:** Back leaves Home as usual and Tony closes with it (CameraSlot
  drops the overlay on any route change).
- **Always-dark devices** (Tony, JoyStation, Smokify) follow the site theme behind their pages until
  their interfaces bring their own dark colours (theme can't be scoped to a subtree). Their moves'
  own layers (eyecup, navy, streaks, rings) use their device tokens and are dark in both themes.

### Done
- **Camera → Tony, an overlay:** the store's `device.overlay` (`openDevice` sets it for a device
  with no route; `closeDevice` plays the close, then clears it, no navigation; CameraSlot clears
  it on a route change). `components/devices/CameraSlot.tsx` (persistent layer) renders
  `CameraOverlay` → `<DeviceShell device="camera" overlay>` → `tony/Viewfinder.tsx`. The shell's
  overlay mode: fixed over the desk, always opened with its move, a 200 ms fade under reduced
  motion (no template there). `html[data-device]` covers the overlay too (DeviceWatcher), so the
  nav hides; Home's text, tags and hover card fade out under any open device
  (`html[data-device] [data-intro-fade], [data-room-overlay]`). Keys 2–6 are off while it's open.
- **Raise to eye (desktop):** the canvas dollies into the lens (`DOLLY_AIM.lens`: the front face,
  40% across and 30% up the camera's box, ending with the body 1.4 view widths wide; 0.65 s,
  power2.in) while `tony/TonyStage.tsx`'s eyecup tightens (a 1024 px black square with a soft 24 px
  hole, scale 35 → 1.7 over 0.55 s, transform only), then black (0.1 s), then the viewfinder
  (0.25 s). Close: the viewfinder fades, the eyecup opens again (0.5 s), then the canvas dollies
  out.
- **Controller (desktop):** the canvas zooms straight through the controller (`DOLLY_AIM.past`,
  0.5 s, power2.in) while `joystation/JoyStationStage.tsx`'s blue glow blooms where it sat and
  swells; the console's navy comes in from 0.35 s; 60 streaks (blue / cyan / violet, fixed widths
  by index) race in to the centre and collapse, each in its own window across 0.5–1.3 s; the page
  fades in at 1.3 s. Close: the page fades, the streaks burst outward, the navy fades, then the
  canvas pulls back.
- **Speaker (desktop):** three mint rings ripple out from the speaker (`smokify/SmokifyStage.tsx`,
  0.12 s apart, 0.7 s each), and the page rises as a sheet from 0.2 s: 450 ms on `back.out(1.1)`
  (a small overshoot). Close: the sheet slides down (0.35 s), then the desk. No canvas move.
- **Every device now has an opaque screen**, so `DEVICE_FADE` / `deskFade()` are gone: the desk is
  at full strength under every move and the canvas pauses once a screen covers it.
- **Phones** keep the shared grow for all five (Tony grows from the camera).
- **Dolly** (`canvas/particles/dolly.ts`): `DOLLY_AIM` screen / lens / past; `liveDevice.aim`.
- **Device CSS:** `tony/tony.css`, `joystation/joystation.css`, `smokify/smokify.css` (prefixed
  global CSS, as in part 2).

### Found in QA
- **React 19 holds a Suspense reveal back ~300 ms.** With `next/dynamic` the eyecup appeared 321 ms
  after the click (the overlay flag was set at 13 ms) even with the chunk preloaded. CameraSlot now
  loads the module itself and renders it directly (no Suspense): 19 ms. Remember this for any
  lazily loaded piece that must start with a canvas move.
- The idle preload never fired on Home (the canvas draws every frame, so the browser is never
  idle): `requestIdleCallback` now has a 2 s deadline.

### Checked (production build, headless Chromium)
- `typecheck`, `lint`, `test` (175), `build`; console: only three's `THREE.Clock` warning.
- **Tony:** opens over `/` (URL unchanged), nav hidden, "Tony · Photo", focus trapped; eyecup at
  19 ms, scale 35 → 1.7 by ~850 ms, black, the viewfinder from ~930 ms (screenshot); Esc: the
  viewfinder fades, the eyecup opens 35× by ~650 ms after Esc, the overlay is gone, nav back.
  **Back with Tony open** → `/work` (the previous page), overlay gone. **Reduced motion:** no
  eyecup, the viewfinder at full opacity by 600 ms; Esc closes it. **390:** the card grows from the
  camera (screenshot).
- **Controller:** the glow at 250 ms (screenshot), navy and streaks converging at 750 ms
  (screenshot), "JoyStation · Home" open; Esc → `/`.
- **Speaker:** a ring and the sheet mid-rise at 300 ms (screenshot), open with no transform left;
  Esc → `/`.
- First-load JS on `/`: **216.7 KB** (+0.3: CameraSlot; the overlay itself loads after).

### [manual] for Nasheet
- The feel of each move by eye: the eyecup's tightening and the lens aim (`LENS` / `LENS_FILL` in
  `dolly.ts`), the streaks (count, speed, colours in `joystation.css`), the rings and the sheet's
  overshoot (`SPEAKER` in `moves.ts`).
- 60 fps during the controller's 60 streaks and the eyecup on your laptops.
- The copy: Tony's line and button (`deviceCopy.tony`), the camera's card footer "Tony" and sheet
  button "Open Tony".

### R2.2 follow-ups (for later chunks)
- R2.3 / R2.4 / R2.5 / R2.6 / R2.12 replace each placeholder page inside its shell; the shell, the
  moves and the canvas half stay. When an interface has its own scrolling windows, drop the
  document scroll inside the shell.
- Always-dark interfaces bring their own colour tokens (their folders' CSS) for their screens.

---

## R2.3 cherry tictacOS (laptop) — part 1 of 4: the desktop (2026-12-04)

Frames: `R2.3_tictacOS_01`–`06`. Nasheet: "replicate the macOS interface; almost everything should
be like macOS" — so layout, type, materials and motion follow macOS closely, while every logo,
icon, wallpaper and sound stays original (CLAUDE.md's R2 brand rule: the cherry stands in for the
apple; the dock icons are drawn for the site).

### Decisions (Nasheet: "go" on the plan's recommendations)
1. **Windows outlive routes.** A window store owned by the device (`tictacos/windows.ts`), the
   desktop mounted once in the laptop's layout; each app window renders from `content/`. The URL
   follows the window you open (a quiet push: `navigate(…, { quiet: true })`, no page
   transition); focusing a window doesn't navigate. The route's page stays in the HTML (visible on
   phones until part 4, hidden on the desktop) for no-JS visitors and search engines.
2. **Files' sidebar:** Case studies / Side projects by `hasCaseStudy`; tags are the real `domain`s.
3. **Storage** (part 3): each area's share of skills, "skills per area", `TODO(content)` for the
   real time split.
4. **About This Cherry** from `profile`; the spec jokes in `content/tictacos.ts` (TODO(content)).
5. **Terminal** (part 3): inside the laptop and on the desk ` opens the Terminal window; the drawer
   stays elsewhere; phones keep /terminal.
6. **Dock out-links:** Mail → /contact, Smokify → /music, JoyStation → /arcade, Tony → put the laptop
   down, then the camera; CV → the résumé PDF (a new tab for now; Orchard in part 2).
7. **Both themes now:** dark from the board, light is the proposal.

### Done
- **Desktop** (`tictacos/Desktop.tsx`): the wallpaper (original: cherry, teal and amber light over
  near-black with faint contour lines; a daylight version), the menu bar, the windows, the dock,
  and the login / boot / sleep screens. Route → window: /work Files, /work/[slug] Orchard on that
  case study, /skills About This Cherry, /work?app=terminal Terminal.
- **Menu bar** (`MenuBar.tsx`, `Menus.tsx`): 28 px, 13 px text, blurred and saturated glass (on
  its own layer, so the menus' blur sees the desktop). The cherry menu (About This Cherry; System
  Settings and Recent Items disabled until part 3; Force Quit closes every window; Sleep; Restart
  replays boot → login; Put the laptop down, Esc). The front app's bold name and its menus (Files:
  File Edit View Go Window Help; Orchard adds History and Bookmarks; Terminal has Shell), each with
  real items (Close Window ⌘W, Minimise ⌘M, Zoom, Bring All to Front, the open windows, Go ›
  Projects, History Back / Forward, Help › Keyboard Shortcuts) or disabled ones until their part.
  Menus open on press, switch on hover once one is open, ← → between menus, ↑ ↓ items, Return
  picks, Esc closes (without putting the laptop down); 120 ms fade, highlight #2E7CF6. Status
  items: now playing (when music is on; click plays / pauses), battery, Wi-Fi, Spotlight (part 3,
  disabled), Control Centre (Dark appearance, Sound, Hand mode: the real toggles), and the clock
  ("Fri 4 Dec 23:29" in my time zone, written each minute without re-rendering).
- **Windows** (`Window.tsx`): 12 px corners, #1E1E20 with a 0.5 px edge (light: #F6F6F7), a heavy
  shadow when focused and a lighter one when not; traffic lights in colour only while focused or
  hovered, glyphs on hover; drag by the title bar (constrained to the desktop); double-click the
  title bar or the green light zooms. Motion from the board: open from 94% on a spring (stiffness
  420, damping 32), close in 180 ms, minimise as a simple genie (scaleY first, then into its dock
  icon, 420 ms). Two layers so the drag and the motion never share a transform. ⌘W, ⌘M, ⌥⌘⎋.
- **Dock** (`Dock.tsx`, `TictacIcon.tsx`): Files, Orchard, Terminal, About This Cherry, CV, Mail,
  Smokify, JoyStation, Tony | Put the laptop down, Trash. 50 px icons, magnification up to 1.55×
  with a cosine falloff over two icons, the neighbours moving aside and the glass stretching
  (transforms only, no React state on pointer moves); labels above; running apps get a dot;
  launching bounces twice (2 × 220 ms). Reduced motion: none of that.
- **Files** (part 1 of it): the sidebar (Projects, Case studies, Side projects; Recents and
  Downloads dimmed; Nasheet's Laptop; tags), the toolbar (back / forward, Projects, icons / list,
  share, search: list, share and search later), the four real projects as documents in their
  board colours, click to select (blue name), double-click or Return opens (a case study in
  Orchard, else the live site / repo), and the footer "4 items · 1 case study · …".
- **About This Cherry:** the small fixed window: the red cherry tile, name, title, Chip / Memory
  (years active) / Startup disk / Based in / Serial (my degree), More Info… (part 3), the legal
  line.
- **Orchard** (part 1 of it): the browser window with back / forward and the address bar showing
  the real route; inside, the project's title and summary and a line that the case study comes
  next. **Terminal:** the site's terminal in a window (same session and history as the drawer).
- **Login** (deferred from R2.2): after the first visit's boot and after Restart: the date and a
  96 px clock over the blurred wallpaper, the avatar, my name, "Press Return", "Guest login · no
  password"; it logs in by itself 500 ms after it shows (Return or a click skips), then the route's
  window springs open. No menu bar or dock behind it.
- **Sleep:** the screen goes black; a click or any key wakes it (and that key does nothing else).
- **Shell:** the generic device bar is hidden on the laptop from 768 px (the menu bar replaces it).
- **`navigate(…, { quiet: true })`** (`pageTransition.ts`): a push that leaves the page where it
  is (no exit, no enter, no scroll placement); the template takes it.

### Found in QA
- **Tailwind's default palette is off** in this project (`--color-*: initial`): `bg-white/70`,
  `text-white` and friends silently do nothing. Device interfaces use their own tokens
  (`--tt-white-70` …) through `bg-[var(--…)]`.
- **A `backdrop-filter` (or `filter`) element is a backdrop root:** a blurred child inside it only
  blurs that element. The menu bar's glass is a separate layer, and the dock has no filtered parent.

### Checked (production build, headless Chromium)
- `typecheck`, `lint`, `test` (175), `build`; no page errors; console: three's `THREE.Clock` only.
- `/work` loads into the desktop with Files focused (screenshot, dark and light). Dock → About This
  Cherry: URL `/skills`, Files inactive (grey lights), menu bar "About This Cherry" (screenshot).
  The cherry menu (screenshot); Esc closes it and stays on `/skills`. ⌘M minimises About (opacity
  0, genie into the dock). Dock → Files: URL `/work`, "Files". Dragging the title bar moved Files
  100 px. Dock hover magnifies with the label above (screenshot).
- **Desk → laptop, first visit:** boot, then the login at ~2.35 s (screenshot, matches frame 4),
  gone by ~3.8 s with Files open. Sleep → black; Esc wakes and stays on `/work`.
- **390:** the old Work page, no tictacOS, no sideways scroll. **Reduced motion:** windows appear
  with no transform (opacity only), no magnification or bounce.
- First-load JS on `/`: **216.8 KB** (+0.1; tictacOS loads with the laptop's routes).

### Left (parts 2–4)
- **Part 2:** Files' list view, keyboard selection (arrows), Quick Look on Space ("Open in
  Orchard"), Recents; Orchard with the existing case-study page inside (scrolling in the window:
  the reading progress, contents and count-ups adapted to a scroll container), and the résumé PDF
  in Orchard (CV in the dock).
- **Part 3:** System Settings with the Storage view (More Info…, the cherry menu's System
  Settings), Spotlight (⌘ Space; search across projects, routes, skills and commands; Return opens
  the top hit), notifications (top right, out after 5 s: Smokify, game results, cherryOS
  messages), the Terminal key (` opens / focuses the window inside the laptop and on the desk).
- **Part 4:** the phone layout (one full-width window, dock at the bottom, swipe up for the window
  stack, "tap the cherry to go back to the desk"), the light theme pass, and the frame check.

### [manual] for Nasheet
- The macOS feel by eye and by hand: window drag, the spring, the genie, the dock's magnification
  (`MAX` / `REACH` / `SLOT` in `Dock.tsx`), menu behaviour.
- The light theme (my proposal), the wallpaper (original), the drawn dock icons.
- The copy in `content/tictacos.ts`, especially About's "Chip" and "Memory" jokes.

---

## R2.3 cherry tictacOS (laptop) — part 2 of 4: Files and Orchard (2026-12-04)

Frames: `R2.3_tictacOS_02` (Files) and `_03` (Quick Look, Orchard).

### Done
- **Files, list view** (toolbar toggle, View › as Icons ⌘1 / as List ⌘2, checked in the menu):
  Name (with a small document tile), Kind, Year, Tag; striped rows, the selection in the system
  blue. The view and the sidebar place live in `tictacos/filesState.ts` (a tiny device store),
  so the menu bar's View and Go menus drive the same window.
- **Keyboard selection:** arrows move the selection (in icons by row and column, measured from the
  grid; in the list up / down), roving tabindex (Tab lands on the selected document), Return opens,
  Space toggles Quick Look.
- **Quick Look** (`QuickLook.tsx`): a 560 × 400 floating panel over Files, its close light and
  "<title> — Case study" in the title bar, "Open in Orchard" (or Open the site / repo for a side
  project, when it has a link); inside: the document large, the title, the summary, role · year ·
  stack. Space again or Esc closes (the key stops there); the arrows keep moving the selection and
  the preview follows. Portalled to the desktop so it can sit over the window's edge as on the
  board; springs in from 90%.
- **Recents:** projects opened from Files, newest first (8, `localStorage["tictac-recents"]`), in
  the sidebar and Go › Recents. Go › Projects / Case studies / Side projects work too.
- **Orchard with the case study** (`OrchardApp.tsx`): the existing case-study page inside the
  browser window: the same composition as the page, now shared as
  `components/case-study/CaseStudyLayout.tsx` (header, hero, contents | body | margin notes,
  prev / next). The MDX body is loaded by slug on demand (`import(\`@/content/case-studies/…mdx\`)`),
  so the window keeps its case study whatever the URL does; the contents are read from the
  rendered `<Section>`s (`getToc` reads files on the server). It scrolls in the window:
  - `lib/hooks/useScrollRoot.ts` (`ScrollRootContext`): the scroller for scroll-driven pieces.
  - **ReadingProgress:** follows the container's scroll, sticky at its top.
  - **TableOfContents:** observes sections inside the container (root + its 35% line), finds them
    inside it first (the hidden page has the same ids), and glides the container on click.
  - **useCountUp:** its ScrollTrigger uses the container as `scroller`.
  - **Container queries:** the case study's breakpoints are now container queries on a
    full-width `@container` (`md:` → `@3xl:`, `lg:` → `@5xl:`, `min-[88rem]:` → `@[88rem]:`), so
    the page still lays out by the window's width and Orchard by its own (margin notes go inline
    in a narrower window).
  - "All work" opens Files (`CaseStudyHeader onBack`), prev / next open in Orchard
    (`ProjectNav onOpen`), no nav clearance on top. The address bar shows the real route.
- **The résumé in Orchard:** the dock's CV opens `/resume.pdf` in Orchard (the browser's PDF viewer
  in an iframe; `WindowState.doc = "resume"`); the address bar shows `/resume.pdf`; no navigation.
- **Window stacking:** z-indexes are ranks (0–4, `stackRanks`), so windows never climb over the
  menu bar or the dock however often they're focused.

### Checked (production build, headless Chromium)
- `typecheck`, `lint`, `test` (175), `build`; no page or console errors.
- Arrows: → → from the first document selects the third. Space: Quick Look "Eco Waste Analyzer —
  Case study" (screenshot); → moves to "Bunk Alert — Side project" with the panel open; Space
  closes it. ⌘2: the list view (screenshot).
- Return on Eco Waste Analyzer: URL `/work/eco-waste-analyzer`, Orchard with the header, hero and
  4 contents entries (screenshot). Scrolling inside the window: the page stays at 0, the progress
  bar at 85%, the contents mark "What it does" (screenshot). Recents saved.
- Dock › CV: the résumé PDF in Orchard, address `…/resume.pdf`, URL unchanged (screenshot).
- **390:** the case-study page itself (container queries) looks as before: header, chips, hero,
  the "1 / 4" contents pill; no sideways scroll.
- First-load JS on `/`: **216.8 KB** (unchanged).

### Known
- The hidden route page renders the case study a second time on the desktop (for no-JS and
  search engines); part 4 reconsiders the fallback when phones get tictacOS.
- The address bar's host is `NEXT_PUBLIC_SITE_URL`'s (localhost locally).

### Left
- **Part 3:** System Settings with the Storage view (About's More Info…, the cherry menu's System
  Settings), Spotlight (⌘ Space; projects, routes, skills, commands; Return opens the top hit),
  notifications (top right, out after 5 s), and the Terminal key (` opens / focuses the Terminal
  window inside the laptop and on the desk; the drawer elsewhere).
- **Part 4:** the phone layout (one full-width window, dock at the bottom, swipe-up window stack),
  the light theme pass, and the frame check.

### [manual] for Nasheet
- Quick Look's size and position, the list view's columns, the Orchard reading experience in a
  smaller window (drag it narrow: the layout should step down) and with the window zoomed.

---

## R2.3 cherry tictacOS (laptop) — part 3 of 4: Settings, Spotlight, notifications, Terminal (2026-12-04)

Frames: `R2.3_tictacOS_03` (About This Cherry, Storage, Terminal, Spotlight) and `_04`
(Spotlight, notifications).

### Done
- **System Settings** (`SettingsApp.tsx`): opened by About This Cherry's More Info…, the cherry
  menu's System Settings…, Spotlight (the app, any skill). The sidebar: a search field (look
  only), my account ("Cherry Account"), General, About (opens About This Cherry), Storage,
  Appearance, Hand mode, Sound. `WindowState.pane` holds the pane.
  - **Storage:** "Nasheet's skills" with the board's coloured bar, one slice per skill area (the
    area's share of my skills, labelled "Skills per area": TODO(content) in content/skills.ts for
    the real time split), the legend, then a row per area: its colour, the skills, five level
    dashes (filled by the area's average rated level; empty while nothing is rated) and
    "29% · 8". Area colours are tictacOS tokens (`--tt-area-1…5`).
  - **Appearance / Hand mode / Sound:** a switch each, wired to the site's real toggles
    (`toggleTheme`, `setHandMode`, `toggleSound`).
- **Spotlight** (`Spotlight.tsx`, `spotlightIndex.ts`): ⌘ Space (Ctrl + Space too: off a Mac the
  system doesn't take it) or the menu bar's search icon. A 640 px field at 18% from the top; the
  top hit completes the typed text in grey with its kind ("eco Waste Analyzer — Projects", as on
  the board); results (8 at most) for projects, tictacOS apps, the site's pages (+ /music),
  skills and every terminal command, ranked exact > prefix > word start > contains > subtitle,
  ties by kind. ↑ ↓, Return opens the selected (the top by default), Esc / a click outside closes.
  Opening: a case study in Orchard (a side project at its link, else Files), an app's window, a
  page (Work / Skills in the laptop, Home puts the laptop down, others go to their device), a
  skill in Storage, a command in the Terminal window (run through `runLine`, as typed).
- **Notifications** (`Notifications.tsx`, `noteStore.ts`): banners top right under the menu bar,
  newest on top (3 at most), sliding in from the right on a spring and out after 5 s; a click
  dismisses; a polite live region. Sources now: Smokify's now playing (track change or play) and
  the site's island alerts (the island is hidden inside the laptop: "Light theme · T to switch
  back" now shows here). `notify()` is ready for game results (R2.6) and cherryOS messages (R2.4).
- **The Terminal key** (`lib/shortcuts.ts` `openTerminal`): from 768 px, inside the laptop ` opens
  or brings forward the Terminal window and focuses its prompt (a `tictac:open-app` event, so
  lib/ never imports the device); on the desk it opens the laptop straight to the Terminal
  (`/work?app=terminal`, with the laptop's move); everywhere else the drawer, and phones keep
  /terminal. The desk's keyboard object follows the same path.

### Found in QA
- **Windows' file system ignores case:** `Notifications.tsx` next to `notifications.ts` (and
  `Spotlight.tsx` / `spotlight.ts`) is the same file to TypeScript there. The data modules are
  `noteStore.ts` and `spotlightIndex.ts`.
- **A stale app in the route effect** reopened Orchard with no case study after Spotlight ran a
  command (the rendered `device.app` lags the URL by one commit). The effect now reads the store
  fresh and never opens Orchard without a slug.

### Checked (production build, headless Chromium)
- `typecheck`, `lint`, `test` (**181**, +6: Spotlight's index and ranking), `build`; no page or
  console errors.
- More Info… → System Settings › Storage: "Web 29%, Mobile 21%, AI and data 29%, Foundations 21%"
  (screenshot, matches the board's layout).
- Ctrl + Space, "eco": one hit with the grey completion (screenshot); Return → Orchard on
  `/work/eco-waste-analyzer`. Ctrl + Space, "whoami", Return → the Terminal window, focused, with
  `whoami`'s output; Orchard still on the case study behind it.
- T inside the laptop: the "tictacOS · Light theme · T to switch back" banner (screenshot, light
  theme); gone after 5 s.
- `: on /work → the Terminal window opens and takes focus (no drawer); on the desk → the laptop
  opens at `/work?app=terminal` with only the Terminal; on /contact → the drawer.
- First-load JS on `/`: **216.8 KB** (unchanged).

### Left
- **Part 4:** the phone layout (one full-width window at a time, the dock at the bottom, swipe up
  from the dock for the window stack, "tap the cherry to go back to the desk"), the light theme
  pass, the hidden-page fallback on the desktop (rendered twice today), and the full frame check.

### [manual] for Nasheet
- Storage's look once your skills have levels; the time split in content/skills.ts if you want the
  board's "How my time splits" instead of "Skills per area".
- Spotlight on your Mac with ⌘ Space (the browser gets it only if the system shortcut is free:
  macOS keeps ⌘ Space for its own Spotlight unless you change it; Ctrl + Space and the menu bar's
  search icon always work).
- The notification copy (`content/tictacos.ts` › notifications).

---

## R2.3 cherry tictacOS (laptop) — part 4 of 4: phone, light pass, fallback, frame check (2026-12-05) · **R2.3 done**

Frames: `R2.3_tictacOS_05` (Phone 390, Motion and feel) and the whole board for the final check.

### Done
- **Phone layout** (`PhoneShell.tsx`, `FilesPhone.tsx`), below 768 px. No desktop: a status row (the
  cherry, which puts the laptop down; the app's name; battery and the time where I am), one window
  at a time (full width, 14 px corners, traffic lights: close and minimise; it springs in from
  below), and the dock at the bottom with five apps (Files, Orchard, Terminal, About This Cherry,
  Smokify) with running dots. Files is a list (large tile, title, kind, chevron); a tap opens the
  case study in Orchard full-screen, whose case study lays out for the phone by itself (part 2's
  container queries). About This Cherry as is, System Settings as Storage only, the Terminal as is.
- **Window stack:** swipe up from the dock (or tap the grabber above it) shows the open windows as
  cards stepping down the screen (light previews, so no app mounts twice), with the board's hint
  "Swipe a window up to close · tap the cherry to go back to the desk". Swipe a card up to close
  that window; tap one to go back to it; tap around it or Esc to leave.
- **One app tree:** the desktop and phone chrome are split by CSS (no flash before hydration); the
  apps mount only in the layout the media query picks. The shell's generic device bar is hidden
  on the laptop at every size (the menu bar / the status row's cherry replace it).
- **No more hidden duplicate:** the route's own page (`PageFallback.tsx`) is rendered into the server
  HTML for search engines and no-JS visitors (shown only under `scripting: none`, where the desktop
  hides), then dropped right after hydration. The laptop's layout no longer keeps the old pages
  mounted on phones or desktop.
- **Light theme pass:** the menus, System Settings, Quick Look, Spotlight, notifications and the
  phone layout checked in Daylight; all read with the tictacOS light tokens (no changes needed).

### Frame check (R2.3's Done when: "the TictacOS board's desktop, windows, menu and phone frames match")
- **Desktop** (board: "Desktop — Files is Work"): menu bar (cherry, bold app name, File … Help,
  now playing, battery, Wi-Fi, Spotlight, Control Centre, clock), the wallpaper, the Files window
  (sidebar, toolbar, document grid, footer), the dock with the divider, the cherry and Trash. ✓
- **Windows:** Quick Look ✓, Orchard with the case study and the real route ✓, About This Cherry ✓,
  Storage ✓, Terminal ✓, Spotlight ✓, notifications ✓, dock magnification and labels ✓.
- **Menu** (board: "The cherry menu"): About This Cherry, System Settings…, Recent Items ▸, Force
  Quit…, Sleep, Restart…, Put the laptop down (Esc) ✓.
- **Phone** (board: "Files on a phone", "Window stack") ✓.
- **Motion and feel:** windows from 94% on the spring (420 / 32), close 180 ms, inactive lights grey,
  minimise genie 420 ms, dock magnification with a cosine falloff and the double bounce, menus with
  a 120 ms fade and #2E7CF6, materials blur(30–40) saturate(1.6), #1E1E20 windows with a 0.5 px edge,
  original marks and icons ✓.
- **Where it differs from the board, on purpose:** real content instead of the board's placeholder
  projects (4 projects, 1 case study; tags are the real domains); Storage is labelled "Skills per
  area" until there's a real time split (TODO(content)); Recent Items in the cherry menu stays
  disabled (Recents lives in Files); System Settings' search field is decorative; the login's
  Guest login happens by itself (no password field).

### Checked (production build, headless Chromium)
- `typecheck`, `lint`, `test` (181), `build`; no page or console errors.
- **390 × 844:** `/work` shows Files as the only window, no route-page duplicate in the DOM, no
  sideways scroll, no device bar (screenshot, matches "Files on a phone"). A tap on Eco Waste
  Analyzer → Orchard full-screen on `/work/eco-waste-analyzer` (screenshot). The dock's Terminal,
  then a swipe up from the dock → the stack with Files, Orchard, Terminal (screenshot, matches
  "Window stack"); swiping Files' card up closed it; tapping Terminal's card → Terminal in front.
  The cherry → `/`.
- **Light:** desktop with Settings and a menu, Quick Look, Spotlight, phone (screenshots).
- **No JavaScript:** `/work` shows the Work page, `/work/eco-waste-analyzer` the case study; the
  desktop is hidden.
- First-load JS on `/`: **216.8 KB** (unchanged).

### [manual] for Nasheet
- The phone layout on a real phone: the swipe up from the dock (iOS Safari's own bottom gesture
  sits right there: the grabber button is the reliable way), the safe areas, the window spring.
- The whole of tictacOS by hand on your laptop (it's built to feel like macOS: tell me what feels off).

---

## R2.4 cherryOS (phone) — part 1 of 3: the phone, lock screen, Home, My Card (2026-12-05)

Frames: `R2.4_cherryOS_01`–`04` (the prompt's `docs/frames/r2/` doesn't exist; they're in
`stuff/reference/r2/`).

### Decisions (Nasheet)
- **The lock screen always shows when the phone is picked up from the desk**, on a laptop and on a
  real phone. A direct load (a link, a reload, Back / Forward into the phone) opens straight on the
  route's app, as tictacOS skips its login there.
- **SF Pro Rounded** for the lock clock: Nasheet supplied the OTFs. Bold only, subset to Latin as
  WOFF2 (`public/fonts/sf-pro-rounded-700.woff2`, 21 KB, `--font-sf-rounded`, declared in
  `cherryos/fonts.ts` so it loads only with the phone). The 2.3 MB OTFs moved out of `public/` to
  `stuff/fonts-src/` (gitignored).
- Taken as recommended: **Home is `/about?app=home`** (a new `home` app; `devices.phone.deskApp`,
  so the desk opens there); screens with a page push their route quietly (My Card `/about`,
  Messages `/contact`, Photos `/about?app=photos`). The board's **18° weather widget** is the time
  zone ("IST · Indore": no made-up weather). The **now-playing widget** shows the island's track
  (or the first) and plays / pauses it. The board's placeholder copy loses to `content/` (the
  title is `profile.title`).

### Done
- **In hand (768 px and up):** the pick-up flies the stage's still phone in (R2.2), and at the
  wake (700–900 ms) the live phone (`CherryOS.tsx`, same place and scale: `phoneHandScale()` is
  shared with `moves.ts`) fades in over it while its own blurred backdrop takes over from the
  stage's scrim. No more growing to full screen. The hints either side from 1024 px (the board's
  "My phone. Have a look around." and the Esc / 2 / 6 / ↑ list, island tokens). Esc or a click
  outside puts it down: the live phone fades off the still one (it locks as you set it down), then
  the R2.2 flight back. The shell's bar is hidden on the phone (as on the laptop) and so is its
  opaque screen from 768 px (the desk shows blurred around the phone).
- **Lock screen** (`LockScreen.tsx`): an original wallpaper (two glossy cherries, stem, leaf, red
  glow; `Wallpaper.tsx`), the date and the Rounded clock where I am (`ClockText`, written each
  minute, no state), three liquid-glass widgets, my message (slides in at 900 ms; tap → unlock +
  Messages), the torch (a toggle that lights its button) and the camera (→ Tony: put the phone
  down, raise the camera; `switchToCamera()` in `lib/devices.ts`, now shared with tictacOS's dock).
  Unlock: the lock follows the finger up, rubber-banding past 40%; released past 18% or flicked it
  slides away (380 ms), else springs back; a click, ↑, the home indicator or the hidden "Unlock"
  button for keyboards also unlock.
- **Home** (`HomeScreen.tsx`): the Me widget (avatar, name, title, "Open to work · Indore",
  Contacts), the 12 apps in the board's order, Search, the glass dock (About me, Messages, Photos,
  Smokify). Icons fly in from the edges on unlock (380 ms, `back.out`). Icons are drawn for the
  site (`CherryIcon.tsx`: lucide shapes, Smokify's curls, a four-tile photo mosaic instead of a
  petal flower, a dark calendar with the live date). Liquid glass: blur 24 + saturate 1.8, bright
  top edge, soft bottom; buttons press to 96% with a light highlight.
- **Apps open from their icon** (`AppLayer.tsx`): uniform scale from the icon's frame, 420 ms
  `expo.out`, fading in over the first 140 ms; Home shrinks it back into the icon. Without an icon
  (a route, a key, the message) a short rise and fade. Transforms and opacity only.
- **Home indicator:** swipe up (36 px) or click: up one level (unlock, or close the app). On a real
  phone the bar hides but the bottom edge still takes the swipe.
- **My Card** (`apps/ContactsApp.tsx`, /about): the poster (teal gradient, the arch for the photo
  with "[Your photo]" until `profile.photos`, the name in large gradient type), ‹ Contacts (Home)
  and Share (the share sheet, else copy the link: "Copied"), the four actions (message → Messages,
  mail, résumé, links → scrolls to the links group), then the fields: bio (`tagline`), based in
  (live time), studying (`degree`), open to (new `profile.openTo`, TODO(content)), notes (`bio`),
  off the screen, into (`interests`), email and socials.
- **Messages, for now** (`apps/MessagesApp.tsx`, /contact): the board's start screen (my two
  bubbles, the three replies, the cherryMessage field); a reply or the field opens the 4.7 message
  form (same Supabase row and email) until part 2's conversation.
- **Photos, Indore, Calendar, Settings, Links:** a placeholder screen ("On its way.") until part 2.
  Résumé opens the PDF in a new tab, Mail is `mailto:`, Smokify / JoyStation go to their devices.
- **Real phones (under 768 px):** full screen, no frame, status bar, island or home bar; the
  safe areas set the top and bottom; Search becomes "Back to the desk". The R2.2 grow still opens it.
- **Keys:** 2 My Card, 6 Messages (both unlock first), ↑ unlock / home (not inside a scroller).
- **PageFallback** moved to `components/devices/` (shared by both devices); its CSS rule to
  `globals.css`. The phone's routes render the old About / Contact pages only for no-JS and search
  engines.

### Checked (production build, headless Chromium)
- `typecheck`, `lint`, `test` (**182**, +1: `/about?app=home`), `build`; no console errors or failed
  requests in any run.
- **1440, dark, from the desk** (the hidden cherryOS link): lift, in hand with the message and the
  hints (screenshot ≈ the board's frame 2), click → Home (URL `/about?app=home`), Me widget → My Card
  (`/about`), the indicator → Home, 6 → Messages (`/contact`), Esc → `/`, nav back.
- **390, touch-size, from the desk:** the lock screen full screen (no status bar or home bar), a tap
  → Home with "Back to the desk", which goes to `/`; no sideways scroll.
- **Direct load of /contact, light, reduced motion:** Messages at once (no lock), ↑ → Home, 2 → My
  Card; no fallback page left in the DOM after hydration.
- **First-load JS on `/`:** no cherryOS code in any of `/`'s chunks. My measuring script (default gzip
  of every module `<script src>` in `/`'s HTML) gives **255.6 KB**, which doesn't match the 216.8 KB
  recorded after R2.3: either the old method differs or something grew earlier. The baseline build
  of the previous commit to settle it didn't happen (see Known). **Recheck in part 2.**

### Known
- **The light theme** isn't cherryOS's yet: the phone is the board's dark in both themes, and the
  in-hand hints sit on a grey scrim in light (low contrast). Part 3.
- **The app layer's corners** stay at the screen's 54 px while it scales (they read about 8 px at
  the icon), instead of the board's 14 → 56 px morph: animating `border-radius` would break the
  transform-and-opacity rule.
- Search on Home is decorative until part 2.
- A direct load covers the canvas at once, so the desk behind the phone in hand is whatever the
  canvas drew first (often nothing yet): a plain dark backdrop there.

### Left
- **Part 2:** Messages as the conversation (one question at a time, the three quick replies, the
  drawn keyboard in hand and the real one on phones, typing dots 1.2 s, bubbles rising on a 260 ms
  spring, Delivered and the auto-reply; the same Supabase row and email; "Hiring" needs a topic:
  the recommended `004_contact_hiring.sql` is a [manual] migration), Photos (the library grid with
  Years / Months / Days / All and the glass tab bar; photos are TODO(content)), Indore, Calendar,
  Settings, Links, the résumé inside the phone, Search.
- **Part 3:** the light theme, reduced-motion pass, the frame check against every board screen,
  and CLAUDE.md's R2.4 notes.

### [manual] for Nasheet
- The phone by hand: the unlock drag's feel (`BAND`, `UNLOCK_AT`, `FLICK` in `LockScreen.tsx`), the
  icon grow (`OPEN` / `CLOSE` in `AppLayer.tsx`), the fly-in, on your trackpad and on a real phone
  (the bottom-edge swipe competes with iOS's own home gesture: the indicator click and Back to the
  desk always work).
- The wallpaper and the drawn icons by eye (originals; nothing copies a real phone's icons).
- The copy in `content/cherryos.ts`, and `profile.openTo`.

---

## R2.4 cherryOS (phone) — part 2 of 3: Messages, Photos, the small apps, Search (2026-12-05)

Frames: `R2.4_cherryOS_02` (Messages start / typing / sent, Photos) and `_03` (on a real phone).

### Decisions (Nasheet: "go" on the plan)
- **"Hiring" is a real topic:** `supabase/migrations/004_contact_hiring.sql` adds `hiring` to the
  table's check; `CONTACT_TOPICS` and `copy.contact.topics` have it. Quick replies: Hiring →
  `hiring`, A project → `project`, Just saying hi → `hi` (`collab` stays for the terminal).
  **[manual] Run 004 in Supabase before deploying:** until then a Hiring message gets a 500 and
  Messages says "Something broke on my side".
- **Photos until there are photos:** 12 dim tiles marked "[Photo]" and "[Your photos] · desk,
  places, people" (TODO(content)). `Photo` gained optional `taken` ("YYYY-MM-DD", checked by
  check-content) and `collection` ("desk" | "places" | "people").
- **Search on a real phone:** a pull down on Home (the pill there is Back to the desk).
- **The typing dots loop** only while a reply is coming (1.2 s), still under reduced motion
  (added to CLAUDE.md §8's loops).

### Done
- **Messages = Contact** (`apps/messagesState.ts` + `MessagesApp.tsx`): my hello and question, the
  three quick replies, then name → email → message, one at a time. Each answer is checked with
  the form's rules (`checkField`) and a wrong one gets the form's own words as my reply ("That
  email looks unfinished. Missing the .com?"), then I wait for it again. Every reply of mine comes
  after the typing dots (`TYPING_MS` 1.2 s; 300 ms under reduced motion). The last answer posts
  the same body as the 4.7 form (topic, name, email, message, empty honeypot) to `/api/contact`:
  "Sending…" → "Delivered" under your bubble, then "Got it, Riya. I'll reply to … within a day. —
  Nasheet" and a "Send another" chip (it skips name and email the second time). Failures (429, 5xx,
  offline) answer with the form's lines and a "Try again" chip that resends. Your bubbles are blue,
  mine grey; new bubbles rise in (260 ms, an overshooting ease, CSS); the conversation outlives
  closing the app during the visit. The header's avatar opens My Card.
- **The keyboards:** in hand, a drawn keyboard (`DrawnKeyboard.tsx`) slides up while the field has
  focus: letters, 123 (with @ and .), shift, delete, space, send; clicking keys types into the
  field (keys never take focus); your own typing lights the matching key. On a real phone the
  phone's keyboard, the composer kept above it through `visualViewport`. The field is a growing
  textarea (Return sends, Shift+Return a new line).
- **Photos** (`PhotosApp.tsx`, `PhotoViewer.tsx`): the library grid (4 columns), Years / Months /
  Days (5 / 4 / 3 columns, grouped by `taken`, disabled until a photo is dated) and All, the glass
  tab bar (Library, Collections: one album per `collection`, disabled until set) and its search
  button (opens Search). A photo opens full screen: "3 of 12", the caption, ← → / swipe, Esc or ✕
  (Esc stops there; the phone stays up).
- **Indore:** an original drawn map with the pin, where I am, my local time, how far ahead or
  behind you that is, and "Open in OpenStreetMap ↗". **Calendar:** this month where I am, today
  in the cherry red, my availability and reply time, "No events." **Settings:** my row, the site's
  real switches (Dark appearance, Sound, Hand mode; disabled on touch) and About (name, software,
  the real stack, typeface, a joke: TODO(content)). **Links:** email, the résumé, and each social
  as a plain row (no third-party logos). **Résumé:** the PDF in the phone with Download; a real
  phone opens the PDF itself (iOS draws only the first page in a frame). My Card's résumé action
  opens it too.
- **Search** (`SearchSheet.tsx`, `searchIndex.ts`): Home's pill, Photos' search, or a pull down on
  Home. The phone's apps, my card's fields (by their label: "studying"), projects (a case study
  opens on the laptop), the site's pages (About and Contact stay in the phone) and links; ↑ ↓,
  Return opens the top hit, Esc / Cancel closes. The ranking moved from tictacOS's Spotlight to
  `lib/search.ts` (`rankHits`), shared by both.
- **Shared:** `apps/AppHeader.tsx` (back + large title), `AppScroll`, `AppRow`, `useClientValue`;
  `platformName` in `content/socials.ts`. `SoonApp` is gone. Text fields show focus on their own
  border (no ring inside the field).

### Checked
- In a separate worktree with its own fresh `npm ci` (the project's `node_modules` is still
  waiting for Nasheet's repair): `typecheck`, `lint`, `test` (**189**, +7: the hiring topic, answer
  checks, failure lines, the whole conversation with fake timers and a stubbed fetch, retry, Send
  another, Search), `build`.
- **Browser (production build, `/api/contact` intercepted: no real email):** at 1440 dark, from
  `/contact`: Hiring → name → "riya@studio" (the unfinished-email reply) → "riya@studio.in" →
  message; the posted body was exactly `{ topic: "hiring", name, email, message, website: "" }`;
  "Delivered" and the auto-reply (screenshots ≈ the board's typing and sent frames, the drawn
  keyboard up while typing). Each app opened from Home (Photos ≈ the board; Indore, Calendar,
  Settings, Links, Résumé). Search "eco" → Return → `/work/eco-waste-analyzer`. At 390: no drawn
  keyboard, the real-phone Messages frame, a pull down on Home opens Search and Esc closes only
  Search. No console errors, no sideways scroll.
- **First-load JS on `/`, measured the same way on both builds** (gzip of every module `<script
  src>` in `/`'s HTML): **bf27110 255.5 KB → now 255.6 KB** (+0.1: "Hiring" in the shared `copy`).
  The 216.8 KB recorded after R2.3 came from the old, lost script and isn't comparable; 255.5 is
  that same commit measured this way. Nothing of cherryOS is in `/`'s chunks.

### Known
- Light theme: still the board's dark in both themes (part 3).
- Photos' "Select" from the board isn't built (there's nothing to do with a selection yet).
- Search's results don't include skills or terminal commands (tictacOS's Spotlight has them;
  the phone is About / Contact).

### Left (part 3)
- The light theme (cherryOS follows the theme), the reduced-motion pass, the frame check against
  every board screen, CLAUDE.md's R2.4 notes, and the 004 migration once Nasheet has run it.

### [manual] for Nasheet
- **Run `supabase/migrations/004_contact_hiring.sql`**, then send yourself one message through
  Messages (a Hiring one) and check the email's subject says "[Hiring]".
- The conversation's copy (`content/cherryos.ts` › messages), the typing pace (1.2 s) by feel, the
  drawn keyboard's look; Messages on a real phone (the keyboard pushing the composer up, iOS and
  Android).
- Your photos for Photos (`profile.photos` with `taken` and `collection`), and Settings' jokes.

---

## R2.4 cherryOS (phone) — part 3 of 3: Daylight, reduced motion, frame check (2026-12-05) · **R2.4 done**

### Decisions (Nasheet: "go")
- **Daylight:** the wallpaper turns to a blush sky with the same cherries; glass gets lighter with
  dark ink; the apps are a phone's light mode (#f2f2f7 grouped lists, white groups, grey bubbles
  for mine, blue for yours, a light drawn keyboard and Search). The phone's hardware (frame, Dynamic
  Island) stays dark, and the photo viewer stays black (photos are viewed on black in both themes).
- **004 migration:** not confirmed as run yet (still [manual]).

### Done
- **Light theme** (`cherryos.css`): `:root[data-theme="light"] .cherry-tokens` overrides cherryOS's
  own tokens, as tictacOS does, so the stage's still phone and the live one change together. New
  tokens for the pieces that were fixed colours (`--cherry-on-blue`, `--cherry-tab-on`,
  `--cherry-hit-on`, `--cherry-label-shadow`); text on blue and on today's date is white in both.
  Labels #6c6c70 on white 5.1:1, on #f2f2f7 4.7:1 (AA).
- **In hand, light:** the backdrop and the stage's scrim are `bg/base` at 55% (blurred) instead of a
  grey wash (`.cherry-backdrop`, `.cherry-stage-scrim`), and the side hints use the site's
  `text-primary` / `text-secondary` in both themes (they were the island's light tokens, low
  contrast on Daylight).
- **Reduced motion:** the lock screen was skipped when the phone was opened from the desk
  (`navigate()` only flags a desk open when a move plays). CherryOS now also asks `cameFromHome()`
  for the route's own path (`usePathname()`: `window.location` can still be the old URL in a layout
  effect). Checked: lock, the message already in, ↑ unlocks, bubbles `animation: none`, the app
  layer `transform: none`, the typing dots still.
- **Focus:** an app's scroller and the app layer take focus when it opens (so the arrows scroll);
  they no longer draw a ring around the whole screen (found in the frame check: two white lines in
  Messages). Controls keep theirs.

### Frame check (Done when: "the CherryOS board's screens and the desktop in-hand frame match")
Screenshots at 1440 (in hand) and 390 (full screen), dark and light, production build.
- **Picking up the phone, frame 2 "In hand · 700 ms+"** ✓: the phone at 86% of the view's height
  over the blurred desk, the lock screen, the message slid in, "My phone. Have a look around."
  left and the four keys right. Timings as the strip: 0–700 lift and fly, 400–700 blur, 700 wake,
  900 message, swipe to Home.
- **Lock screen** ✓: date, the big Rounded clock over the cherries, three widgets, the message,
  torch and camera. Differs on purpose: the first widget is the time zone ("IST · Indore"), not
  "18°" (no made-up weather).
- **Home** ✓: my card widget, the 12 apps in the board's order, Search, the glass dock (About me,
  Messages, Photos, Smokify). The title line is `profile.title` ("Full-stack and AI developer"),
  not the board's placeholder; the icons are drawn for the site (Photos is a four-tile mosaic, not
  a petal flower; Calendar is dark).
- **About me — My Card** ✓: poster with the name over the photo arch ("[Your photo]" until the
  photo exists), ‹ Contacts and Share, the four actions, the fields. Real content in place of the
  board's placeholders; extra groups (notes, off the screen, into, links) carry the rest of About.
- **Photos** ✓: large title and count line, the grid, Years / Months / Days / All, the glass tab
  bar with search. Differs: "Select" isn't there (no selection actions); placeholders until your
  photos (TODO(content)).
- **Messages — start / typing / sent** ✓: the header with the avatar and "Nasheet ›", my two
  bubbles, the three replies, blue answers, the drawn keyboard with send while typing,
  "Delivered", the auto-reply. Differs: the start field's placeholder says "Pick one above first"
  until a topic is picked (the board shows "cherryMessage"), and "Send another" after sending.
- **Back home** ✓: Home again after the indicator; Esc or a click outside puts the phone down.
- **On a real phone — Home, My Card, Messages** ✓: full screen, no status or home bar, "Back to
  the desk" in place of Search, the phone's own keyboard.
- **Motion and feel** ✓: unlock rubber band past 40%, icons fly in (380 ms), apps grow from their
  icon (420 ms; the corners don't morph 14 → 56 px, transform-only rule), liquid glass blur 24 +
  saturate 1.8 with the two edges, presses to 96%, bubbles on a 260 ms spring, typing dots 1.2 s,
  SF Pro Text / Display and Rounded for the clock, original marks and icons only.
- **Daylight** (no board frame; the proposal): every screen above in light reads cleanly.

### Checked
- In a separate worktree (own `npm ci`): `typecheck`, `lint`, `test` (189), `build`; the browser run
  above with no console errors or failed requests.

### [manual] for Nasheet
- Daylight by eye (my proposal: blush wallpaper, light apps), especially the lock screen's message
  over the cherries and Home's labels.
- Reduced motion on your machine (Windows: Settings › Accessibility › Visual effects › Animation
  effects off): pick up the phone, unlock, open apps.
- Run 004 and send one Hiring message.

---

## R2.9 Theme v2: OLED dark and Daylight — part 1 of 2: tokens (2026-12-05)

Taken ahead of R2.5 (Nasheet: "do r2.9 for now"). Frames: `R2.9_theme_01`–`06`.

### Decisions (Nasheet: "go" on the plan)
- **Names stay**, values change (the chunk's `--bg`, `--t1` … are the existing `--color-*` tokens; §8
  has the mapping). New: `surface-raised` (--raised), `border-strong` (--bd-s); `--island` is the
  existing `island-bg` (#000 in both).
- **Always dark:** Tony, JoyStation and Smokify sit inside `data-theme-scope="dark"` (DeviceShell),
  which re-declares the OLED values. Approved (CLAUDE.md said to ask before a scoped theme).
- **Dust at 60%** (part 2): the ambient desk dust at 60% of today's strength on OLED.
- **Contact shadows** (part 2): in Daylight the reflection pass becomes the shadow pass (no new draw call).

### Done
- **globals.css:** the board's values in both themes; borders are translucent (white 9% / ink 10%),
  hover edges use `border-strong`; the glass highlight is 7%; Daylight cards rest on a soft two-layer
  shadow (`--rest-shadow`, part of the `glass` utility; none on OLED).
- **`island-amber`** (new, #FFC56B in both): the island's amber alert, the AR island's hold ring and
  rate, and the terminal's grep marks used `accent-secondary`, which in Daylight is #B8650F (too dark
  on the always-black island).
- **Contrast test** (`lib/__tests__/contrast.test.ts`, values parsed from globals.css): every text
  token (t1–t3, accent, danger) ≥ 4.5:1 on bg, raised and solid in both themes; text on the accent at
  rest and hover; the island identical in both themes and readable; the dark scope equal to the
  OLED set. Daylight amber is 3.9:1 (the board's value): kept as a fill only, and the test says so.
- **Colour audit:** no component uses a colour outside the tokens. The only raw colours outside
  globals.css's token blocks are the device interfaces' own tokens (allowed), /dev's AR specimen
  (exempt), the OG image (documented), and the canvas's channel masks (never shown).
- CLAUDE.md §8's palette table is the v2 table.

### Checked (separate worktree, own `npm ci`; the project's node_modules is still broken)
- `typecheck`, `lint`, `test` (**200**, +11), `build`; no console errors.
- Screenshots, OLED and Daylight: Home (paper page, white glass chrome, the island black), /dev's
  card section (hairline cards on black; white cards with the soft shadow on paper), /arcade (dark in
  both). `--color-bg-base` reads #000 / #f5f4f0; inside JoyStation's shell #000 in Daylight.

### Left (part 2)
- The Daylight canvas: graphite ink (#161B1A) at ~60% with a 10% accent sprinkle, posters in
  accent / amber, the camera red, the ivy green, no lamp pool or glow, contact shadows thrown right and
  back (the reflection pass), the `.daylight` window light (a warm radial from the top left, a token);
  hover darker and sharper instead of brighter. OLED: dust at 60%. The frame check against the
  board's Daylight, OLED, hover and surfaces frames.

### [manual] for Nasheet
- Both themes by eye across the site; the Daylight cards' resting shadow; whether the 9% hairlines
  are enough on your OLED screen.

---

## R2.9 Theme v2 — part 2 of 2: the Daylight canvas, OLED dust, frame check (2026-12-05) · **R2.9 done**

### Done
- **Daylight desk** (`particles.vert.glsl`, weighed by `uTheme` so the theme tween slides between the
  looks): objects, dust, the front edge and motes in graphite ink (`--color-canvas-ink` #161B1A) with
  a 10% accent sprinkle (`aRandom.z > 0.9`); the camera red (`--color-canvas-red`), the ivy green
  (`--color-canvas-green`); posters and the laptop screen keep their accent / amber faces. Objects
  drop to the ink's ~60% strength (alpha 0.75, then the fragment's soft disc). No lamp pool or glow
  (uLamp is already 0 in light). New uniforms `uInk`, `uRed`, `uGreen`, `uCamera`, read in
  `colors.ts` from the new canvas tokens.
- **Hover in Daylight:** the hot object darkens (colour 0.6×) and its points shrink 12% (sharper)
  instead of brightening; the rest still dims to 35%.
- **Contact shadows:** the reflection pass (`REFLECT`) lays the objects' points on the desk plane in
  Daylight, thrown right (0.28 × height) and back (0.38 × height), in ink, 1.9× larger and soft,
  darkest at the base and gone above 0.7 units (a first try threw long streaks from the lamp's head
  and the phone; tightened). OLED keeps the reflection. Still the same second draw call.
- **OLED dust at 60%:** the desk dust's alpha 0.3 → 0.18 on OLED (Daylight keeps 0.3).
- **`.daylight`:** a fixed layer over the canvas, under the page: a warm radial from the top left
  (`--daylight-glow`), opacity 0 → 1 with the light theme (400 ms; none under reduced motion).

### Frame check (Theme v2 board)
- **Daylight — the light theme, redone** ✓: paper page, the desk in graphite with soft contact
  shadows, colour only on the posters, the camera, the ivy and the laptop screen, the window light
  top left, white chrome, the island black.
- **OLED dark** ✓: true black, the teal desk with its reflections, the lamp's warm pool the only big
  colour, quieter dust.
- **Hover, both themes** ✓: OLED glows and dims the rest to 35%; Daylight darkens the laptop and
  dims the rest, with the glass card (white in Daylight).
- **Tokens / Surfaces / Every component / Device interfaces / Rules** ✓ (part 1; tictacOS and cherryOS
  follow the theme, Tony / JoyStation / Smokify dark in both, the island black everywhere).
- **Not built from the board's rules:** "Switching: the lamp storyboard (R2.7) plays" (R2.7's own
  chunk; today the theme reveal from R.5 runs) and "Images get a 1 px inner edge" (not in the chunk
  text; the chunk text wins).

### Checked (separate worktree, own `npm ci`)
- `typecheck`, `lint`, `test` (200), `build`; no console errors or failed requests.
- Screenshots at 1440: Home OLED and Daylight, the laptop hovered in both.
- **Frames on the Daylight desk** (100k points + the shadow pass): p50 6.1 / p95 6.2 / max 6.3 ms over
  3 s (unchanged from OLED).

### [manual] for Nasheet
- The Daylight desk by eye: the ink's strength (`roomAlpha` 0.75 in the Daylight block), the
  shadows' throw and softness (`shadow` and the 0.22 / 2.6 / 0.7 in the REFLECT block), the red and
  green tokens, the window light (`--daylight-glow`); OLED's quieter dust (0.18).
- 60 fps with Daylight on the low-end laptop and a phone (the shadow pass was the reflection pass, so
  the cost should match OLED's).

---

## R2.8 Island v2 — part 1 of 3: the model, the shapes, the behaviour (2026-12-05)

Frames: `stuff/reference/r2/R2.8_island_01–07.png` (the prompt said `docs/frames/r2/`; they're in
`stuff/reference/r2/`, as CLAUDE.md says).

### Decisions (Nasheet: "go" on the plan's recommendations)
- **Page links** open only from the **idle** island (hover / keyboard focus, desktop, as in 2.4). With
  an activity live, the pill is the activity (the room peek "01 Home → …" shows on the idle island only).
- **Hand card's Pause** is real: `ar.paused` (store) makes the tracker send no frames and count the hand
  as lost; the camera stays on; cleared when Hand mode turns off.
- **Music card:** the board's Smokify mark (top right) opens the **queue sheet** until `/music` exists
  (R2.5); the old queue button bottom right is gone; play / pause is plain, like the board.
- **The Now card (the can)** is a rank-5 context activity (expanded-only in practice; it leaves on close).
- **Width / height / radius** animate through Framer `layout` (transforms with radius correction), so
  §6's transform-and-opacity rule holds while it looks like the board.
- **Hand mode: "pinch the pill"** isn't possible since the gesture rework (pinch = Back / Forward); the
  0.8 s dwell is the click, so a dwell on the pill expands it. Not changed.
- **Ducking music to 30 % while gaming** (board) is audio, left to the games (9.x).

### Done
- **Store:** an `island` slice in `lib/store.ts` (`activities[]`: id, kind, rank, startedAt,
  pinnedUntil, data, view; `alerts[]`, the queue; `expandedId`). `lib/island.ts` is the only writer
  (timers, merging, pins) and keeps `activities` in display order on every write: pinned (latest pin
  first), then rank (game 1 › sending 2 › Hand mode 3 › music 4 › now / device 5), then newest.
  `splitLive()` → primary (pill), secondary (circle), overflow (stack); `selectLive(list, now)` is the
  pure version (tests). `island.pin(id)` (30 s; a click, a swap, ← →, a stack row, expanding),
  `island.cycle(±1)` (a stable ring, so → then ← comes back), `island.update(id, data)`.
- **Alerts:** queued (2.5 s each, 5 s when long / with an action), the same icon + text + detail merges
  (×2, and restarts its time), hover holds it and leaving gives it the rest (at least 0.6 s), Esc
  dismisses the showing one (`lib/shortcuts.ts`: chat › terminal › alert › card › device). They never
  touch the activities, so the split comes back exactly as it was. New `trail` ("+180", amber), icons
  `trophy` and `send`, queue dots, the icon pops 0.8 → 1.
- **Views per activity** (`ActivityView`: Compact, Minimal, Expanded?, Row?, label), provided by the
  feature so its code loads with it: `components/player/islandMusicView.tsx`, `components/ar/IslandAR.tsx`
  (live / palm-hold compact, ring minimal, the Hand card: viewfinder tile, status, Pause, Open Tony,
  Stop), `games/shared/islandGame.tsx` (`startGameActivity()`: tile, score, time ring; the card with
  best / rank, Pause, Restart, Exit; used by /dev until 9.x), `components/contact/islandSending.tsx`
  (`startSending()`: a turning ring, at least 0.9 s, then "Delivered · I'll reply within a day."; the
  contact sheet, cherryOS Messages and the terminal's `contact` all use it), `components/home/islandNow.tsx`.
- **Island.tsx (rewritten):** idle (unchanged) · nav · live pill (48, 42 on phones) + the circle (48 /
  42; +n badge) · alert (60) · expanded (420 × r38; full width − 10 px on phones). Springs 380 / 28
  (expand 300 / 24); content leaves in 120 ms (blur 4, scale .96), enters 60 ms later (blur 6 → 0, y 4
  → 0); reduced motion: 150 ms fades, no blur. **One focus stop** (the pill's button stays mounted
  while the primary changes, so focus stays): Enter expands, ← → switch, ↓ opens the stack, Esc closes.
  The circle (tabIndex −1): click swaps, hover (150 ms) or long-press (500 ms) opens the stack.
- **The stack** (`components/nav/island/IslandStack.tsx`): "Live · n", rows (40 ms stagger), ↑ ↓ / Enter.
- `content/island.ts` holds the island's words (kept out of `copy.ts`, which every page loads).
- `lib/__tests__/island.test.ts`: ranking, ties, pins and expiry, cycling, queue, merge, hold, Esc.

### Checked (production build with the /dev flag, headless Chromium, 1440 and 390)
- `typecheck`, `lint`, `test` (213), `build`. Console: no errors (three's old `Clock` notice only).
- **Done-when:** music + Hand mode + a game together: game in the pill, Hand mode in the circle,
  music in the stack (+1, "Live · 3"); nothing disappeared through swaps, alerts, ← →, expand.
- **Frames** through circle swaps, an alert takeover and return, ← →, expand and collapse: p50 6.1 /
  p95 6.4 / max 18.2 ms, 0 over 20 ms (1,100 frames).
- Two alerts queue (dots), Delivered twice → "×2", Esc → the split as it was; a send during a pin
  stays under the pinned one (pins beat ranking).
- Keyboard: ← → ← ← kept focus on the stop; Enter → the game card with focus inside; Esc → focus back
  on the stop; ↓ → the stack with focus on the first row; Enter on a row → that activity, focus kept.
- Real music on the desk: M → "Music playing, World's End Rhapsody" pill; Enter → the player (focus on
  Pause), Esc → back to the stop. Screenshots match the board (split + stack, alert with dots, game
  card, phone split and full-width card).
- Reduced motion: the swap has no blur and no transform. Light theme: the island stays black.
- First-load JS on `/`: **255.1 KB** (255.6 before).

### Left
- **Part 2:** the goo split / merge (SVG filter on the shape layer while moving, 340 ms); the page dimming
  to 40 % behind the expanded card; the 300 ms hover peek (4 px taller, subtitle); the alert's progress
  hairline; the error shake; numbers rolling digit by digit; the device / route context activity
  (1.2 s on route change); the frame check of every transition film on the board at 60 fps.
- **Part 3:** inside devices: the tictacOS notch (32 px in the menu bar; today alerts become tictacOS
  notifications), cherryOS's own Dynamic Island, top centre on Tony / JoyStation / Smokify (the nav is
  hidden inside devices today, R2.2), and the "In place" frames.

### [manual] for Nasheet
- The feel of the springs (380 / 28, 300 / 24) and the 120 / 60 ms content swap; the 150 ms circle
  hover and the 500 ms long-press on a real phone; the Hand card's Pause with your camera.
- Copy in `content/island.ts` (stack hint, Hand hint, game and sending lines).

---

## R2.8 Island v2 — part 2 of 3: goo, dimming, peek, hairline, shake, rolling digits, context, frame check (2026-12-05)

### Done
- **Goo** (`Island.tsx`): pill and circle sit in one shapes row (`[data-island-shapes]`). When the
  circle appears, leaves, or the two trade places, that row gets the SVG goo filter (blur 5 → alpha
  ×22 −9) for **340 ms**, written to the DOM in a layout effect (no re-render). The circle grows out of
  (and shrinks back into) the pill's right edge (`TUCK_X` −30, scale 0.5). On a swap it leans 12 px
  into the pill and back with the CSS `translate` property (Framer owns its `transform`), so the goo
  draws the bridge. While the goo runs the content is hidden (`[data-goo]`); after it, it fades back
  in, the circle 60 ms after the pill (`[data-goo-in]`). The leaving circle steps out of the row at once
  (`popLayout`), so the pill or the card centres in one move. Never under reduced motion (the circle
  fades in beside the pill).
- **Expand dims the page:** `html[data-island-expanded]` → the nav's own fixed `::before` (scrim at
  0.55, under the island, over the page; no portal) and the nav's sides (`[data-nav-side]` in NavRow)
  at 40 %. 200 ms; 150 ms under reduced motion.
- **Peek:** a 300 ms mouse rest on the pill shows the activity's `Peek` view (new optional field on
  `ActivityView`), 4 px taller (52, 46 on phones), the title over its subtitle: music (artist · track
  n of N), Hand mode (the live status), game (best and rank), sending (where from), Now. Leaving, a
  click or a new primary ends it.
- **Alert hairline:** a 1 px line under the text fills over the alert's time (CSS, `--alert-ms`); it
  pauses while the island is hovered or focused (as the timer does) and restarts on a merge (×2).
- **Error shake:** a `danger` alert shakes the shapes row 3 × 6 px in 300 ms (CSS `.island-shake`,
  restarted per alert); reduced motion: the red tint only.
- **Rolling digits:** `components/nav/island/RollingNumber.tsx` (each digit a 0–9 column moved by
  `transform`, 200 ms; keyed from the right; plain text for screen readers). The game's score uses it
  (pill, peek and card).
- **Device / route context** (`components/nav/island/IslandContext.tsx`, mounted by the island, rank 5):
  while a device is open, "tictacOS · Files" etc. stays live (visible once part 3 shows the island in
  devices); after a route change, "01 Home" shows for 1.2 s, but only when something else is live
  (with nothing live the idle island already says where you are).
- /dev's island section: an "Error alert (shake)" button.

### Frame check (the board's films, production build with the /dev flag, headless Chromium on the Iris Xe)
- **Films by screencast** (Daylight, so black shapes show on the page): *a second activity splits
  off* ✓ (bulge 60–140 ms, the neck stretches and pinches 160–220, two shapes by ~240, content in
  after the goo, the circle a beat later); *swap primary* ✓ (the shapes trade sizes through the goo
  bridge); *an alert interrupts a split* ✓ (the circle merges back, the alert opens, holds with the
  hairline, collapses, splits again); *expand* ✓ (the circle merges into the growing card, the page
  dims, the controls fade up at ~480 ms: the board says 300–420, ours waits for the goo to end);
  *merge* ✓ (the split backwards).
- **Frames at normal speed**, each film on its own: split p50 6.1 / p95 6.4 / max 12.1; the stack
  joining, peek, alerts, expand and collapse max 12–18 ms; 0 frames over 20 ms once warm. The
  first swap after a load is 12–14 ms with a real pointer path. A scripted click that moves the pointer
  onto the circle and clicks in the same instant costs one 50–320 ms frame: the cursor's first orbit
  ring and the swap in one frame (a keyboard swap: 18 ms; pointer resting first: 14 ms).
- **4× CPU throttle:** idle stays 6.1 ms; transitions drop to p50 6–18 / p95 18–48 ms (some 30 fps
  frames). Turning the goo off didn't help: it's style and paint work from the content blur, plus the
  cursor's per-frame ring measure while the pointer is on the island. **[manual]** judge on the
  low-end laptop; the cheaper option, if needed, is to drop the content blur on the low quality tier.
- Phone (390): pill 42, card full width − 10 px, landing in one move (no second slide).
- Reduced motion: no goo writes, no transform on the circle (it fades), no shake, the dim still shows.
- `typecheck`, `lint`, `test` (213), `build`; no console errors (three's `Clock` notice only).
  First-load JS on `/`: **255.1 KB** (unchanged).

### Left (part 3)
- Inside devices: the tictacOS notch (32 px in the menu bar), cherryOS's own Dynamic Island, top
  centre on Tony / JoyStation / Smokify (the nav is hidden inside devices since R2.2; the device
  context activity is already there for them), and the "In place" frames.

### [manual] for Nasheet
- The goo's look on your screen (blur 5, threshold 22 / −9 in the `<filter>`; `TUCK_X`, the 12 px swap
  lean) and its feel at 340 ms; the 300 ms peek; the dim's strength (0.55); the score's roll.
- Transitions on the low-end laptop (see the 4× note above).

---

## R2.8 Island v2 — part 3 of 3: inside devices (2026-12-05) · **built, browser check still to do**

### Done (typecheck, lint, test 213, build pass; NOT yet checked in a browser)
- `Island` takes a `variant`: `nav` (steps aside while a device is open, so only one island is
  ever mounted), `notch`, `phone`, `top`, `alerts`. `components/nav/island/DeviceIsland.tsx` picks it:
  from md, laptop → `notch` (in tictacOS's Desktop, over the menu bar, z 1002; not on login / boot),
  phone → `phone` (replaces cherryOS's `.cherry-island` with `.cherry-island-slot`, 11 px down),
  camera / controller / speaker → `top` (centre of the shell's bar; nothing when idle). Below md, in
  any device: `alerts` (top centre, alerts and an opened card only).
- Notch: 32 high, min 176 wide, square top / 12 px bottom corners, content at zoom 0.72, the second
  activity inside it on the right (click swaps); drops down to the 420 card. Phone: 37 × 126 idle,
  `Minimal` left and the new `ActivityView.Trail` right of the camera (music bars, Hand dot, game
  score, sending ring), a 37 circle for the second, card 386 wide. No page dim inside the laptop or phone.
- tictacOS no longer turns alerts into notifications (they're in the notch). The route context moved
  to NavBar; its device half was dropped (decision: the menu bar, status bar and shell bar already
  say where you are, so the island doesn't repeat it; the board's "device / route" row is route only).

### Left
- Browser check at 1440 and 390, both themes, reduced motion: the notch in tictacOS (drop-down card
  over windows, alerts), the phone's island in hand (lead / trail, circle, card inside the screen),
  the top centre on Tony / JoyStation / Smokify, alerts-only on a phone; the "In place" frames and
  60 fps. Then update CLAUDE.md §15 (R2.8 done) and commit.
