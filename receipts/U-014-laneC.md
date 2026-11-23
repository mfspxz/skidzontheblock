# RECEIPT — U-014 STAIN CINEMA (Lane C)

Date: 2026-11-23 · Builder: Lane C subagent · Status: DONE (local half)
Spec: docs/BRAINSTORM-2026-11-22.md #13/#15/#16 (proposed unit U-012
there; renumbered U-014 in FACTORY-QUEUE.md). Deps per brainstorm:
haunting index (D1) + replay blobs (R2) — the LOCAL stain/replay
stores from WO-010 stand in for both in this offline half; the
record shapes are identical, so the Phase 1 service (WO-103) can
serve the same programme builder unchanged.

## Built (all in client/js/stain.js, shared module with WO-010)

- `buildProgramme(stains, {sinceMs, limit})` — the night's cinema
  programme: stains written inside the window, ordered by view
  count (ties: newest first), capped by the `cinemaProgrammeLimit`
  dial (5), each entry carrying slot, replayRef, cause, views,
  cause-of-death skin, and venue = Pigeon Park (`cinemaZone` dial).
  View counts decide; because viewed stains persist (WO-010 prune
  rule), the cinema is the persistence engine wearing a projector.
- `ghostSkin(cause, tier)` — cause-of-death skinning (brainstorm
  #16): bus → flat (scaleY 0.25), rain/cold/wet → dripping, dug →
  clutch (hands in pockets forever), default → pale, and T4 →
  golden regardless of cause (golden stain, §3.7/WO-103 rendering).
- `dreamStainPlayback(dreamStain, replayStore)` — brainstorm #15:
  plays the digger's FULL input log untrimmed (never the 30 s stain
  window), with `diggerDeathAtSec` marked from the log's own
  `ev:'death'` frame — the victory lap and the R5 that ends it are
  the same sealed data, played whole.
- `drawGhost` skin rendering (flat/drip/clutch/golden) landed with
  WO-010's receipt; the cinema reuses it for the projection.

## Acceptance — proven headless (tools/stain_test.mjs, U-014 section)

- Programme ordering: fixture views 3/9/9/0 + a 99-view stain
  outside the window → programme is [9-newest, 9-older, 3] at
  limit 3; the out-of-window 99-view stain is excluded; every
  entry's venue is Pigeon Park; skins ride along (rain → drip,
  bus → flat).
- Skin matrix asserted directly: T4 → golden over any cause;
  dug → clutch; bus → flat; rain → drip.
- Bus-death suffix fixture: a 45 s digger log with `ev:'death'`
  at 40 s replays end-to-end — duration 45.0 s (NOT trimmed),
  digger death marked at exactly 40 s, stepping reaches the final
  frame. "A fixture stain with bus-death suffix replays
  end-to-end" — MET.
- Full suite: 38 checks ALL PASS; `node tools/boot_test.mjs`
  green (180 frames, zero throws).

## Wiring notes (for the main.js / world owner)

1. Nightly trigger: at the cinema hour, call
   `buildProgramme(stainStore.list(), {sinceMs: dawnMs})` and play
   each entry via `stainPlayback` projected at the Pigeon Park
   building face (zone id from compiled world POIs — 'pigeon-park'
   is the dial placeholder until the zone registry lands).
2. Dream stains surface in the owner's notebook: on touch, call
   `dreamStainPlayback(account.dreamStains[i], replayStore)` and
   step `result.player`; cut to black at `diggerDeathAtSec` if the
   roasting cut is wanted — the data plays past it either way.
3. Digger-side recording (WO-009 digger NPCs / Phase 1 invasions):
   the digger's recorder must keep running after the dig so the
   suffix exists; `digSleeper` already stores the ref on the owner.

## Gates

G1: view-count persistence is spec §4.1 verbatim; no scope creep.
G2: programme builds on the nightly event, zero polling. G3: venue,
limit are dials. G4: code + tests in tools/stain_test.mjs; manual
section drafted in receipts/WO-010-laneC.md (§HAUNTING covers the
cinema: "the block remembers what the block watches").
