# PLAYTEST-HUD-READABILITY — phone HUD readability + stats presentation

Zack, playing the live build on his phone (2026-11-24), verbatim —
this lane owns four of the complaints:

- (a) "the stupid fuckjn empty bar top of screen is lame"
- (b) "the minimal should be larger and more clear" (the minimap)
- (c) "The bar of resources needs writing more hi def" +
  "Drugs stock barely readable"
- (d) "Yellow fonts no symbols for all your stats no change in
  shape or delineation is fuckinb lame"

Positive kept, untouched: the world/building geometry ("inlove
how you got the shapes of everhtbjg down") — no world, map or
building code changed. No game numbers, prices or dials changed
(one dial ADDED, below — a cap, at its shipped value only).

## (a) The empty bar — identified, removed

The bar was the DOM `#hud-bar` in client/index.html (styled in
client/style.css as a paper "newsprint clipping" strip across
the top of the screen, with slots #hud-resources / #hud-day /
#hud-rep). **No script in client/js ever populated those slots**
(grep-verified: zero references) — the real HUD is the canvas
HUD in ui.js, so the DOM strip rendered empty on every boot, and
on a portrait phone it sits in the letterbox above the canvas
as a dead cream bar. Removed: the markup (index.html) and the
four CSS rules (#hud-bar, #hud-resources, #hud-day, #hud-rep).
The canvas HUD is now the one HUD. Pinned in
tools/hud_readability_test.mjs (the files no longer carry the
ids/rules).

Disclosed: the same DOM section's `<div id="prompt">` was
dropped by a concurrent lane's index.html rewrite while this
lane was in flight — nothing in client/js reads that node (the
prompt is canvas-drawn by ui.js drawPrompt), and the after
screenshots show canvas prompts rendering. Not this lane's
change; left as the owning lane left it.

## (c) "Hi def" text — the display-fit boost (ui.js)

Root cause: the canvas backing store is a fixed 960×540 that
CSS shrinks to the phone's width — on a 390px portrait phone
every canvas pixel lands at ~0.41×, so the shipped bold 13px
band-A text rendered at ~5 CSS px. The a11y text dial scales
fonts, but nothing connected it to how small the glass got.

Fix (client/js/ui.js): `refreshDisplayBoost()`, read at every
`UI.draw()` from the canvas element's own bounding rect — when
the canvas is DISPLAYED smaller than its backing store, the
effective text scale (the player's own text dial × boost) grows
by the shrink ratio, capped by the new dial
`DISPLAY_TEXT_DIALS.boostMax = 2`. Displayed at or above backing
size (desktop), the boost is exactly 1 and every shipped font
string is byte-identical — the WO-X04 pins ('bold 13px
monospace' at scale 1, 13→20 at 1.5×) pass un-superseded. All
HUD text flows through scaledFontPx, so band A, bar labels and
values, the zone plate, prompts, dialogue and menus all gain
together. The drugs stock is band A's PRODUCT item: it also
gained its own glyph (▣ PRODUCT 10/100) so the stock reads as a
labelled counter, not a bare number in the row.

DISPLAY_TEXT_DIALS was sheeted + doored in this same pass, per
the dial-sheet discipline (the designed bell rang on it):
credits.js door key `displayText`; docs/DIAL-SHEET.md snapshot
line + Addendum v17; counts superseded in place with reasons —
tools/dial_sheet_test.mjs tree/door 65 → 66, tools/credits_test.mjs
door key list gains `displayText`.

## (b) Minimap — larger and clearer (ui.js)

Panel 176×116 → **264×172**; streets draw at a 2px floor (was
1px — a rumour at phone size); the player dot grew 3px → 4.5px
and wears a 6px paper ring; the stall marker grew 4×4 → 6×6 on a
9×9 paper backing; the zone label is bold 12 (was 10) and the
panel header now says MAP. Panel size pinned in
hud_readability_test (264×172 recorded box); hud_layout's
minimap-clears-the-stack checks pass un-superseded.

## (d) Stats — per-stat glyph, shape and tint (ui.js)

`STAT_CODING`, built on the FACTION_CODING precedent (never one
channel): every stat carries a distinct glyph (text), shape
(canvas marker) and tint — health `+` cross #ff5f7a · sanity `◐`
half-disc #b388ff · sleep `☾` crescent #7aa2ff · battery `▮`
battery #ffd23f · hunger `◎` ring #ffa94d · wet `≋` drop
#4dd0e1 · cold `❄` flake #a5e8ff. In each bar cell the drawn
marker (`drawStatMarker`, fill-only paths per the HUD ctx
contract) sits left of the label, the label draws in the stat's
tint, and a 3px tint tick edges the bar track's left end. The
bar FILL keeps the status ramp (good/warn/bad; load bars
inverted as before): the tint says WHICH stat, the fill says
HOW it is doing. Exported on UI as statCoding/statTag/
drawStatMarker, mirroring the faction surface.

## Proof

- NEW tools/hud_readability_test.mjs — **33/33**: bar gone from
  index.html/style.css; STAT_CODING covers 7 stats with distinct
  glyph/shape/tint; every marker draws a distinct shape, unknown
  stat draws nothing; HUD draw records each bar label in its own
  tint; PRODUCT carries ▣; minimap box is 264×172; boost is 1 at
  backing size (shipped fonts), 2 at half display size (13→26,
  10→20), capped at 2 under extreme shrink, releases to 1.
- Existing suites, run on the committed tree's worktree:
  hud_layout **1269/1269** (no supersession), wo_x04_a11y **OK**
  (no supersession), zone_ui **27/27**, dial_sheet **206/206**
  (2 count checks superseded in place, reason above),
  credits **91/91** (door key list superseded in place),
  manuals OK, dialogue_ui OK, dialogue_box_loop OK,
  journal_open OK, lighting OK, **BOOT OK**.
- Screenshots (scratch dist assemblies of client/ by the
  standing copy method, headless Chromium, real boot into play):
  ~/workspace/skidz-hud-scratch/shots/before-phone-portrait.png
  vs after-phone-portrait.png (390×844) — the cream bar is gone;
  band A reads "CASH $40 PURSE 0¢ ▣ PRODUCT 10/100 DAY 1 07:00"
  at arm's length; bar labels read HEALTH/SANITY/SLEEP/BATTERY/
  HUNGER/WET/COLD in their tints; the minimap zone label reads
  "Downtown Eastside". after-harness-800x500.png — desktop-class
  rendering unbroken, markers + tints visible, minimap large.
  (Before/after shots differ in in-game hour — real-clock boots;
  the HUD comparison is the testimony, not the light.)

## Errata — commit sweep + forward repair (2026-11-24)

This lane's commit (94675e3) was built on a temporary index
read from HEAD before three concurrent commits landed
(e1056e0 ART-057, 96f1800 SOUNDTRACK-REMOVAL, bb87743
PLAYTEST-MOBILE-CONTROLS). Its tree therefore reverted those
lanes' files relative to its parent. Repaired FORWARD in the
next commit (no history rewrite): the 16 affected paths were
re-committed at their worktree state — the pure-foreign paths
byte-identical to bb87743, the three shared files (index.html,
ui.js, style.css) at the union of both lanes' changes, which is
the state every suite above ran against. Verified:
`git diff <repair> bb87743 -- <pure-foreign paths>` is empty.

## Boundary

TEST-VERIFIED in-tree. NOT deployed: dist/ untouched by this
lane; the live bundle still serves v13.1. OPERATIONALLY-VERIFIED
waits on the next bundle assembly + Zack's phone. Commit is
selective by hunk where concurrent lanes (mobile-controls,
camera-roads) share ui.js / index.html / style.css /
DIAL-SHEET.md — their hunks are not in this commit.
