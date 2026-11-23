# CLOSURE LANE F — THE FRONT DOOR: receipt

Indictment: docs/GAP-AUDIT-2026-11-23.md + GAP-AUDIT-SHELL.md.
Owned: client/index.html, client/js/ui.js, client/js/select.js,
client/js/systems/sync.js (identity surface), NEW
client/js/systems/appearance.js, main.js DRAW-side only.
Named cross-file touches (each flagged in its unit below):
client/js/audio.js (Unit 5's persistence target), client/js/player.js
(Unit 4's consumption — Lane D's file, minimal lines, listed exactly).

Commits: 188a397 (U1 machinery) · 5da3c18 (U4) · f741f43 (U5 audio) ·
18e44f3 (U1 surface + U2 + U3 + U5 shell). All deliverables signed
(pl wsign, key d452a6b7bdefd1ac, manifest appended).

## Unit 1 — ACCOUNT SURVIVAL: DONE

- sync.js gains the player-carryable form of the identity:
  `encodeRecoveryCode(identity)` = `SKIDZ-KEY-1:` +
  base64url(JSON of the exportIdentity payload);
  `decodeRecoveryCode(text)` parses (whitespace-tolerant) and
  validates NOTHING itself — importIdentity remains the judge
  (shape + key-id binding), exactly as the module's doctrine says.
- The surface is a DOM panel in index.html (#account-panel,
  inline-styled — style.css is not this lane's): the account id
  named, the code in a readonly field with a copy button
  (clipboard, with a select-by-hand fallback), and the restore
  path beside it (paste → decode → importIdentity → reload under
  the restored identity; refusals answered in-world, nothing
  written on a refused import).
- Openings: the pause menu's ACCOUNT + RECOVERY CODE row, and the
  title screen's restore line ("4 · HAVE A CODE? RESTORE YOUR
  ACCOUNT" — key 4 / its own hit target → UI.openAccountPanel(),
  one draw-side line in main.js draw()).
- Told once: the title/creation surface carries the account
  notice (two lines, in-world voice: the account lives in this
  browser; its key page is in the pause menu) until shell prefs
  (skidz.shell.v1, save.js envelope) record accountTold; the
  pause surface carries the standing account line forever after.
- Proof: tools/identity_recovery_test.mjs, 32/32 — against the
  REAL Worker (FakeD1) and REAL sync module: earn rep 30 +
  cashHandled 488, settle, take the code, wipe (fresh storage),
  prove a fresh boot would mint a STRANGER (the audit finding,
  demonstrated), restore from the code, same accountId,
  created:false, totals read off the canonical fold identical
  (rep/cashHandled/tier), the restored key settles new work
  under the pinned key (rep 31). Refusals: non-code, truncated
  code, key-id-forged record, stranger-key record.
  Panel fill proven headlessly: with an identity in storage the
  panel shows a 614-char code and names the account id.

## Unit 2 — DEATH SCREEN + WIN SCREEN: DONE

- drawMenu 'dead': the cause line from Lane C's plumbed
  vocabulary (state.lastStain.cause, read live; epitaphs per
  cause in ui.js — bus/cold/starved/exhaustion/dug/rival/od/
  traffic/puddle; unmapped → the standing line "The block took
  you. It does not say why."), what you kept (the book keeps REP
  + tier), what you lost (locker count named, hand empty), the
  stain pointer (x, y), the respawn line as the menu action.
- drawMenu 'win': name · TIER 4 · REP, lifetime handled cash,
  two standing lines, ACTION back to the block.
- THE WIN SETTER — implemented draw-side in main.js draw(),
  per the S4 haunt-pointer precedent (frame-consumed records
  live in draw), so no Lane A line is owed. Exact block, after
  the haunt-pointer section, before V1.drawOverlay(ctx):

    if (game.state === 'play' && !game.winReached
      && game.status?.tier === 'T4' && game.status?.next === null) {
      game.winReached = true;
      setState('win');
    }

  statusOf's `next` is null only at the ladder's top, so the
  condition IS "T4 with the ladder complete". Lane A's
  promotion wiring feeds the fold; this line only notices.
  Semantics: once per page session (winReached is not reset);
  ACTION on the win screen rides the standing win→menu
  transition. If the coordinator wants a re-fire per life, the
  one-line reset belongs with startLife's wiring (update-side,
  Lane A/C) — drafted as G4 WO-F5 below, not silently chosen.
