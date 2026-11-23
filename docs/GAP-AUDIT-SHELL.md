# GAP AUDIT — SHELL & SENSES (ART / SOUND / CUSTOMIZATION / ACCOUNT / SHELL)

Date: 2026-11-23. Read-only audit; no code changed.
Scope: the shipped browser client (`client/`) as booted by
`client/index.html` → `client/js/main.js`, against
`~/workspace/skidz/DESIGN-SPEC-2026-11-22.md` (spec),
`docs/production-package/PRODUCTION-PACKAGE.md` (package,
U-001..U-150), and `docs/press-kit/`.
Classifications: **WIRED** (reachable in the shipped loop,
call path named) / **BUILT-UNWIRED** / **PARTIAL** (missing
piece named) / **DESIGN-ONLY** / **ABSENT** (search named).

======================================================================
1. ART
======================================================================

## 1.1 World rendering — WIRED (vector geometry, no textures)
`client/js/map.js` draws the compiled OSM twin as canvas
vector geometry: roads/buildings composed from `fillRect`
calls over the world data, viewport-culled (the map-render
optimization cut Main & Hastings from 5,622 to 396 canvas
ops). Buildings are stylized rect compositions, not textured
sprites — the world is real geometry in placeholder dress.
Evidence: `map.js` `drawRoad`/`drawBuilding` (fillRect only);
repo-wide `drawImage` in `client/js/` occurs exactly once
(`v1.js:537`, NPC portraits — see 1.3).

## 1.2 The sprite pipeline — BUILT-UNWIRED, and its files are missing
`client/js/assets.js` (`Sprites.load/get/status`) is a
complete sprite/tile loader — imported by **nobody**
(`grep -rn "assets.js" client/js/ client/index.html` → no
importers). Worse, the directories it loads from do not
exist: `client/assets/sprites/` and `client/assets/tiles/`
are absent (`ls` → No such file or directory). Only its
`assets/benchmark/*.png` targets (8 files) exist on disk.
If it were imported tomorrow it would resolve almost every
sprite to its null fallback. The SNES sprite-sheet look the
spec §9.4 describes ("16-bit SNES pixel art") has no live
pipeline in the shipped client.

## 1.3 Character art — PARTIAL (three grades of figure coexist)
- **The player** (`player.js` `draw()`, called from
  `main.js` `draw()`): a hand-coded pixel figure built from
  ~20 fillRects — red torso, skin tones, hair, four facing
  variants for the face. One fixed look, no outfit input,
  no animation frames. WIRED but frozen.
- **The jam cast** (`v1.js` `drawPerson`, line ~535): real
  art exists — SVG portraits under
  `client/assets/art/characters/` (hustler, transit
  passengers, delivery workers; 24 files incl. Godot
  `.import` sidecars) drawn via `drawImage` at 32×48 when
  the image loaded, coloured-rect fallback otherwise.
  Single static frame per NPC. WIRED (jam layer).
- **The integrated population** (`v1-entities.js`
  `drawPopulationBody`, wired by Stream 2): a coloured
  torso rect + head rect + name label, colour by role
  (vendor orange, dealer pink, outreach cyan…). Placeholder
  geometry standing in for ~370–490 bodies a night. WIRED,
  placeholder-grade.
- **Ghosts** (`stain.js` `drawGhost`, called from
  `main.js`): rect figure, translucent, skin by cause/tier
  (golden T4, flat bus, drip rain, clutch dug) via
  `ghostSkin`. WIRED. The store's richer cosmetic ghost
  renderer is a different function — see §3.

## 1.4 Animation — PARTIAL (no frame animation anywhere)
Search: `grep -rn "walkCycle|animFrame" client/js/` → none;
no sprite frames are ever swapped. What moves: positions
(everything), replay-driven ghosts (input-log playback —
real motion, §4.2 of the spec working as designed), the
rain streaks (1.6), juice floaters/particles. Legs never
move; a walking character slides with a static figure.

