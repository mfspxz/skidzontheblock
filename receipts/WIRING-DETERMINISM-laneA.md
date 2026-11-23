# WO-004 WIRING TEST DETERMINISM (Lane A, Wave 12, Unit 2)

Brief scope: tools/wo004_wiring_test.mjs flaked twice under
load (7/8 both times) — once in Lane A's Wave 8 (load ~19),
once in Lane B's Wave 6 regression run. Suspected causes at
dispatch: the fixed 50 ms settle sleep, and the live
Vancouver clock (a minute boundary mid-run). Make the test
deterministic without weakening it; name the exact
mechanism(s), proven vs hardened-on-suspicion.

## The mechanism — PROVEN, and it is not the suspected one

**Nothing in the client calls `Entities.update`.**
`grep -rn "Entities.update" client/ tools/` returns zero
callers. v1.js calls `Entities.init()` once (v1.js:76), and
init runs `updateClock()` + `syncWeather()` exactly once
(v1-entities.js, init body). The entities clock and weather
view are **frozen at init**, and init happens inside the
main.js import.

The old test imported main.js, pumped 210 frames, slept
50 ms, then sampled `vancouverNow()` and demanded the
entities clock text equal it. Any real minute boundary
between init and that sample failed the text check; an
hour boundary also broke the ±1-minute check by minute
wrap (59 → 0, distance 59). The window between init and
sampling is import + pump wall time, which grows under
load — the flake's load correlation.

**Reproduction**: the preserved original (git HEAD version,
imports rewritten to absolute paths, run from /tmp) failed
**3 times in 30 runs** on this box during the fix, always
the identical signature — `FAIL clock text equals
vancouverNow()'s text — clock=07:31 vancouverNow=07:32`
(and 07:32/07:33, 07:33/07:34), always 7/8, always exactly
one minute stale, always only that check. That is the
historical flake, on demand.

**Two earlier theories, dispositioned honestly**:
- *The 50 ms settle sleep* — LATENT, not the flake. In
  this harness the weather client's settled state equals
  its initial state (mode 'OFFLINE MODEL', temperature/
  wind null, rain = offline prior), so no check could
  observe the race. Hardened anyway (condition wait,
  below) because the test's intent is to assert the
  settled fallback, and a future stub change could make
  the race real.
- *Synthetic-timestamp regression starving main.js's
  accumulator* (my own first-draft theory) — the artifact
  is real (the old pump restarted rAF timestamps at
  Date.now() per call, behind its own synthetic end;
  frame() takes min(delta, MAX) with no floor, so
  regressed frames run zero update steps) and an early
  draft of the new test failed twice with the same
  one-minute signature because of it. But it is NOT the
  flake mechanism: with an init-frozen clock, no pump of
  any quality can refresh the entities view. The
  monotonic pump is kept as harness hygiene (a real rAF
  stream never goes backward), not as the fix.

## FINDING for the coordinator (product, not test)

WO-004's wiring is proven at the module level — entities
read weather.js's client + survivalEffects + vancouverNow,
no inline weather survives. But the per-frame refresh the
design intends (`Entities.update` → `syncWeather()` +
1 s-cadence `updateClock()`) is **not wired into any
loop**: in the shipped loop the entities weather/clock
view never changes after boot. Wiring `Entities.update`
into the loop is integration-pass work; when it lands,
this test's clock checks should be revisited — the init
bracket will still pass (init still happens in the
window), but a live-cadence assertion would then be the
stronger test.

## The fix (tools/wo004_wiring_test.mjs, rewritten)

- **Init bracket for the clock**: `vancouverNow()` sampled
  immediately before and after the main.js import
  (weather.js imported first — a pure module that does
  not init the entities). The frozen init clock must
  equal one of the two bracketing samples: exact text,
  and the (hour, minute) pair compared as a unit — no
  wrap-prone minute arithmetic. When no boundary crosses
  the import (the common case) the samples are identical
  and the checks are exact equalities — stricter than
  the original's either/±1 wherever the wiring allows.
- **Condition wait for the weather settle** (replaces
  `setTimeout(50)`): yield to the event loop until the
  client's own state shows the refresh landed —
  `lastAttemptAt > 0 && lastError !== null` (this
  harness's fetch always fails; updateWeather's throttle
  guarantees exactly one attempt). Bounded at 10 s;
  expiry is a reported failure, not a silent pass.
- **Monotonic pump timestamps** across calls.
- All 8 original checks preserved (the settle wait adds
  a 9th). No assertion weakened.

## Acceptance

- **10/10 consecutive runs green under load** — 4 CPU
  hog processes added on top of the shared box; load
  average peaked at 20.19 during the batch (both
  historical flakes happened at load ≤ ~19).
- 3/3 further runs green unloaded; boot_test BOOT OK;
  dial_sheet_test unaffected (104/104).
- During development the intermediate drafts failed
  2/10 and 2/8 under the same load with the proven
  signature — the acceptance batch is the first version
  of the test to survive it.
