# SKIDZ — DESIGN SYSTEM

**Canonical design system for SkidZ on the Block / Cute City.** This document governs all
generated UI and art for the game and its C2 surface (Odin). It is built only from the
game's real, shipping sources — every hex, size, and rule below names the file it was
traced to. Sprite scale (32 px per metre, entity sizes) is owned by the companion art
spec (`SKIDZ-DEFINITIVE-ART-SPEC.md`); this document owns UI.

**Sources**

| Source | What it owns here |
|---|---|
| `~/workspace/skidz-release-v16/client/style.css` | `:root` tokens, shell/CRT frame, DOM menu, prompt sticker, touch controls |
| `~/workspace/skidz-release-v16/client/js/juice.js` | `PALETTE` (JS mirror of `:root`, plus spray rack), splat colours, floaters |
| `~/workspace/skidz-release-v16/client/js/ui.js` | Canvas HUD: stat bars, zone plate, minimap, dialogue box, panels/menus, HUD colour aliases, layout dials |
| `~/workspace/skidz-release-v16/client/js/v1-entities.js` | Secondary colour rack (`COLORS`, `POPULATION_COLORS`) |
| `~/workspace/skidz-release-v16/release/epic2/FIGMA-PASS.md` | The 14 Figma master assets (component seed set), export sizes |
| `~/workspace/odin-map/build/CITY-BUILD-NOTE.md` (RESTYLE section) | The same tokens applied to the Odin C2 surface; per-layer colour assignment; the one derived colour |

Identity in one line (style.css header): **CRT phosphor + graffiti halftone + newsprint —
Cute City pink/green on near-black.**

---

## 1. Colour tokens

### 1.1 Core palette — 13 distinct hexes

Source: `style.css` `:root`, mirrored entry-for-entry in `juice.js` `PALETTE` (each JS
entry is annotated with its CSS variable). This is the whole core palette; nothing else
is core.

| Token (CSS / JS) | Hex | Role |
|---|---|---|
| `--background` / `background` | `#0b0a10` | Canvas/page ground |
| `--ink` / `ink` | `#07060b` | Deepest ground; text on bright fills; hard-shadow colour |
| `--panel` / `panel` | `#12101c` | Panel and button fill |
| `--paper` / `paper` | `#f3ecd9` | Newsprint text (primary foreground) |
| `--paper-dim` / `paperDim` | `#cfc5a5` | Muted newsprint (secondary text, stat labels) |
| `--pink` / `pink` | `#ff2e9a` | Primary identity: game-frame border, panel edges, player marker |
| `--pink-hot` / `pinkHot` | `#ff5fb4` | Headings, product readout, primary touch button |
| `--green` / `green` | `#46ff7d` | Phosphor accent: buttons, prompt text, hairlines |
| `--green-dim` / `greenDim` | `#1fae52` | Dim green (Odin parcels layer) |
| `--danger` / `danger` | `#ef1e50` | Hurt vignette, bad state, demolished-diff |
| — / `neon` | `#28d6dc` | JS-only. Chinatown neon cyan; spray rack (U-008) |
| — / `orange` | `#ff941f` | JS-only. Spray rack (U-008); warn state; stalls |
| — / `yellow` | `#f5e84a` | JS-only. Spray rack (U-008); cash readout; floater default |

CSS-only aliases (same values, no new hexes): `--text` = `#f3ecd9` (= paper);
`--accent` = `#46ff7d` (= green).

Effect tokens (CSS custom properties, verbatim):

- `--halftone`: `radial-gradient(circle, rgba(255,46,154,0.16) 1.1px, transparent 1.6px)`
- `--halftone-green`: `radial-gradient(circle, rgba(70,255,125,0.13) 1.1px, transparent 1.6px)`

### 1.2 HUD semantic aliases and derived neutrals

