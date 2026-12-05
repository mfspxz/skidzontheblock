# ENTITIES-UPDATE ACCEPTANCE (Lane A, Wave 14, Unit 1)

Failing-first acceptance harness for the coordinator's
integration pass: tools/entities_update_test.mjs. TEST ONLY —
no product module was edited. The harness is the spec; the
wiring is the coordinator's hands.

## What it pins

WO-004 intended v1-entities.js to refresh inside the loop:
`Entities.update(dt, state)` (v1-entities.js:204) re-derives
the clock from `vancouverNow()` on a 1 s cadence (clockTimer
reset to exactly 1 at :207, `updateClock()` at :208) and
re-syncs the weather view on every call (`syncWeather()`,
:64-67). receipts/WIRING-DETERMINISM-laneA.md proved the
shipped fact: nothing in client/ calls `Entities.update` —
v1.js:76 calls `Entities.init()` once — so the entities
clock/weather view is frozen at boot.

## The two directions (one suite, run output verbatim)

SHIPPED-STATE — the real game booted through main.js
(boot_test idiom), frames pumped:
- PASS diagnostic: init clock equals the bracketed
  vancouverNow() (08:02, bracket 08:02..08:02).
- FAIL (EXPECTED RED): with the wall clock scripted past a
  minute boundary and 120 frames pumped, the entities clock
  still reads 08:02 against vancouverNow 08:03 — the intended
  check "clock tracks vancouverNow() under the game loop".
- PASS diagnostic: shipped clock is still the frozen init
  value.
- FAIL (EXPECTED RED): with the weather client changed
  underneath the shipped loop (LIVE, 12.5 °C) and 60 frames
  pumped, the view still shows temp=null / OFFLINE MODEL.
- PASS diagnostic: shipped weather view is still the frozen
  init view.

DRIVEN-STATE — `Entities.update(dt, state)` called directly
against the real module, state = v1's own state object
(V1.getDebugState().state), scripted time via Date.now
(vancouverNow derives from it; no sleeps, no races):
- PASS: one update(1.0) advances the clock across the
  scripted minute boundary (08:03, exact).
- PASS: the same update re-syncs the weather view from the
  changed client (temp −3, mode LIVE, wind 30).
- PASS: re-synced rain factor is the measured normalization
  (2.4 mm / 5 = 0.48).
- PASS ×3, the 1 s cadence exact: after a firing update the
  timer is exactly 1, so at +0.016 s and +0.516 s accumulated
  the clock does NOT advance early (still 08:03 with the wall
  clock already at 08:04's minute), and the update carrying
  the accumulation to 1.016 s advances it (08:04, exact).

Totals (two consecutive runs, identical): 10/12 pass,
2 expected-red, 0 unexpected failures; exit code 1 by
design until the shipped wiring lands. boot_test BOOT OK.

## The integration call (coordinator's to place)

As understood from the code: the call belongs where both
operands already live — inside `V1.update(dt, game)`
(client/js/v1.js:114), one line:

  Entities.update(dt, state);

v1.js already imports Entities (:7), already owns `state`
(the object update() reads: suspicion, merchCooldown,
downed — exactly the fields Entities.update consumes), and
V1.update is itself called once per main-loop update from
main.js:138. No call site in main.js can supply `state`
without reaching into v1. Cadence needs no coordinator
handling: the 1 s clock timer and weather.js's refreshMs
throttle are internal to the module. Placement and the
fixed-step vs per-frame choice are the coordinator's; the
harness's DRIVEN half drives per-call and is insensitive to
that choice, and the SHIPPED half flips green under any
placement that reaches Entities.update from the loop.
