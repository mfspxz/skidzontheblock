# RECEIPT — WO-009 SLEEP + DUG (Lane C, full unit)

Date: 2026-11-23 · Builder: Lane C subagent · Status: DONE (local/offline half)
Completes the WO-009 remainder noted in receipts/WO-010-laneC.md;
the dig primitive itself (digSleeper, dream stains) landed with
WO-010 in client/js/stain.js and is reused unchanged.

## Built

- `client/js/sleep.js` (new) — spec §3.6, the whole unit:
  - `SPOT_TIERS` — the quality ladder verbatim: street < doorway
    < squat < shelter < couch < lockup (locker room / trike cab).
    `SLEEP_DIALS.digChanceByTier` makes quality the defence stat:
    find chance per digger prowl falls 0.80 → 0.04 up the ladder.
  - Sleep spots as world entities (`createSpot`,
    `createSpotRegistry` with nearest-spot lookup).
  - `placementFor` — log-off = collapse = sleep in place: the
    character's chosen spot if set and known, else where they lie
    at street tier.
  - Sleeper bodies persist in the world (`createSleeperStore`,
    `beginSleep`): visible records for the sleep duration,
    removed on wake.
  - Scripted diggers in SP (`DIGGERS`): Shovel, Marla, Kid
    Gloves — active hours, find bonuses, and NERVE (the best
    tier each will risk; Kid Gloves walks past a shelter bed).
  - Hazard events (`HAZARD_EVENTS`): city sweep (+find vs rough
    tiers), rain front (soaks street sleepers), rival prowl
    (double prowl hour) — the §3.5 night curve as data.
  - `simulateNight` — hourly ticks (dial nightHours=8, 22:00→
    06:00); every dig routes through stain.js `digSleeper`
    (10–90% of cash on hand, dream stain on the owner). Report
    carries digs, hazards, totals, and `cashBankedTowardStatus`:
    §3.6 "sleep is also the save" — what survives the night
    intact is what banks; a dug night banks 0.
  - `drawSleeper` — body-lying-where-it-lies render helper,
    plain canvas calls only.
  - ALL numbers in `SLEEP_DIALS` (G3).

## Acceptance — proven headless

`node tools/sleep_test.mjs` → 21 checks, ALL PASS (exit 0). The
dev-plan acceptance verbatim, 100 simulated nights per arm,
seeded rng, 1000¢ cash on hand:

  rough (street, in-place): avg loss 72.9%, dug 99/100 nights
  best  (lockup, trike cab): avg loss 8.0%, dug 16/100 nights

→ sleeping rough loses more, on average, than sleeping in the
best spot. LOCKER UNTOUCHED asserted after EVERY night in both
arms (200 nights) and rep never moved by digging — both hold by
construction (digging only ever receives the character) and by
assertion. Every dig fraction inside the jam 10–90% range;
dream stains recorded on dug nights; 200-night nerve check:
Kid Gloves digs a shelter bed 0 times.

`node tools/boot_test.mjs` → BOOT OK: 180 frames, zero throws.
`node tools/stain_test.mjs` → 38 checks, ALL PASS (no regression).

## Wiring notes (for the main.js owner — NOT done here by design)

1. Sleep trigger: on log-off AND on exhaustion collapse
   (WO-008 owns the exhaustion meter), call
   `placementFor(liveCharacterFacade, spotRegistry)` →
   `beginSleep(...)` → `sleeperStore.put(body)`; run
   `simulateNight({account, character, placement, rng,
   replayRefFor})` at sleep start (SP) and apply its report at
   wake: cash is already deducted by digSleeper; feed
   `report.cashBankedTowardStatus` to the §3.2 status system
   (Lane B's WO-005 governor consumes it); remove the body.
2. Spot content: zones place spots via `createSpotRegistry` —
   shelter beds at the §2.1 shelter entities, couch spots gated
   by faction favour (WO-006), lockup = locker room + trike cab.
   `character.sleepSpotId` is the player's chosen spot.
3. `replayRefFor(diggerId)` should return the digger NPC's
   sealed lap log (recorder in replay.js) so the dream stain
   replays the whole lap (§4.2); null is safe (stain without a
   replay).
4. Render sleepers between Map.draw and Player.draw with
   `drawSleeper(ctx, body, camera)`; render OTHER players'
   bodies from the same store in Phase 1 (WO-102 sync).

## G4 manual section (draft — for the docs/manual owner to place)

SKIDZ MANUAL §SLEEP (local): You sleep where you drop. Log off
or collapse and your body stays on the block, visible, holding
whatever cash you carried — and the block has diggers. A doorway
is better than open street, a squat better than a doorway, a
shelter bed better still; a couch someone owes you and the trike
cab are the safest beds in the game. Diggers take 10–90% of cash
on hand, never the locker, never your name. Wake up dug and a
dream stain shows you who did it. Sleep clean and the night's
cash banks toward status. ELI25: bed quality is armour, the box
by your bed is forever, and the street charges rent in blood.

## Gates

G1 RFC-001 invariants: offline-first (C3) — the full night runs
with networking disabled; no press/network scope touched. G2:
zero polling — the night is one event-driven simulation. G3:
every number is a dial in SLEEP_DIALS. G4: code + tests here;
manual section drafted above.
