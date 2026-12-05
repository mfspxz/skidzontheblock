# CHANCE FIX — Lane C receipt (Zack's order, 2026-11-23)

Flat chance rolls deleted; nights and dawns are now DEALT input,
resolution is simulated detection. Doctrine: docs/CHANCE-DOCTRINE.md.

## Deleted dials / rolls

sleep.js:
- `digChanceByTier` { street 0.80, doorway 0.60, squat 0.42,
  shelter 0.24, couch 0.12, lockup 0.04 } — DELETED
- `prowlChancePerHour` 0.55 — DELETED
- `hazardChancePerHour` 0.10 — DELETED
- `sweepFindBonus` 0.25 — DELETED
- `DIGGERS[].findBonus` — DELETED (became perception, below)
- `HAZARD_EVENTS` flat event list — DELETED (weather + sweep are
  dealt cards now)
- every `rng() < chance` find roll in simulateNight — DELETED

buff.js:
- `secretPaintChance` 0.25 — DELETED, and the roll with it

stain.js `digSleeper` untouched, per doctrine: it is what a dig
DOES (10–90% of cash on hand, dream stain), no longer how one is
decided.

## sleep.js — the new model

DEALT NIGHT (`dealNight(seed, dials)`, pure in the seed):
- Weather: 1 card from a 7-card bag (clear×3, rain×2, wind×1,
  storm×1). Weather carries perceptionMult / noiseMult.
- Roster: 3 draws from a 5-card bag (one card per digger + 2
  'empty street' blanks), without replacement.
- Routes: one card per route (route-hastings, route-alleys,
  route-pender), drawn without replacement per rostered digger.
- Windows: one trim card per digger from a 6-card trim deck,
  applied to the digger's span.
- Sweep: 1 card from a 4-card bag (sweep×1, none×3); if dealt, a
  route card and an hour card (hours 1–5) are drawn.
- The whole dealt night — roster, routes, windows, weather,
  sweep, and the bags' composition — is returned to the caller
  as scoutable street knowledge BEFORE a spot is chosen.

SIMULATED RESOLUTION (`simulateNight`, 10-minute ticks):
- Diggers move along their route's waypoints at their speed,
  ping-ponging, only inside their dealt window; travel pauses
  while engaged at the sleeper's spot.
- A spot/tier is PHYSICAL properties (SLEEP_DIALS.spotPhysics):
  concealment / light / noise / barrierMin. Composed visibility
  = (1 − concealment) × (0.35 + 0.65·light) × (0.4 + 0.6·noise·
  weatherNoiseMult) — a true number, exported via spotVisibility.
- A digger within searchRadiusPx first pays the spot's
  barrierMin at the spot; if their barrierBudgetMin runs out
  first they give up and walk on (gaveUp in the exposure ledger).
  Only then does detection accumulate:
  exposure += detectionPerHour × perception × visibility ×
  weatherPerceptionMult × dt, capped at the threshold.
- Exposure ≥ threshold inside the window → dig via digSleeper.
- The sweep works its dealt route/hour; against rough tiers
  (street/doorway) its detection can end the night as movedOn
  (cash untouched, route + hour + exposure named).
- Determinism: the only rng left is digSleeper's fraction, and
  by default even that stream is seeded from the night's seed —
  same dealt night + same spot = byte-identical report.

NEW PHYSICAL DIAL SET (SLEEP_DIALS):
- nightHours 8, ticksPerHour 6, maxDigsPerNight 2
- detectionPerHour 3.4, detectionThreshold 1.0
- rosterDraws 3, rosterBlankCards 2, weatherBag 7 cards,
  sweepBag 4 cards
- sweepSpeedPxPerHour 420, sweepRadiusPx 110,
  sweepDetectionPerHour 3.2, roughTiers [street, doorway]
- spotPhysics (concealment / light / noise / barrierMin):
  street  .05 / .90 / .70 / 0
  doorway .30 / .70 / .60 / 3
  squat   .55 / .40 / .50 / 8
  shelter .70 / .50 / .40 / 20
  couch   .80 / .30 / .35 / 35
  lockup  .85 / .25 / .30 / 45
- Digger stats (perception / barrierBudgetMin / searchRadiusPx /
  speedPxPerHour): Shovel 1.3 / 120 / 95 / 230 (span 0–7);
  Marla 1.15 / 45 / 85 / 260 (span 2–6); Kid Gloves 0.85 / 10 /
  80 / 240 (span 0–3). 'Nerve' is now the barrier budget: Kid
  Gloves will not spend the 20 min a shelter bed costs.

