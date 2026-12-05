# TIP FIX — Lane C, Wave 4, Unit 1 (CHANCE-DOCTRINE compliance)

Doctrine: docs/CHANCE-DOCTRINE.md — chance is input, never output.
Wave 3 shipped one violation in client/js/jobs.js: the trike tip
was a flat output roll (`rng() < dials.fareTipChance`, 25% → 20%
of fare). DELETED.

## What replaced it

The tip EMERGES from the ride the player actually drove:

- `computeTipCents(metrics, fareCents, dials)` (exported, pure) —
  three scores from the ride metrics, each 0..1, dial-weighted:
  - fast = expectedSec / elapsedSec (the routed leg's time vs the
    time the ride really took)
  - clean = 1 − collisions×tipCollisionPenalty − hits×tipHitPenalty,
    floored at 0
  - direct = routedPx / travelledPx (on-route vs wandered)
  Tip pool = fare × tipMaxFrac (0.30); the receipt itemizes
  tipBreakdown {fast, clean, direct} in cents, adjusted so the
  components always sum to the tip paid (rounding drift lands on
  the largest component).
- The trike loop measures the ride: arming a fare's ride phase
  opens a tracker (expectedSec + routedPx from the route); the
  pump accumulates elapsedSec and travelledPx from the live leg;
  finishing the phase freezes the metrics onto the fare before
  its completion computes the tip.
- Host surface: `reportRideMetrics(jobId, {collisions, hits,
  extraSec, extraPx})` — the world wiring reports what a
  player-driven ride actually cost (impacts, stalls, detours).
  The headless on-rails ride reports nothing and measures clean;
  that is the truth of the simulated ride, not a fudge.
- Dials: fareTipChance + fareTipFrac DELETED; added tipMaxFrac,
  tipWeightFast/Clean/Direct (1/2/1), tipCollisionPenalty 0.34,
  tipHitPenalty 0.50 — all in JOBS_DIALS (G3).

## Grep evidence — no rng in the fare path

`grep -n "rng" client/js/jobs.js` after the fix:

```
216:  const rng = options.rng || Math.random;
226:  const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];
314:        id: `errand-post-${board.length + 1}-${Math.floor(rng() * 1e6)}`,
434:          + Math.floor(rng() * (dials.containersMaxPerStop - …));
```

Remaining rng is INPUT dealing only (which passenger/place is
dealt, board post ids, container yields at a stop) — the doctrine
permits dealt situations; it bans rolled resolutions. The fare
completion path and computeTipCents contain no rng (asserted in
the test from source, comments stripped).

## Tests — tools/tip_test.mjs: 24 checks, ALL PASS

- identical ride inputs → identical tip (pure function + two
  identical seeded shifts tip identically fare for fare)
- perfect ride tips the full pool (270¢ on a 900¢ fare); sloppy
  ride (2 collisions, 1 hit, 2× time, 1.5× distance) tips 77¢ —
  strictly less, every score worse; sabotaged wired fare 44¢ vs
  216¢ clean, receipt naming the collisions/hits that cost it
- components sum to the total across 300 swept rides; clean
  score floors at exactly 0 under penalty pile-up
- Regression: tools/jobs_test.mjs 46/46 ALL PASS;
  tools/boot_test.mjs BOOT OK (180 frames, zero throws)

## Wiring notes (coordinator)

- In the live client, the frame loop should call
  `jobSystem.reportRideMetrics(jobId, …)` from the collision /
  hazard systems while a fare ride is live: bus-hit and hazard
  events → hits, vehicle/building impacts → collisions, player
  stalls → extraSec (accumulate), off-route travel → extraPx
  (accumulate). With no reports the tip reflects the on-rails
  ride exactly.
- Fare receipts now carry tipBreakdown / tipScores / tipQuality /
  rideMetrics alongside the existing tipCents — HUD can show the
  passenger's reasoning verbatim ("fast +¢, clean +¢, direct +¢").

## G4 manual section (draft)

### §JOBS — Why your tip is what it is

Nobody rolls dice on your passenger. Your tip is your driving:
get there on the routed time, don't hit anything, don't wander.
The fare receipt shows the three parts — fast, clean, direct —
in cents, and the ride numbers behind them. Drive a clean,
quick, straight fare and the tip is the full 30%. Bang the trike
up and dawdle, and you'll watch each part shrink for the reason
it shrank. Same ride, same tip, every time.
