# Receipt — TRANSIT DWELL FIX (coordinator, 2026-11-23)

Status: DONE — built, tested (3 consecutive clean runs), committed.

## The defect (found by Lane A's transit live-flip proof, receipts/TRANSIT-LIVE-laneA.md)

On the alight frame, a LIVE bus hit its own rider for 24 damage
(health 100 → 76). Sim mode immune. Mechanism: stepTransit applies
the Frogger hazard after updateBoarding flips the phase to idle,
and the bus rect's `dwelling` flag (`v.dwelling === true`) is only
ever set on sim records — live vehicles express dwelling as speed
at/below the transit dwell dial, which the rect never consulted.

## The fix (client/js/map.js, two parts)

1. `toBusRect`: `dwelling` now also derives from the record's
   speed — `Number.isFinite(v.speed) && v.speed <= transitClient.cfg.dwellSpeedMaxMps`
   (the transit module's own dial, G3). Covers live dwelling
   generally (a stopped bus never hits).
2. `stepTransit` hazard: skipped on any step whose boarding events
   include `alighted`. Snapshot speed lags, so part 1 alone still
   raced (1 of 2 runs pre-part-2). The bus a rider just stepped off
   is never a hazard on that frame — deterministic, not timed.

## Verification

- tools/transit_live_test.mjs ×3 consecutive: TRANSIT LIVE OK,
  "FINDING: none" every run (pre-fix: finding printed every run;
  one pre-fix run also failed 1 check under load — uncharacterized,
  not reproduced in any post-fix run).
- tools/transit_integration_test.mjs OK; tools/boot_test.mjs OK.

## G4 manual section (draft)

§TRANSIT. Buses you can board will not run you over — not while
they wait at the stop, and not on the step where you climb off.
Why: a bus is only a hazard while it is moving through you; the
game reads "standing at the stop" off the same speed the real
feed reports, and stepping off a bus is never the same frame as
being hit by it. ELI25: the hazard is a property of motion, not
of proximity — the fix names the two ways a bus is known to be
still (its own dwelling flag, its reported speed) and the one
frame where position alone would lie (the alight frame).