## 1.5 Palette discipline — WIRED
One palette: `juice.js` exports `PALETTE` (source of truth
`style.css` `:root` — Cute City pink/phosphor green on
near-black, newsprint paper). `ui.js` imports it; the WO-X06
pass removed private colour sets. Faction coding is
Okabe–Ito colour + glyph + shape, never colour-only
(`ui.js` `FACTION_CODING`). This part of §9.4 ("Chinatown
neon against rain-dark streets") is genuinely enforced in
code.

## 1.6 Day/night visuals — ABSENT in the shipped draw path
The clock is real Vancouver time, but the world never
darkens. Search: `grep -n "night|dark|tint|lighting"
client/js/map.js` → no lighting code; `v1.js` `drawOverlay`
applies no darkness tint. Spec §9.4 ("the twin's real night
is the lighting model — it is dark when it is dark") and
package U-088 (dynamic lighting + visibility radius,
streetlight pools) are **DESIGN-ONLY**. At 3 AM the block
renders at the same brightness as noon.

## 1.7 Weather visuals — PARTIAL (a permanent jam rain, not the weather system)
`v1.js` `drawOverlay` strokes 70 animated rain lines,
unconditionally — it rains on screen regardless of what
`weather.js` reports (LIVE / STALE / OFFLINE MODEL). The
real weather system drives survival and traffic factors
(Stream 2's stale-traffic wiring), never the pixels. No
clear-sky, snow, or fog state exists. Package U-010
(weather/ambient overlay) and U-070 (spray drip animation
in rain — `buff.js` computes drip *data* for wall pieces,
which is WIRED as data) are otherwise unbuilt as visuals.

## 1.8 Juice — WIRED
`juice.js`: trauma screen shake, hitstop (time freeze),
hit flash, hurt vignette, particle bursts, spray splatter
with drips, floating text, flash rects; respects
`prefers-reduced-motion`. Wired in `main.js`: `Juice.update`
per step, `applyShake/drawWorld/drawScreen` in `draw()`,
`Juice.hurt()` + `shake(0.3)` on health drop. Screen feel
is the most finished art system in the game.

======================================================================
2. SOUND — SFX AND SCORE
======================================================================

Existence check first, as ordered. `grep -rn "AudioContext"
client/ backend/ tools/` → exactly one hit:
`client/data/secret/qa.html:66` — a QA page, not the game.
`grep -rn "createOscillator" client/` → zero. Audio files:
**39 MB** under `client/assets/audio/` — 8 soundtrack .wavs
(title, explore, night, chase, cash, success, warning,
click) and a voice library (`showcase_*` ×15,
`the_last_train_to_thursday_*` ×40,
`the_twenty_dollar_emergency_*` ×21).

## 2.1 The audio engine — WIRED (file-based, no Web Audio)
`client/js/audio.js` (98 lines): HTMLAudioElement playback.
Four looping music tracks, four SFX, and `playVoice(path,
pitch)` — voice lines with pitch shift and automatic music
ducking (0.24 → 0.10 while a voice plays). Autoplay policy
handled honestly: nothing sounds until the first keydown/
pointerdown unlocks it. Mute is a module flag.

## 2.2 Call sites in the shipped loop — WIRED (jam layer drives it)
- `v1.js`: click on interactions, cash on sales, warning,
  success; music state machine at `v1.js:413-416` — `chase`
  when suspicion > 45, else `night`/`explore` alternating
  by the clock; `playVoice` for NPC dialogue (NPC records
  carry `voice:` .wav paths + pitch, e.g. `v1.js:69-71`).
- `main.js:697`: the M key / touch M button →
  `AudioSFX.toggleMute()` with a prompt confirming state.
- The `title` track is in the MUSIC map but **no caller
  ever requests it** (`grep "playMusic('title')"` → none):
  the title screen plays `explore`. PARTIAL.

## 2.3 What the package promised — DESIGN-ONLY (WO-20, all four units)
Package U-096 (Web Audio context + 32 spatial panners),
U-097 (dynamic music stems: 4 layers × 3 zones × day/night
crossfades), U-098 (VO bark system, 50+ lines per
archetype, respect-gated), U-099 (offline decode budget),
U-100 (per-stem volume settings that persist) — **none of
it exists**. The shipped engine predates the package's
design and does none of these things: no spatialization
(a siren sounds the same at 10 m and 500 m), no stems
(whole-track swaps), barks are full authored voice lines
on the jam cast only (the integrated population is mute),
and there are no volume settings at all — mute is binary
and **does not persist** (`muted` is a module variable;
nothing writes it to storage).

## 2.4 Ambient city sound — ABSENT
Spec §9.4 names the score as the city's own sounds
(ambient street, SeaBus horn, SkyTrain chime). No ambient
loop exists in the MUSIC map or the assets; the SkyTrain's
arrival plays a *voice line* (`v1.js:227`), not a chime.
The four music .wavs are the entire score.

======================================================================
3. CHARACTER CUSTOMIZATION
======================================================================

## 3.1 Creation flow — ABSENT (a screen that offers nothing)
`client/js/select.js` is one line: `// Owns character
selection.` — a stub. The flow it was meant to own exists
as theatre: boot → title menu → ACTION → `select` state →
ACTION → play (`main.js` `update()`). The select screen
(`ui.js` `drawMenu` 'select' branch) renders a title
("CHOOSE YOUR RUNNER"), one flavour line ("Your look
changes. Your word is still everything."), and "Press
ACTION to step onto the block." Search for anything to
choose: `grep -rn "runner" client/js/` → no runner data,
no options, no list. There is no name entry anywhere in
the client; the character facade's name is hardcoded
`'green'` (`main.js` character object). A new character is
identical to every other new character.

## 3.2 In-game appearance change — ABSENT
`Player.draw` takes no cosmetic input; the figure's
colours are literals. Nothing in the loop reads an outfit
for the living player. You cannot see what you wear
because, in the loop, you do not wear anything.

## 3.3 The store cosmetics — owned server-side, invisible in the loop (BUILT-UNWIRED at the glass)
The catalogue is real: `systems/store-catalog.js` — 15
SKUs: 4 outfits (Rain Slicker, Night Runner, One Clean
Shirt, Winter Parka), 3 phantom skins (Golden Bloodstain,
Static Phantom, Moth-Eaten), locker +4, inventory +2,
character slot, 2 titles (Block Regular, Night Mayor),
the pigeon, Episode: Gastown, supporter pack. Entitlements
are ledger-folded server-side and the client store
(`systems/store.js`) re-verifies and re-folds them; its
rendering half — `resolveCosmetics`, `skinForGhost`,
`drawCosmeticGhost` (golden skin overrides any cause;
outfit trim, title, and pigeon drawn from the fold) — is
built and suite-proven (WO-202 acceptance: client B
renders A's ghost dressed).
**But nothing in the shipped loop calls it.**
`grep -rn "resolveCosmetics|drawCosmeticGhost|skinForGhost"
client/js/` outside `systems/store.js` → only a comment in
`episodes.js`. `main.js` never imports `systems/store.js`;
stain visuals in `main.js` `draw()` use `stain.js`'s
`ghostSkin` (cause/tier only). So today: a player who owns
the Night Runner sees the same ghost as a player who owns
nothing, cannot equip, change, or even view an outfit, and
titles/pigeon render nowhere in the loop. The one
entitlement with a live loop effect is Episode: Gastown
(a district gate, `systems/episodes.js`) — access, not
appearance. The character-slot SKU has no consumer at
all: there is no multi-character UI to spend it in (§3.1).
Purchasing itself also remains closed (payment provider
configured `"none"`; the store refuses honestly) — noted
here only because it bounds what "owned" can mean today.

======================================================================
4. ACCOUNT CREATION
======================================================================

## 4.1 What a brand-new player actually gets — WIRED, and completely invisible
First boot, no input asked, nothing explained:
1. `main.js`: `loadAccount` misses → `createAccount(
   Date.now())` (`stain.js`) — the local account (rep,
   cosmetics list, locker, death count), saved silently.
2. `main.js` `bootSync()` → `loadOrCreateIdentity`
   (`systems/sync.js`): WebCrypto generates an **Ed25519
   keypair on the device**, exports both JWKs, derives
   `accountId = acct-<key fingerprint>`, and stores the
   record — **private key included** — in the local save
   envelope (`systems/save.js` slot over the browser's
   local storage). The sync client then registers the
   public key with the governor server, which pins it;
   every standing change thereafter rides signed
   envelopes under that key.
There is no sign-up screen, no name, no password, no
email, no confirmation — and no moment where the game
tells the player an account exists at all. The FACT-SHEET
says "No accounts"; the truthful version is: an account
is created *for* the player, silently, on first boot.

## 4.2 Recovery and portability — the functions exist; the player has no path (BUILT-UNWIRED, with teeth)
`sync.js` exports `exportIdentity` / `importIdentity` —
the device-move path, documented in-code: "Whoever holds
it holds the account — treat it like a password." Callers:
`tools/wo102_sync_test.mjs` only. No UI, no menu, no key
binding reaches them.
Consequence, stated plainly: **the account lives and dies
with one browser's local storage.** New device, new
browser, cleared site data, or a refused/corrupt save
(§5.4) → a fresh keypair is generated → a fresh account →
the old account's rep, locker, cosmetics, and
entitlements remain on the server, keyed to a key nobody
holds, unreachable forever. For a game whose design
promise is "permadeath that still pays" — the account is
the thing that survives — the survival layer itself has
no survival path a player can use.

## 4.3 Identity in-fiction — ABSENT
The character has no player-chosen name (§3.1); ghosts
and stains carry cause/tier/zone, not a name a player
picked. Spec §3.2's T4 promise — "the block knows your
name" — has no name to know.

======================================================================
5. THE SHELL
======================================================================

## 5.1 Title screen — WIRED, under the wrong name
Boot state is `menu`; `ui.js` `drawMenu` 'menu' branch
draws the panel: title **"EAST VAN: CASH MONEY & CHAOS"**,
subtitle, "Press ACTION to start" (also a touch hit
target). The naming is split across surfaces: the panel
and `client/index.html` `<title>` say EAST VAN…; the
canvas aria-label and everything else say SKIDZ ON THE
BLOCK. A stranger's first screen does not carry the
game's name.

## 5.2 Menus — PARTIAL
Present: title (§5.1), the empty select (§3.1), pause
(Esc → `V1.togglePause` + panel: "PAUSED — EVEN THE
PIGEONS ARE WAITING", with resume/sound/journal hints),
journal (J — but see §5.6: in the integrated loop J is
*also* the job key). The journal panel draws its entries
only as an empty-state line; with entries present it
draws nothing but the close prompt (`ui.js` 'journal'
branch checks the count and renders no list).

## 5.3 Death screen — ABSENT as a screen; the pointer does the work instead
Death sets state `dead` → `UI.showMenu('dead')` →
`drawMenu` has **no 'dead' branch** (branches: menu,
select, pause, journal) — nothing is drawn: no "you
died", no cause, no tally, no prompt. What the player
actually gets is `main.js`'s canvas haunt pointer (S4):
"You died. Your stain waits at (x, y) — go and meet
yourself." for 20 s, plus the stain itself. That pointer
is good; it is not a death screen — the death tithe, the
life that ended, and what survived are never shown.
The `win` state is in the same shape and worse:
`main.js` transitions out of `win` on ACTION, but **no
code anywhere sets it** (`grep "'win'" client/js/` → the
transition check only). There is no win screen because
there is no reachable win.

## 5.4 Settings — ABSENT as a surface (PARTIAL as machinery)
No settings menu exists. What a player can actually
change: sound on/off (M). What exists as machinery with
no player-facing control: text scaling (`ui.js`
`A11Y_DIALS` 0.8–1.6×, `setTextScale` — callers outside
`ui.js`: **zero**), reduced-motion (automatic, from the
OS setting, in `juice.js`). No volume (§2.3), no
brightness, no key remapping, no save of any preference —
mute itself resets on reload (§2.3).

## 5.5 Save/load UX — PARTIAL (saving is total, silent, and single-slot)
Saving: continuous and automatic — governor chains
persist on every accepted proposal, player state at
dawn/death, the version-stamped envelope (`save.js`,
with legacy migration and honest refusal of corrupt/
future saves). Loading: automatic resume on boot
(`loadPlayerState` in `boot()`). Player-facing surface:
**none.** No save indicator, no slots, no load screen,
no "your progress is kept" anywhere. A refused save
loads as null and the game starts fresh with no
explanation (§4.2's teeth). The design intent (offline
print run, §6.7) is served; the player's *knowledge*
that a save exists is not.

## 5.6 Tutorial / onboarding — ABSENT in-game
Search: `grep -rni "tutorial|how to play" client/js/
client/index.html` → no player-facing hits. What teaches
the loop today: the default prompt line ("WASD move · E
interact · Space action · Shift sprint · J journal · Esc
pause"), contextual prompts (job offers explain
themselves; the F5 pointer teaches the stain; the dawn
headline reports settlement). Nothing introduces the
bag check, the tier ladder, sleep, or digging — the
core verbs. The "How to play" text exists only in the
unpublished itch draft (§5.8). Also flagged: the prompt
line says "J journal" while `main.js` binds J to cycling
jobs and `ui.js` binds J to the journal panel — both
fire; the one key is two promises.

## 5.7 The manuals shelf — BUILT-UNWIRED at the glass
WO-108's reader (`systems/manuals.js`) is wired as data:
`main.js` exposes `game.manuals` / `game.manualShelf`
(Part V sections). No key, menu, or screen opens it
(`grep "manualShelf" client/js/` outside `main.js` →
none). Spec §5.5/§5.6's notebook — papers taken, notes
left, manuals picked up, letters — has no shell surface;
the RAG's THE BOOKS page is the nearest live relative.

## 5.8 HUD completeness — WIRED, with two money truths
Drawn every frame (`ui.js` `draw` + `main.js` canvas
lines): cash $, product count, day + real-time clock,
GLOBAL REP, health/sanity/sleep/battery bars, the jam
tribe reps (ROCK/DOWN/SIDE), the zone plate with faction
presence (U-030), minimap with zone name, prompt line,
dialogue box (U-045, WIRED via S5's bus glue), transit
honesty label and governor status line (`T0 · REP · ·
HANDLED ¢ · PURSE ¢`, `main.js` `draw()`).
Coherence gap: the HUD simultaneously shows the jam
economy in dollars (CASH $50) and the governor fold in
cents (PURSE 360¢) — two purses, two units, no line
explaining either. Acceptance treats them as separate
pools by design; a player just sees two numbers that
disagree.

## 5.9 Mobile / touch — WIRED (PARTIAL at the edges)
`index.html` ships a joystick zone + J/M/E/ACT buttons;
`input.js` unifies touch + keyboard, grows every canvas
hit target to the 44 px dial, dialogue rows are real
touch rows. Canvas is fixed 960×540, scaled by CSS;
viewport meta locks zoom. Package U-128 (pinch zoom,
gestures) is DESIGN-ONLY — no pinch exists. The PWA
manifest (`client/manifest.webmanifest`) exists but
`index.html` never links it (no `rel="manifest"`, no
icon links) — PARTIAL: the installable-app door is
built and unhung.

## 5.10 The front door (itch page) — DRAFT ONLY
`docs/press-kit/ITCH-PAGE-DRAFT.md` is a complete,
honest page (title, how-to-play, controls, content
notes) — unpublished; the live itch page still fronts
the jam build, and the upload is gated on the
principal's Turnstile click (standing state, not this
audit's finding to re-litigate). The working public
door today is play.cutecity.cc serving the offline
bundle. Neither draft nor bundle page links the other.

======================================================================
6. IN THIS CLUSTER BUT NOT NAMED IN THE PRINCIPAL'S LIST
======================================================================

Systems the design docs place in the shell/senses cluster
that the audit order's list (vehicles, dealing, combat,
food/healing, missions, money/drugs, minigames,
storyline, art, sound, customization, account creation)
did not name:

1. **Dynamic lighting / visibility radius** (package
   U-088) — named here under ART (§1.6): DESIGN-ONLY.
2. **Spatial audio + dynamic stems + per-stem volume**
   (package U-096/U-097/U-100) — under SOUND (§2.3):
   DESIGN-ONLY.
3. **The in-game shop UI** (package WO-23, U-111..115) —
   **contradicts the spec**: §7.3 forbids an in-game
   storefront screen in the flagship ("purchase happens
   on itch / the game's site"). The package plans one
   anyway. Unbuilt either way; the divergence is the
   finding — one of the two documents is wrong.
4. **The notebook** (spec §5.5) — the shell surface for
   papers/notes/manuals/letters: BUILT-UNWIRED (§5.7).
5. **The credits wall** (`client/js/credits.js`, U-017) —
   built (65/65 suite, dial-registry door); no reference
   from `main.js`/`v1.js`/`ui.js` — no shell path opens
   it in the loop.
6. **ODbL attribution surface** (package U-132) — the
   attribution *manifest* file does not exist in
   `client/data/`; attribution itself is WIRED in part:
   the dialogue box footers the OSM credit on every
   conversation (U-045), and credits data names sources.
7. **The supporter pack as a deliverable** (spec §7.1:
   soundtrack + art book + dev notes as a priced file) —
   the SKU exists; the assets exist (this audit's §1/§2
   inventories); no packaged deliverable or delivery
   surface exists.
8. **Ghost trace privacy controls** (package U-125:
   toggle your traces' visibility) — ABSENT; no setting,
   no toggle, no trace-visibility concept in the client.
9. **Stain cinema** (U-014: Pigeon Park projects the
   day's most-viewed stains nightly) — `stain.js`
   `buildProgramme` is built; nothing in the loop calls
   it or renders a programme. BUILT-UNWIRED.

======================================================================
7. THE SHORT LIST (this cluster's gaps, worst first)
======================================================================

1. **Account survival** (§4.2): the persistent layer has
   no recovery path a player can use — clear your
   browser data and the account is gone. Export/import
   exist; no surface reaches them.
2. **Cosmetics invisible** (§3.3): outfits/skins/titles/
   pigeon are owned, folded, and renderable — and never
   rendered in the loop. The shop window (the haunting,
   §7.3) shows cause/tier skins only.
3. **No death screen, no win** (§5.3): death draws
   nothing; `win` is unreachable code.
4. **No night** (§1.6): the lighting model is the
   spec's own art direction and does not exist.
5. **Creation is theatre** (§3.1): a select screen with
   nothing to select; no name, ever.
6. **No settings surface** (§5.4): mute is the whole of
   it, and it forgets itself on reload; text scale is
   built and unreachable.
7. **Sound is one layer deep** (§2): file swaps, no
   stems, no space, no ambience, mute population.
8. **Sprites have no pipeline** (§1.2): the loader is
   orphaned and its asset directories don't exist.
9. **Onboarding is a prompt line** (§5.6), and it
   mislabels the J key.
10. **Two purses on one HUD** (§5.8): dollars and cents,
    jam and governor, unexplained side by side.

— End of audit. Evidence standard: every classification
above names the file and the grep/read that proves it;
searches that returned nothing say so.
