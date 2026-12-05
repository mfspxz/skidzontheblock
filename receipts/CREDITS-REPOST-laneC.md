# CREDITS WALL REPOST + G3 LEFTOVERS — Lane C, Wave 5, Unit 1

Fix list: receipts/WO-X01-laneA.md (Lane A's G3 audit, Lane C
section). Binding doctrine: docs/CHANCE-DOCTRINE.md (no dial
added here decides an outcome; render tuning only).

## (a) DIAL_REGISTRIES completed — credits.js

The U-017 dials door aggregated 5 registries; it now aggregates
ALL 19 exported client registries: the dial sheet's 13 (stain,
sleep, buff, transit, weather, survival, replay, jobs, credits,
systems Dials, config CONFIG, bus BUS_TUNING, skytrain
SKYTRAIN_TUNING) + the WO-X04 addendum pair (a11y A11Y_DIALS,
input INPUT_DIALS) + the four post-audit registries (books
BOOKS_DIALS, depot DEPOT_DIALS, dawn DAWN_DIALS, npcExchange
NPC_EXCHANGE_DIALS).

systems/dials.js exports an accessor (get/set/reset over a live
sheet), not a plain object: the door entry is a getter that
returns Dials.get() at snapshot time, so postings always carry
the live sheet, resets included. ui.js/input.js touch the DOM
at import time — in the browser that is their native habitat;
the headless test installs boot_test's DOM stubs and imports
dynamically (see credits_test.mjs header).

## (b) Stale test fixture fixed — tools/credits_test.mjs

The nested-dial fixture mutated clones.sleep.digChanceByTier —
the dial the chance-doctrine fix wave DELETED. It now turns a
live nested dial: clones.sleep.spotPhysics.street.concealment,
asserted through the third posting. The hardcoded stain hash
prefix in the panel-text check is now derived from the wall
entry itself, so future re-cuts don't stale it again.

## (c) Wall panels re-cut against the manifest

All seven organelle panels now carry the LATEST proof-ledger
manifest sha256 for their artifact, each verified equal to the
file on disk before cutting:

- stain   6ec1ff16… → 7dcdbf58… (after the (d) fix + re-sign)
- sleep   90e947a4… → d5de5bcd… (chance-doctrine fix wave)
- buff    aa204264… → a8406319… (after the (d) fix + re-sign)
- transit 35baf27b… → e7d8afbf… (Lane A WO-X01 dial fixes)
- weather ae384ae4… → 4c48250f… (Lane A WO-X01 dial fixes)
- jobs    c6db5d8d… → 2511b759… (wave-4 tip fix)
- replay  1c35d06e… unchanged (already current)

## (d) Audit findings in Lane C files — fixed

stain.js: ghostSkin alphas (0.85/0.6/0.6/0.6/0.5) and the bus
ghost scaleY 0.25 moved into STAIN_DIALS (ghostAlphaGolden /
Flat / Drip / Clutch / Pale, ghostScaleYFlat); ghostSkin takes
an optional dials param, defaults STAIN_DIALS — returned values
identical. drawGhost's drip alpha factor 0.7 →
STAIN_DIALS.ghostDripAlphaFactor.

buff.js: dripStrokes jitter factors 0.7 / 0.6 and min drip
length 2 moved into BUFF_DIALS (dripJitterBase, dripJitterSpan,
dripMinPx); arithmetic identical, drips byte-identical.

## Tests

- tools/credits_test.mjs: 41 checks, ALL PASS (was: crash at
  the stale fixture before any wall check could complete).
- Full suite re-run at unit end, 23/23 files green: boot OK
  (180 frames, zero throws); stain 38/38; buff 35/35; sleep
  53/53; jobs 46/46; tip 24/24; npc_exchange 35/35; books
  16/16; dawn 15/15; depot 33/33; depot_swap 36/36; full_life
  46/46; telemetry 29/29; wo004_wiring 8/8; wo011_save 9/9;
  wo005 PASS; wo006 PASS; wo_x04_a11y OK; transit OK;
  transit_integration OK; weather OK; survival OK.

## Wiring notes

None. credits.js is consumed by its test and the future RAG
office door wiring (production swap point already documented
in the module header); no main.js changes needed or made.