Source: `ui.js` `COLORS` (the canvas HUD's binding of the shared palette). Three
rain-dark neutrals are derived from panel and exist only here:

| Alias | Value | Role |
|---|---|---|
| `shade` | `rgba(7,6,11,0.88)` | ink at HUD opacity (overlay grounds) |
| `panelEdge` | = pink | HUD/prompt/panel edge rule colour |
| `accent` | = green | Phosphor hairline paired with the pink rule |
| `text` / `muted` | = paper / = paperDim | HUD text / labels |
| `cash` | = yellow | Cash readout |
| `product` | = pinkHot | Product readout |
| `good` / `warn` / `bad` | = green / = orange / = danger | Stat-bar state fills |
| `player` | = pink | Player marker (incl. minimap dot) |
| `stall` | = orange | Market stalls |
| `track` | `#2a2735` | Stat-bar track — "panel lifted one step" |
| `road` | `#3f3a4d` | Rain-dark street neutral |
| `block` | `#1b1826` | Minimap ground — "panel-adjacent dark" |

### 1.3 Secondary rack

Source: `v1-entities.js` `COLORS` (in written order) — the rack the game itself uses
where the core palette runs out of distinguishable hues (adopted for Odin layer
assignment per CITY-BUILD-NOTE):

`#e927a9` (magenta) · `#28d6dc` (neon) · `#ff941f` (orange) · `#f5e84a` (yellow) ·
`#77717b` (grey) · `#52634b` (olive) · `#d9a066` (tan)

New hexes contributed: **magenta `#e927a9`, grey `#77717b`, olive `#52634b`,
tan `#d9a066`** (neon/orange/yellow duplicate §1.1). `POPULATION_COLORS` fallback for
an unlisted body type/role is `#77717b`.

### 1.4 Derived colours — the rule and the one precedent

Where a further distinguishable colour is needed, it is an **HSL lightness shift of an
existing palette hue**, named and logged (CITY-BUILD-NOTE, RESTYLE). Exactly one
derived colour exists:

- **contours `#a8965c`** = paper-dim at HSL lightness −22 points (Odin contours layer only).

Panel-at-alpha is not a new colour: Odin chrome uses `rgba(18,16,28,α)` = panel
`#12101c` at alpha.

### 1.5 Accounted literals outside the token tables

Traced, so the hex audit is complete — these are single-use literals inside
`style.css`, not tokens:

- `#17141f` — game-shell backdrop gradient start (`#game-shell` background, → ink at 68%)
- `rgba(2,2,5,0.42)` — CRT vignette edge (`#game-shell::after`)

**Flagged non-canonical (drift, do not propagate):** the EPIC2 Figma page's swatch
notes (FIGMA-PASS.md) record amber `#ffd23f`, window blue `#9fdcff`, and a near-black
written as `#14101c`. None of these is in `:root` or `PALETTE`. Under the drift rule
(§6) they are rejected for game UI; the Figma masters' export colours are governed by
§1.1–1.3, not by the swatch board.

### 1.6 Explicitly outside this palette

Faction coding is **never colour-only**: `ui.js` `FACTION_CODING` keeps its own
Okabe–Ito + glyph + shape discipline. Do not recolour faction markers from this
document, and do not cite this palette as faction colours.

**Colour counts:** 13 core hexes (§1.1) + 3 HUD neutrals (§1.2) + 4 secondary-only
hexes (§1.3) = **20 canonical hexes**, + 1 derived (§1.4) = 21 accounted, + 3 flagged
non-canonical (§1.5).

---

## 2. Typography

Source: `style.css` (DOM) and `ui.js` (canvas, via its `font(px, bold)` helper).

| Element | Spec | Source |
|---|---|---|
| Primary stack | `"Courier New", ui-monospace, monospace` | style.css `body` |
| Default weight | **700** (the whole UI is bold) | style.css `body` |
| Canvas text | Same stack via `font(px, bold)`; every size passes through the accessibility text-scale dial: default 1, clamp 0.8–1.6 | ui.js `A11Y_DIALS` |
| Menu headings | pink-hot; letter-spacing 0.04em; layered shadow (§4) | style.css `#menu h1, #menu h2` |
| Touch buttons | `ui-monospace, monospace`, bold, 11px; primary 14px; letter-spacing 0.04em | style.css `#touch-buttons button` |
| HUD stat text | 13px bold (values) / 10px (labels, tags) as drawn | ui.js `drawHUD` |
| Zone nameplate | 12px bold; presence tags 10px | ui.js `ZONE_UI_DIALS` (namePx 12, tagPx 10) |
| Minimap caption | 10px bold | ui.js `drawMinimap` |
| Selection | background pink, colour ink | style.css `::selection` |

Type rule: **Courier monospace only.** No second typeface exists anywhere in the
shipping UI; generated UI that introduces one is off-system.

---

## 3. Geometry, spacing, corners

| Rule | Value | Source |
|---|---|---|
| Corners | **Square everywhere** (`border-radius: 0` by absence) — the only round elements in the system are the touch joystick and touch buttons (50%) | style.css throughout |
| Game frame | 16:9 fit: `width: min(100vw, 100vh × 16/9)`; border 3px solid pink; outline 2px solid `rgba(70,255,125,0.75)`, offset 5px | style.css `#game` |
| Frame shadow stack | `0 0 0 7px ink, 0 0 26px rgba(255,46,154,0.38), 0 0 64px rgba(70,255,125,0.20), 10px 12px 0 rgba(255,46,154,0.30), −8px −6px 0 rgba(70,255,125,0.18)` | style.css `#game` |
| Hard shadows (UI) | Offset, zero blur, palette colour: buttons/prompt use `3px 3px 0` in pink or green | style.css `#menu button`, `#prompt` |
| HUD padding | 10px | style.css `#hud`; ui.js plate padPx 10 |
| Layout dials | gap 14px, row gap 6px, panel-to-edge margin 16px, monospace char-width ratio 0.62, prompt max 2 lines | ui.js `A11Y_DIALS` |
| Stat bar | Width 72px (`STAT_BAR_WIDTH`), track `#2a2735` | ui.js |
| Minimap | 264 × 172 px, margin 12px, ground `block`; player-following view window 18,200 × 9,200 world px (v19 fix) | ui.js `MINIMAP_*`, `MINIMAP_VIEW_*` |
| Prompt sticker | Padding 7px 14px; border 2px pink; rotated −1.1°; bottom 18px (190px on coarse pointers) | style.css `#prompt` + media query |
| Menu button | Padding 8px 18px; border 2px green | style.css `#menu button` |
| Joystick | 112px ring, 3px border `rgba(70,255,125,0.65)`; knob 46px, `rgba(255,46,154,0.8)` | style.css `#joystick`, `#joystick-knob` |
| Touch buttons | 58px circles (primary 68px); grid 3 × 62px columns, gap 10px | style.css `#touch-buttons` |
| Rendering | `image-rendering: pixelated` on body and canvas | style.css |

Sprite/world scale (32 px per metre; player 64 px, person 48–50 px, car 150×56 px) is
**not** restated here — the art spec owns it; this document points at
`release/DEFECT-FIX-MINIMAP-SCALE.md` via the art spec.

---

## 4. Effects

All effects are pure CSS/canvas overlays (`pointer-events: none`, no JS cost) —
style.css `#game-shell` pseudo-elements and body background:

| Effect | Spec | Source |
|---|---|---|
| Halftone dots (body) | `--halftone` at 9px tile + `--halftone-green` at 11px tile, offset 4px 5px, over ink | style.css `body` |
| Halftone dots (menu) | Same gradients at 10px / 13px tiles, offset 5px 6px, over `rgba(7,6,11,0.90)` | style.css `#menu` |
| Scanlines | `repeating-linear-gradient(0deg, rgba(0,0,0,0.20) 0 1px, transparent 1px 3px)` | style.css `#game-shell::after` |
| Phosphor drift | `linear-gradient(rgba(70,255,125,0.05), rgba(255,46,154,0.04) 55%, rgba(0,0,0,0.10))`, size 100% × 180px, `mix-blend-mode: screen`, animation `phosphor-drift 9s linear infinite` | style.css `#game-shell::before` |
| CRT vignette | `radial-gradient(ellipse 108% 96% at 50% 50%, transparent 58%, rgba(2,2,5,0.42) 100%)` | style.css `#game-shell::after` |
| Shell backdrop | `radial-gradient(ellipse 120% 90% at 50% 42%, #17141f 0%, ink 68%)` | style.css `#game-shell` |
| Heading glow | `2px 2px 0 ink, 4px 4px 0 rgba(70,255,125,0.75), 0 0 22px rgba(255,46,154,0.5)` | style.css `#menu h1, #menu h2` |
| Prompt glow | text-shadow `0 0 7px rgba(70,255,125,0.65)`; box glow `0 0 18px rgba(70,255,125,0.22)` | style.css `#prompt` |
| Menu ambience | text-shadow `0 0 9px rgba(70,255,125,0.35)` | style.css `#menu` |
| Spray rack | Splat colours = [pink, green, neon, orange, yellow]; floater text defaults to yellow | juice.js `SPLAT_COLORS`, `floater()` |
| Reduced motion | Phosphor drift animation off under `prefers-reduced-motion: reduce`; FX scale 0.25 in juice | style.css media query; juice.js `FX_SCALE` |

No other gradients exist in the system. **No gradient may be introduced** beyond the
halftone dots, the two shell radials, the scanline/phosphor linear gradients above,
and canvas lighting as implemented in `ui.js` `drawLightingOverlay`.

---

## 5. Components — 15 entries

Each entry: where it is implemented, its token bindings, and its states. Canvas
components are drawn by `ui.js`; DOM components by `style.css`; masters by FIGMA-PASS.md.

### 5.1 Game Shell & CRT Frame
- **Where:** style.css `#game-shell`, `#game`. **Bindings:** ink shell, pink 3px frame
  border, green outline, shadow stack (§3), scanline/phosphor/vignette overlays (§4).
- **States:** default; reduced-motion (drift off).

### 5.2 Menu Screen (DOM front page)
- **Where:** style.css `#menu`. **Bindings:** halftone ground over `rgba(7,6,11,0.90)`,
  paper text, pink-hot headings with heading glow.
- **Content:** title `SKIDZ ON THE BLOCK`; subtitle "The dirty side of the SkyTrain.
  Everybody owes somebody $40." (ui.js `GAME_SUBTITLE`).

### 5.3 Menu Button
- **Where:** style.css `#menu button`. **Bindings:** panel fill, 2px green border,
  green text, `3px 3px 0` pink hard shadow, padding 8px 18px.
- **States:** default · hover/focus-visible (fill green, text ink, shadow pink-hot).

### 5.4 Canvas Panel & Menu System
- **Where:** ui.js `drawPanel`, `drawMenu`, `drawMenuLine`. **Bindings:** shade ground,
  panelEdge (pink) rules, paper text, paperDim secondary.
- **Covers:** title screen, runner select ("CHOOSE YOUR RUNNER"), Street Journal,
  pause stack. Menu lines render in default and selected (bold) forms.

### 5.5 HUD Stat Bar
- **Where:** ui.js `drawStat` within `drawHUD`. **Bindings:** label paperDim, track
  `#2a2735`, fill by state; bar width 72px.
- **States:** good = green · warn = orange · bad = danger.

### 5.6 HUD Readouts & Zone Plate
- **Where:** ui.js `drawHUD`, `drawZonePlate`. **Bindings:** cash in yellow, product
  in pink-hot; zone nameplate 12px bold paper; faction presence tags 10px as
  glyph + label + level word — **never colour-only** (§1.6).
- **States:** plate shows the zone's live feed level, falling back to its standing
  status (flagged standing) when no feed is wired.

### 5.7 Minimap
- **Where:** ui.js `drawMinimap`. **Bindings:** 264×172px, ground `block` `#1b1826`,
  player dot pink, zone-name caption 10px bold.
- **Behaviour (v19):** player-following window 18,200 × 9,200 world px through the
  same world transform as the game — not a whole-world fit (the v18 defect).

### 5.8 Prompt Sticker
- **Where:** style.css `#prompt` (DOM) and ui.js `drawPrompt` (canvas). **Bindings:**
  `rgba(7,6,11,0.94)` ground, 2px pink border, green glowing text, pink hard shadow,
  −1.1° rotation — a spray-tag sticker taped over the glass.
- **States:** visible · hidden (`.hidden`).

### 5.9 Dialogue Box
- **Where:** ui.js `drawDialogueBox`. **Bindings:** panel/shade ground with pink edge
  rule, paper text; wraps to the prompt line discipline (max 2 lines for prompts,
  `A11Y_DIALS.promptMaxLines`).

### 5.10 Touch Joystick
- **Where:** style.css `#joystick`, `#joystick-knob`, `#joystick-zone`. **Bindings:**
  112px ring, green 65% border, halftone-over-ink fill, pink 80% knob with pink glow.
- **States:** shown only on coarse pointers / ≤800px viewports (`#touch-controls`).

### 5.11 Touch Action Buttons
- **Where:** style.css `#touch-buttons`. **Bindings:** 58px circles, 2px green border,
  `rgba(18,16,28,0.85)` fill (= panel at alpha), paper labels, pink hard shadow.
  Every button is labelled in words (USE · RUN · ACT and the spray/board/sound/pause sets).
- **Variants:** `.primary` (68px, pink border, pink-hot text, green shadow);
  `#action-sprint` (pink border, pink-hot text).

### 5.12 Pickup Glow (master)
- **Where:** FIGMA-PASS.md `fx/pickup_glow` (node 1:227), 64×64. **Bindings:** hot-pink
  corner brackets + 12% pink wash. Drawn **under** any pickup/stealable sprite so
  interactables read on a phone screen.

### 5.13 Sprayable-Wall Marker (master)
- **Where:** FIGMA-PASS.md `wall/sprayable_marker` (node 1:459), 160×160.
  **Bindings:** dark brick panel + dashed hot-pink outline + spray-can glyph +
  "SPRAYABLE" label. This is the sprayable-surface language: a wall the player can
  tag carries this treatment; an unmarked wall is not sprayable.

### 5.14 Figma Master Component Set (seed library)
- **Where:** Figma file "SkidZ — EPIC2 graphics pass" (key `oUZd1MNLTLItD4JmBys3lO`),
  manifested in FIGMA-PASS.md. Built from chunky rectangle "pixels" (editable vector
  rects, no raster); the jank is intentional and kept. **14 leaf assets:**

| Asset | Node | Size / export | Use |
|---|---|---|---|
| `vehicle/car_rustbucket` | 1:45 | 256×128 PNG @1x (@4x master) | Traffic hatchback |
| `vehicle/cop_car_vpd` | 1:79 | 256×128 PNG @1x | VPD cruiser; heat/wanted moments |
| `vehicle/bus_translink_night` | 1:112 | 512×256 PNG @1x | Night bus; route blob recolours per route |
| `weapon/crowbar` | 1:131 | 64×64 PNG | Stealable pickup |
| `weapon/lead_pipe` | 1:174 | 64×64 PNG | Stealable pickup |
| `weapon/bottle` | 1:215 | 64×64 PNG | Stealable pickup |
| `fx/pickup_glow` | 1:227 | 64×64 PNG | See 5.12 |
| `graffiti/tag_skidz` | 1:317 | ~150×64 PNG @2x | SKIDZ block tag for tagged walls |
| `graffiti/piece_pigeon_eye` | 1:380 | 100×60 PNG | Hero wall piece / menu flair |
| `wall/sprayable_marker` | 1:459 | 160×160 PNG | See 5.13 |
| `prop/streetlight_neon` | 1:472 | 96×224 PNG | Sidewalk streetlight with glow disc |
| `critter/pigeon` | 1:510 | 64×48 PNG | Ambient critter; flip + 2-frame bob |
| `flair/neon_arrow` | 1:535 | 100×55 PNG | Doorway/objective arrow |
| `flair/sparkle` | 1:546 | 32×32 PNG | Juice overlay for pickups/tags/UI pops |

- **Not yet in the set** (FIGMA-PASS.md, future passes): directional vehicle variants,
  2-frame wheel/pigeon animation variants, roof-fade tiles, NPC crowd extras.

### 5.15 Odin C2 Chrome
- **Where:** `odin-map-city.html` as restyled (CITY-BUILD-NOTE, RESTYLE). **Bindings:**
  panel ground `rgba(18,16,28,α)`, paper text, pink borders/headings, neon links,
  Courier font; every layer toggle carries a colour dot in its assigned palette colour.
- **Layer colour assignment (from the note):** boundary paper dashed · footprints
  1999 paper-dim · 2009 tan · 2015 orange · OSM buildings pink-hot · DIFF new green ·
  DIFF demolished danger · lanes neon · streets grey · contours derived `#a8965c` ·
  parcels green-dim · bridges pink · tunnels magenta dashed · business licences
  yellow · Port/Wreck Beach neon · X-Files paper (Scully points pink-hot) · THUG green.
- **Basemap treatment:** tiles cannot be recoloured, so street basemaps get the CSS
  filter `invert(.94) hue-rotate(185deg) brightness(.9) contrast(1.06) saturate(.72)`;
  satellite gets `saturate(.82) brightness(.93) sepia(.22)`. Treatment applies to tile
  imagery only, never to vectors.

---

## 6. Rules

1. **Palette-drift rejection.** Any hex that is not in §1.1–§1.4 (or the accounted
   literals in §1.5) is rejected and the work regenerated. The Odin restyle shipped
   under a full hex audit: every colour literal in the file accounted for. Generated
   UI/art is held to the same audit.
2. **No private colour sets.** juice.js states the discipline: the shared PALETTE is
   the source of truth and "no module keeps a private colour set anymore." New code
   or generated assets bind tokens; they do not introduce literals.
3. **Fallback is law.** The game must look right with zero generated files present.
   Generated art is additive, never load-bearing (operator rule, restated in the
   EPIC2 hand-off: exports are drop-in replacements for existing footprints).
4. **Square corners.** Radius is 0 except the two touch controls (§3). A rounded
   panel, chip, or button is off-system.
5. **Courier only.** No second typeface (§2).
6. **Faction is never colour-only** (§1.6).
7. **New colours only by the derivation rule** (§1.4): HSL lightness shift of an
   existing hue, named, logged in this document. One precedent exists (contours).
8. **Keep the jank.** The masters are intentionally chunky-rect pixel builds
   (FIGMA-PASS.md, operator preference). Generated work matches that grain;
   `image-rendering: pixelated` is part of the look, not a defect.

---

## 7. Magic Patterns mapping

Mechanical translation for loading this system into Magic Patterns as a design
system when the operator's API key lands. Names are fixed here so ingestion is a
transcription, not a design session.

### 7.1 Colour styles → Magic Patterns colour entries

One entry per token, named `skidz/<name>`, value = hex (alpha noted where the token
is an rgba):

`skidz/background` #0b0a10 · `skidz/ink` #07060b · `skidz/panel` #12101c ·
`skidz/paper` #f3ecd9 · `skidz/paper-dim` #cfc5a5 · `skidz/pink` #ff2e9a ·
`skidz/pink-hot` #ff5fb4 · `skidz/green` #46ff7d · `skidz/green-dim` #1fae52 ·
`skidz/danger` #ef1e50 · `skidz/neon` #28d6dc · `skidz/orange` #ff941f ·
`skidz/yellow` #f5e84a · `skidz/track` #2a2735 · `skidz/road` #3f3a4d ·
`skidz/block` #1b1826 · `skidz/magenta` #e927a9 · `skidz/grey` #77717b ·
`skidz/olive` #52634b · `skidz/tan` #d9a066 · `skidz/contours-derived` #a8965c
(derived, Odin only) · `skidz/shade` rgba(7,6,11,0.88)

Semantic aliases become entries under `skidz/semantic/`: `cash` → yellow ·
`product` → pink-hot · `good` → green · `warn` → orange · `bad` → danger ·
`player` → pink · `panel-edge` → pink · `muted` → paper-dim.

### 7.2 Type styles → Magic Patterns text entries

`skidz/type/body` — Courier New / ui-monospace / monospace, 700 ·
`skidz/type/heading` — same stack, 700, letter-spacing 0.04em, colour pink-hot ·
`skidz/type/hud-value` — 13px bold · `skidz/type/hud-label` — 10px ·
`skidz/type/nameplate` — 12px bold · `skidz/type/touch` — ui-monospace, 11px bold,
letter-spacing 0.04em · `skidz/type/touch-primary` — 14px bold.

### 7.3 Effects → Magic Patterns notes/CSS

Magic Patterns output is HTML/CSS; the §4 effects transfer as literal CSS attached
to the components that use them: halftone backgrounds (9/11px body, 10/13px menu),
scanline + vignette overlays on the shell, phosphor-drift keyframes (9s), hard
offset shadows (never blurred, except the documented glows). Supply the §3/§4 CSS
values verbatim in the generation prompt; do not paraphrase them into "a glow effect."

### 7.4 Components → Magic Patterns components

| This doc | Magic Patterns component | Variants / states |
|---|---|---|
| 5.1 Game Shell & CRT Frame | `SkidzShell` | motion: default / reduced |
| 5.2 Menu Screen | `SkidzMenuScreen` | — |
| 5.3 Menu Button | `SkidzMenuButton` | state: default / hover / focus |
| 5.4 Canvas Panel & Menu | `SkidzPanel` | line: default / selected |
| 5.5 HUD Stat Bar | `SkidzStatBar` | state: good / warn / bad |
| 5.6 Zone Plate | `SkidzZonePlate` | feed: live / standing |
| 5.7 Minimap | `SkidzMinimap` | fixed 264×172 frame |
| 5.8 Prompt Sticker | `SkidzPrompt` | state: visible / hidden |
| 5.9 Dialogue Box | `SkidzDialogue` | — |
| 5.10 Touch Joystick | `SkidzJoystick` | — |
| 5.11 Touch Action Buttons | `SkidzTouchButton` | variant: default / primary / sprint |
| 5.12 Pickup Glow | `SkidzPickupGlow` | fixed 64×64 |
| 5.13 Sprayable Marker | `SkidzSprayableMarker` | fixed 160×160 |
| 5.14 Master Set | imported as assets, not components | per FIGMA-PASS export table |
| 5.15 Odin C2 Chrome | `OdinPanel`, `OdinLayerRow` | layer dot colour per §5.15 table |

### 7.5 Ingestion checklist

1. Create the Magic Patterns design system named **"SkidZ / Cute City"**.
2. Enter the 22 colour entries (§7.1) and 7 type entries (§7.2) exactly as named.
3. Build the components in §7.4 order, binding only the named entries; paste the
   §3 geometry and §4 effect CSS verbatim into prompts.
4. Generate the two Workstream-2 surfaces against it: the composition dashboard and
   the Odin C2 menus.
5. **Verify before export:** extract every hex from the generated output and diff
   against §1. Any hex not in the tables = palette drift → reject and regenerate
   (Rule 1). Check corners are square except touch controls, and type is Courier only.

---

*— Muse. Compiled 2026-12-05 from the shipping v19 sources named above. No value in
this document was invented: where a source disagreed with another (the Figma swatch
notes), the disagreement is recorded in §1.5, not smoothed over.*
