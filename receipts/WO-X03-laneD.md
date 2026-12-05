# RECEIPT — WO-X03 REPLAY + REGRESSION HARNESS (Lane D, Wave 2)

Date: 2026-11-23 · Builder: Lane D subagent · Status: DONE
(one pre-existing red suite found by the gate — see §3)

Unit 2 of Lane D Wave 2. Note on scope: the dev plan's WO-X03
line is "AUDIO — the city's own sounds"; the coordinator's
Wave 2 brief redefined WO-X03 for this lane as the replay +
regression harness, and this receipt is for the brief's unit.
No client/js file was edited this wave.

## Built

- `tools/replay_regression.mjs` (new) — one command
  (`node tools/replay_regression.mjs`), two halves:

### §1 Replay scenarios — ALL PASS (24/24 scenario checks)

Seeded scenario scripts driven through `client/js/replay.js` +
`client/js/stain.js` + `client/js/sleep.js`:

- **Scripted life, frame-identical.** A 45 s life (seed 4242)
  is recorded, sealed, stored, loaded back, and played: every
  one of the 2,700 frames' playback state (x, y, facing,
  inputs, event) equals the recorded frame; stepped playback
  ends on the same frame; the replay outcome is the recorded
  outcome — the death frame at the death position. Through
  `applyDeath`, the stain playback trims to the 30 s
  bloodstain window and is frame-identical to the life's
  last 30 s.
- **Tamper refusal at every door.** One moved frame (or one
  forged event marker) breaks the seal; the replay store
  refuses to save it; the player opens it as invalid with
  zero frames.
- **Dug night, named cause.** The chance-fix hand-dealt night
  (Shovel, route-hastings, window 0–7, clear) digs the street
  sleeper; the report's dig names digger, route, hour, and
  exposure at threshold, and the cause string reads as the
  receipt for the loss. The take is stain.js's 10–90% of cash
  on hand — arithmetic on the counted night, not a roll.
  Re-running the same dealt night + same spot reproduces the
  report byte-for-byte (zero dice in settlement or replay
  paths, per docs/CHANCE-DOCTRINE.md). The dream stain on the
  owner replays the digger's sealed lap frame-identically,
  including the frame carrying the `dig` event — the replay
  shows the moment the named cause happened.

One harness bug was found and fixed during the build:
`stateAt(i / 60)` can floor to frame i−1 on float error, so
the identity loops sample mid-frame (`(i + 0.5) / tickHz`).
Playback itself was never wrong — stepped playback landed
correctly throughout.

### §2 Suite manifest — 20/21 suites, 432/443 checks

Every existing unit suite runs as a subprocess; the harness
prints one table (suite / result / per-suite pass counts)
and turns red if any suite is red:

boot 1/1 · stain 38/38 · sleep 53/53 · buff 35/35 ·
transit 23/23 · transit_integration 15/15 · weather 16/16 ·
survival 26/26 · jobs 46/46 · depot 33/33 · depot_swap 36/36 ·
books 16/16 · dawn 15/15 · tip 24/24 · npc_exchange 35/35 ·
wo005 1/1 (exit-code suite) · wo006 1/1 (exit-code suite) ·
wo004_wiring 8/8 · wo011_save 9/9 · wo_x04_a11y 1/1
(exit-code suite) · **credits FAIL 0/11 — see §3.**

`node tools/boot_test.mjs` also run standalone after this
unit: BOOT OK (180 frames, zero throws).

### §3 The one red suite is PRE-EXISTING — flagged, not fixed

`tools/credits_test.mjs` (Lane C's U-017) fails identically
when run standalone, with no involvement from this wave
(nothing in client/js or tools/credits* was touched here).
Two stale assumptions from before the chance-fix wave:

1. It sets `clones.sleep.digChanceByTier.street` — the
   `digChanceByTier` dial was DELETED by the chance-fix
   (docs/CHANCE-DOCTRINE.md), so the test crashes with
   `TypeError: Cannot set properties of undefined` at
   credits_test.mjs:86.
2. The credits wall's baked hashes for sleep / buff /
   transit / weather / jobs no longer match the files or
   the proof-ledger manifest — those modules changed after
   U-017 landed (chance-fix, tip fix, transit integration).

Fix belongs to the U-017 owner (Lane C): repost the wall
hashes for the five changed modules and re-point the
nested-dial case at a dial that still exists (e.g.
`sleep.spotPhysics.street.concealment`). The harness keeps
reporting it red until then — that is the gate working, and
this receipt is its first catch.

## Gates

G1: no invariant touched. G2: zero polling — suites are
one-shot subprocesses; playback is pure state stepping.
G3: scenario numbers come from the modules' own dials
(REPLAY_DIALS window/tick, STAIN_DIALS dig range). G4: code
+ this receipt; no manual section (a test harness has no
player-facing surface — its documentation is this receipt
and the header comment in the file).

Signed: tools/replay_regression.mjs (pl wsign, key d452a6b7…).
Commit: 04a7f07.
