# RECEIPT — WO-008 SURVIVAL + THE NIGHT CURVE (Lane A)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE (module +
tests; main-loop wiring is a coordinator step, notes below)
Deps honoured: WO-004 (weather.js, consumed as built). WO-005 is
landing in parallel in Lane B — this module was built against the
DESIGN-SPEC §3 interfaces only; no Lane B file was read for edit or
edited (client/js/systems/, client/js/v1-entities.js untouched).

## Built

- `client/js/survival.js` (new, vanilla JS):
  - Three pressures, 0..100: hunger (100 fed → 0), wet + cold body
    loads, exhaustion (0 rested → 100 spent). `restedness()` =
    100 − exhaustion, which is exactly the HUD sleep stat
    (player.js stats.sleep) — see interface assumptions.
  - Weather coupling per the work order: updateSurvival consumes
    weather.js survivalEffects() every tick — wet grows at
    effects.wetRate, cold at effects.coldRate (both per-minute
    exposure rates, bridged to game hours by the dayLengthSec dial);
    unexposed bodies dry and warm; `sheltered` zeroes exposure.
  - The night curve (spec §3.5) as a pure function:
    hazardPressure(hourFloat) — day floor 0.08, rises from 22:00,
    peak 1.0 across 03:00–04:00, falls to the floor at the 07:00
    break. Daylight service hours: isServiceHour() = 07:00–22:00
    (services open, RAG delivered, trike shifts, boxes stocked).
    Both are re-derived into state on every tick.
  - §3.5 sleep rule inside the restore path: dry sleep restores at
    the full dial; wet sleep (wet ≥ threshold) restores at the
    wetSleepRestoreFactor — wet sleep degrades.
  - §3.6 on-ramp: exhaustion reaching 100 fires a one-time
    `collapse` event and sets state.collapsed — the character
    sleeps where they lie; WO-009 (Lane C) owns the body after.
  - Damage model: starvation (hunger 0), exposure (wet AND cold ≥
    threshold — one load alone never damages), exhaustion (running
    at 100). updateSurvival RETURNS { damage, causes, events } and
    keeps state.damageByCause totals; it never writes into another
    system's state.
  - G3: every number lives in SURVIVAL_DIALS (day length defaults
    from CONFIG.DAY.lengthSec, the shared contract).

## Acceptance — proven headless

`node tools/survival_test.mjs` → 26/26 PASS. Weather fixtures are
real survivalEffects() output from weather.js on fabricated LIVE
states (storm: −12 °C driving rain → wetRate 1, coldRate 1.5;
benign: 15 °C dry → 0/0):
- Curve: floor at midday and at 22:00, monotone rise 22:00→03:00,
  peak held 03:00–04:00, monotone fall to the floor at 07:00;
  a simulated 24 h through updateSurvival shows the same shape in
  state, with services open by day and closed at 03:00.
- Death: a character in the storm who never eats and never sleeps
  dies at hour 04:24 — inside the 24 h, at the curve's peak — with
  starvation, exposure AND exhaustion damage all > 0 and the
  collapse event fired on the way.
- Control: a character who eats (applyEat at hunger < 40) and
  sleeps sheltered 23:00→07:00 takes zero damage across the same
  24 h and ends rested.
- Mechanics: wet-alone deals no exposure damage; sheltered bodies
  gain no wet/cold in the storm; wet sleep restores strictly less
  than dry sleep; applyEat restores exactly the dial.

`node tools/boot_test.mjs` → BOOT OK (module not yet imported by
main.js; boot unregressed). Full Lane A suite green: transit_test,
transit_integration_test, survival_test.

## Interface assumptions (for the coordinator / Lane B reconciliation)

1. hourFloat source: the curve is a pure function of hourFloat.
   WO-004's clock is real Vancouver time (vancouverNow().hourFloat)
   and §3.5 maps the curve onto "the real night" — wiring should
   pass the Vancouver hourFloat. If the jam day clock (game.hour)
   is used instead, the function is unchanged.
2. stats mapping at wiring time: apply returned damage to
   Player.stats.health; set Player.stats.sleep = restedness(state)
   (the HUD SLEEP bar already reads stats.sleep). Hunger/wet/cold
   have no baseline stat — they live in the survival state until a
   HUD owner adds bars.
3. env.sleeping / env.sheltered are WO-009's outputs (sleep state,
   spot quality → shelter). Until WO-009 wiring lands, both default
   false and the pressures simply run.
4. applyEat is the food hook: whoever owns food items calls it;
   the eatRestore dial is the standard meal.

## G4 manual section (draft)

"Three things are always eating you: hunger, the wet cold, and
being awake. Eat when you can — food costs money and the day resets
nothing. Rain is real Vancouver rain; get under cover or get soaked,
and a soaked sleep barely counts as sleep. Stay awake too long and
you will collapse where you stand. And the night presses in: from
ten the block gets meaner, three to four in the morning is the
worst of it, and seven is when it breaks. Daylight is when the
block does business — be awake for that part."

## Gates

G1: offline-first intact (pure module, no I/O). G2: no timers, no
polling — the game loop drives ticks. G3: all tuning in
SURVIVAL_DIALS. G4: code + tests here; manual draft above.