- The Night Depot ending was not touched or forked.

## Unit 3 — NIGHT DARKNESS (U-088): DONE

- LIGHTING_DIALS (ui.js, exported registry in the house style,
  every value dial-commented): day/night alpha 0/0.74, dusk ramp
  16.5→19.5, dawn ramp 5.0→7.5, lamp spacing 170px, radius 64,
  cap 64, interior alpha 0.10, player pool 46/0.32.
- darknessAt(hour) is pure; the clock is the GAME clock
  (game.hour — the hour the HUD prints and the sleep gate
  reads), passed by main.js draw() into UI.drawLighting.
- drawLightingOverlay: ONE pass after the world draws (main.js:
  after Juice.restoreShake, before drawScreen/setHUD) — a
  darkness fill, warm fills inside the building bounds in view,
  additive radial pools sampled along street/crossStreet
  centrelines culled to the camera view and capped, one pool on
  the player. No per-entity lights.
- Proof: tools/lighting_test.mjs, 22/22 — a software rasterizer
  composites the real overlay's paint and samples pixels:
  14:00 → zero fill ops, ground untouched; 03:00 → open street
  lum 30.9 (day 100), lamp point 131.0 and warm (R>G), interior
  47.6, player pool 94.7; darknessAt ramps/wraps; the REAL map
  respects the 64-lamp cap.
- Perf: the acceptance pack's composed frame measured dry
  2.941 ms / rain 1.857 ms against the 16.7 ms budget (PASS);
  at day alpha the overlay returns before painting anything.
  The dry delta vs the 1.241 ms baseline is reported as
  measured on a shared, loaded box — not attributed.

## Unit 4 — CHARACTER CREATION MADE REAL: DONE