NAMED CAUSE: every dig entry carries diggerId, diggerName,
routeId, hour, exposure, and a cause string; report.exposures is
the full per-digger ledger (window, exposure, barrier paid,
gaveUp, dug). report.night echoes the dealt night;
report.movedOn names route/hour/exposure when the sweep lands.

ACCEPTANCE (tools/sleep_test.mjs, 53 checks, ALL PASS):
- same seed → byte-identical night report (seed path, spot path,
  and pre-dealt night object path)
- 100 dealt nights (seeds 1000–1099), avg cash loss:
  street 51.2% (dug 88/100) > shelter 28.9% (58/100) >
  couch 7.2% (16/100) > lockup 4.1% (9/100) — rough loses
  ~12× the best spot; locker deep-equal asserted after every
  night in all four arms (400 nights); rep never touched;
  every dig in 400 nights names digger/route/hour/exposure
- Kid Gloves: hand-dealt night — engages the shelter bed,
  spends exactly his 10-min budget against the 20-min barrier,
  gaveUp, no dig; 0 Kid Gloves digs on shelter across 200
  dealt nights
- sweep: hand-dealt sweep moves a street sleeper on (named
  route/hour, cash untouched), passes a shelter bed by

## buff.js — the painter is a roster rule

- `dealDawnRoster(seed, dials)`: 3 draws (BUFF_DIALS.rosterDraws)
  from a 5-card bag (one card per crew member + 1 'short-handed'
  blank), without replacement; seeded, replayable.
- `runDawnBuff` accepts `roster` (ids or member objects; omitted
  = full crew turns out, previous behaviour). Buffing rotates
  over the rostered members only. Result carries `roster`.
- Mik rule: iff SECRET_PAINTER is rostered and anything was
  buffed, he registers his tiny piece on the BEST piece on his
  route — the buffed piece with the highest longevity rep,
  route order breaking ties. The rng is never consulted.
- Foreman rule, same shape: notes are delivered only when
  Doreen is rostered (she is the one who writes them).

ACCEPTANCE (tools/buff_test.mjs, 35 checks, ALL PASS):
- rostered Mik answers even with an rng stream of 0.99;
  unrostered Mik never answers even with an rng stream of 0.0;
  a dealt roster drives the rule exactly (fires iff rostered)
- the answer lands on wall-old (highest longevity rep buffed)
- dealt roster: deterministic per seed, unique, bounded; across
  60 dealt dawns Mik is on 41, off 19
- carried-over acceptance intact: note in the author's notebook,
  grammar closure, drip rain-vs-dry rendering difference

## Regression

Full tools suite run after the change: boot_test BOOT OK;
sleep 53/53; buff 35/35; stain 38/38; jobs 46/46; depot 33/33;
books 16/16; dawn 15/15; tip 24/24; transit OK; transit
integration OK; weather OK; survival OK; wo004 wiring 8/8;
wo005 PASS; wo006 PASS; wo011 save 9/9.
EXCEPTION (pre-existing, not this wave): tools/credits_test.mjs
fails its wall-hash-vs-disk checks — it was already failing for
transit.js / weather.js / jobs.js before this wave (files
changed after the credits wall was sealed). sleep.js / buff.js
now join that list: the credits wall in client/js/credits.js
carries the pre-fix sha256 for both files. See wiring notes.

## Wiring notes (for the coordinator / owning lanes)

1. main.js / UI: call `dealNight(seed)` at dusk and SHOW the
   night (roster names, routes, windows, weather, sweep) before
   the player picks a sleep spot — that scouting beat is the
   game the doctrine buys. Then pass `{ night }` (or the same
   seed) to simulateNight at sleep time.
2. simulateNight signature is backward compatible: `{ seed }`
   deals internally; `{ night }` uses a pre-dealt night;
   `{ rng }` still overrides the dig-fraction stream only.
3. runDawnBuff callers should pass `roster: dealDawnRoster(seed)`
   from buff.js for the dealt-crew behaviour; omitting roster
   keeps the old full-crew dawn.
4. credits lane: client/js/credits.js wall hashes for
   client/js/sleep.js and client/js/buff.js are stale after
   this change (new hashes land in the proof-ledger manifest
   with this wave's signatures) — repost the wall per the
   U-017 repost mechanism. Not edited here: another lane is
   live in credits.js.
5. HAZARD_EVENTS is no longer exported from sleep.js; nothing
   in the repo imported it (verified by grep).