- NEW client/js/systems/appearance.js: RUNNER_NAMES (12 authored
  street names, none belonging to the named cast), LOOKS (6
  palette variants as data; look #1 IS the shipped figure's
  literals, so the default runner is pixel-identical),
  persistence via save.js envelope (skidz.appearance.v1),
  drawFigurePreview (the select screen's standing pick), and
  the store fold: refreshOwned() builds a store client from
  the device identity and reads entitlements() (re-verified +
  re-folded by the client; offline → its persisted local fold,
  source labelled in ownedSource). This module is the loop's
  FIRST importer of systems/store.js. main.js boot() calls
  refreshOwned() after bootSync().
- select.js: was a one-line stub; now the picker — cursor rows,
  cycleName/cycleLook over the appearance data, live-applying
  (appearance persists per cycle; no confirm hook needed), and
  poll() (move-vector edges + choice1–4), called from main.js
  draw() while the select state is up (one draw-side line).
- ui.js 'select' branch: name row + look row with ◀ ▶ hit
  targets (choice1–4), the preview figure painted from the
  picked look, the worn-cosmetics line, the standing action.
- Player.draw consumption (Lane D's file — the minimal lines,
  named here for Lane D; content verified at HEAD, swept into
  Lane D's own fb4ba67 when they staged player.js for U-047):
  +1 import (currentAppearance from systems/appearance.js);
  the six literal fillStyles → look.boots/pants/torso/trim/
  skin/hair; torso → outfitBody || look.torso and trim →
  outfitTrim || look.trim from resolveCosmetics; + a worn
  block before restore(): owned title over the head, the
  pigeon on the shoulder. Backing rects and face ink stay
  literal (the silhouette), by design and noted in-code.
- Proof: tools/appearance_test.mjs, 30/30 — Player.draw's real
  paint calls recorded: defaults carry every jam literal;
  picking rain-slicker repaints; an owned outfit's body+trim
  override; the pigeon rect and the 'Night Mayor' title ride
  the player; the poll cycles from real key events through
  input.js's own listener (Digit3, held arrows).

## Unit 5 — SHELL HONESTY: DONE

- Real name everywhere: GAME_TITLE 'SKIDZ ON THE BLOCK' (ui.js),
  index.html <title>SkidZ on the Block</title>, and
  manifest.webmanifest LINKED (it already carried the right
  name — it was simply never linked; audit §1.3 closed by the
  link alone).
- Settings surface = the pause menu, cursor rows (↑↓ move,
  ←→ adjust, E/Space activate): RESUME (host handler →
  V1.togglePause), SOUND on/off, VOLUME bar, TEXT SIZE
  (setTextScale — the existing API — persisted in shell prefs
  and restored at ui.js load), ACCOUNT, FIELD MANUALS,
  CREDITS WALL, STREET JOURNAL. Surfaces opened from pause
  return to pause (host isPaused probe); the journal keeps
  its open-over-play close when it wasn't opened from pause.
- audio.js (named cross-file touch — the brief's "volume +
  mute persisted FOR audio.js"): BASE_LEVELS × a volume scalar,
  {muted, volume} persisted at skidz.audio.v1, setVolume/
  getVolume/isMuted exported; every hardcoded level now
  derives from the base table (music .24, duck .10, sfx .52,
  warning .38, voice .82 — unchanged at volume 1).
- J labelled true: DEFAULT_PROMPT now reads 'J jobs' (the
  loop's binding cycles the job board); the journal lives on
  its own pause row and its J/E close line. One binding, one
  label.
- Manuals shelf: pause → FIELD MANUALS lists manuals.sections()
  (the real 160-section shelf), cursor + E opens the record —
  Root layers (HOW/WHY/ELI25 where present) then the verbatim
  body, wrapped, ↑↓ scroll, E back. Credits wall: pause →
  CREDITS WALL renders the entries the host sets (below).
- Credits data path: credits.js imports ui.js (dial registry),
  so the wall travels by setter — main.js module glue:
  UI.setCreditsEntries(CREDITS_WALL.map(panelText)) beside the
  S5 dialogue glue. No cycle, no fork of the wall.
- Two purses labelled: the HUD gains a PURSE item beside CASH
  (character.cash, cents, shown when the host state carries
  it), and the F2 status box grows a gloss line UNDER the
  untouched F2 line: 'CASH (top bar) = the hand tonight ·
  PURSE = the governor book'. The F2 line is word-for-word
  what it was (the pack's regex + T2's gate compare against
  it — verified: F-HUD PASS). The gloss growth moved the F5
  haunt pointer's box from y114 to y130 (text/lifetime
  untouched; F-HAUNT PASS).
- Journal branch now lists entries (latest 8, ✓/✗), not just
  a count.

## Gates (all run on the committed tree)

- boot_test: OK (180 frames, all wiring live).
- identity_recovery 32/32 · appearance 30/30 · lighting 22/22.
- a11y (wo_x04): 56/56. dialogue_ui: OK. dialogue_box_loop 24/24.
- manuals_test: 508, ALL PASS. wo102 sync: 50/50 (identity
  surface change is additive; the old path is unharmed).
- integration_acceptance: PASS across the board (F-HUD, F-SKIM
  unexplained 0¢, F-HAUNT, perf in budget) — 10/10 held.
- Menu branches driven headlessly (throwaway probes, 31 + 6
  checks): title/select/pause rows/manuals/credits/journal/
  dead (od + unmapped-cause fallback)/win all render their
  lines; pause cursor lands on VOLUME after two Downs; the
  account panel fills with a real code.
- credits_test: 69 checks, FAILURES — pre-existing wave drift,
  NOT this lane: the wall's pinned hashes for stain.js and
  transit.js predate Lane C's bed56d3 and Lane D's 7b869c6.
  ui.js is not a walled organelle; none of my files appear.
  Re-pin drafted as WO-F3.
- dial_sheet: 132/140 — the designed bell: LIGHTING_DIALS is
  exported and detected; the sheet + door flips are Lane A's
  (JOBS_DIALS / SURVIVAL_DIALS / TRANSIT_CONFIG await the same
  flip from sibling lanes). Exact flip drafted as WO-F1.

## Named cross-lane items

1. Lane A — WO-F1 (dial flip): sheet LIGHTING_DIALS in
   systems/dials.js with the live values (dayAlpha 0,
   nightAlpha 0.74, duskStartHour 16.5, nightStartHour 19.5,
   nightEndHour 5, dawnEndHour 7.5, lampSpacingPx 170,
   lampRadiusPx 64, lampAlpha 0.5, lampWarmth '255, 196, 110',
   maxLamps 64, interiorAlpha 0.1, playerRadiusPx 46,
   playerAlpha 0.32) + door registry name `lighting`.
2. Lane A / coordinator — WO-F2 (name facade, one line):
   main.js's character facade still answers 'green'. In the
   facade definition: `get name() { return
   currentAppearance().name.toLowerCase(); }` — appearance.js
   is already imported in main.js (refreshOwned). Until then
   stains and ghost skins carry 'green' while creation shows
   the picked name.
3. Lane D — player.js lines changed by this lane are listed
   verbatim in Unit 4 above; they are already committed
   (inside fb4ba67). No action needed; do not revert them as
   foreign — they are the appearance seam.
4. Wall owner — WO-F3 (credits re-pin): re-hash stain.js +
   transit.js on the credits wall; credits_test returns to
   green when the wave's files settle.
5. Coordinator — WO-F5 (win re-fire semantics): winReached
   resets only on reload today. If a legend should be able
   to re-win per life, clear game.winReached where startLife
   is wired (update-side). Deliberate-once was chosen over
   guessing.

## G4 drafts (follow-up work orders, drafted not dispatched)

- WO-F1 (Lane A): dial-sheet + door flip for LIGHTING_DIALS,
  values above. Acceptance: dial_sheet names LIGHTING_DIALS,
  snapshot == live, door count moves with the tree.
- WO-F2 (Lane A): character.name facade reads appearance
  (one line, above). Acceptance: a stain written after a
  name pick carries the picked name; boot OK.
- WO-F3 (wall owner): credits wall re-pin for stain.js +
  transit.js. Acceptance: credits_test 69/69.
- WO-F4 (shell, next wave): pause-row touch parity — canvas
  hit targets per pause row. Blocker named honestly: the
  press queue carries action NAMES, not row ids, so a tap
  cannot yet say which row it meant; the fix is a row-id
  channel in input.js (registerHitTarget callback or a
  last-tapped-target read), which is input.js's owner's
  call. Keyboard nav ships now; touch buttons for the pause
  ROWS are the gap.
- WO-F5 (Lane A/C): winReached reset on startLife, if the
  coordinator rules re-fire-per-life (Unit 2 note).

## Boundary notes

- main.js UPDATE-side untouched: every main.js change is an
  import, module glue beside S5's, a boot() call, or inside
  draw(). step/update logic is Lane A's, untouched.
- No git reset/stash/clean/force used; selective adds only;
  other lanes' working-tree dirt left exactly as found.
- Verification boundary: TEST-VERIFIED (headless suites +
  the acceptance pack on the real loop). Not operationally
  verified in a live browser session — the account panel's
  clipboard + reload path is proven at the DOM-stub level,
  and the bundle/play-host redeploy is the coordinator's
  wave-end step, not this lane's.
