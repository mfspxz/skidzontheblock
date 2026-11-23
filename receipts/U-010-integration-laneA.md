# RECEIPT — U-010 INTEGRATION (Lane A, wave 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE
Scope authorized for this unit: client/js/map.js + the transit label
line in client/js/main.js (no other lane touches those files this wave).

## Built

- `client/js/map.js` — transit.js is now the vehicle source:
  - The transit client is built in map.js with simRoutes from the
    existing street lanes: Hastings 'R5' rides the stop side
    (busStops y) with stop points at the five busStops (Cambie /
    Carrall / Main / Heatley / Clark), Pender '19' and Main '3' keep
    their lanes. Projection dials come from DTES_DATA.meta, matching
    transit.js's config contract.
  - The retired minigames-extra bus sim no longer spawns or moves
    anything. Its draw shapes are unchanged: a rect view
    (`busView.buses`, exposed as Map.buses / Map.busState) is rebuilt
    in place every frame from transit records (x/y/bearing/label →
    rect via bearing + the BUS_ROUTES entry for length/colour/
    articulated/trolley), and Map.draw still calls drawBusSimulation
    with it. Map.buses therefore stays a live array of labelled rects.
  - Per frame, Map.update runs stepTransit: updateTransit →
    updateBoarding over the five busStops → while
    boarding.phase === 'riding', the player is pinned to
    ridePosition(). Map.updateBuses delegates to the same step and
    forwards hit events to its onHit callback, as before.
  - rideBus()'s instant hop is replaced: within 72 px of a stop it
    calls beginWait at the nearest stop and returns
    { type: 'wait', from, route, simulated } — the player is not
    moved. Same radius and cooldown semantics as the old hop.
  - Frogger hazard preserved from the retired sim (BUS_TUNING:
    24 damage, 1.25 s cooldown, player-half extents), with two
    deliberate exceptions, both required by boarding: dwelling buses
    never hit (you board them), and a waiting/riding player is in
    the transit system, not in traffic. Street-crossing while idle
    still gets hit exactly as before.
  - SkyTrain untouched: the station layer and trySkyTrain remain
    the offline toy (brainstorm #33), as the wave-1 receipt specified.
  - New Map surface: Map.transit (the client), Map.transitLabel(),
    Map.transitVehicles(). resetBuses now cancels any ride and
    clears the view.
- `client/js/main.js` — the transit label line: update() sets
  `game.transitLabel = Map.transitLabel()` every fixed step; draw()
  renders it verbatim under the HUD. The string is statusLine()'s,
  never rephrased or hardcoded in main.js.

## Acceptance — proven headless

`node tools/transit_integration_test.mjs` → 15/15 PASS:
main.js's real rAF loop sets game.transitLabel; the label equals
statusLine(Map.transit) verbatim and starts with 'SIMULATED TRANSIT'
(fetch stub 404s → reason http_404; no hardcoded LIVE anywhere in
the path). Full cycle through the wired path: rideBus at Cambie
returns a wait with the player unmoved → boarded a dwelling vehicle
at 6.5 game-s → rider pinned to ridePosition on 79/79 riding frames
→ alighted at 26.25 game-s at hastings-1 (Carrall), a different stop
→ health unchanged while waiting/riding.

`node tools/boot_test.mjs` → BOOT OK, 180 frames, zero throws.
`node tools/transit_test.mjs` → TRANSIT OK (wave-1 module tests
unregressed).

## Remaining wiring / notes

- Nothing else in the client called rideBus/updateBuses before this
  unit (grep-verified) and nothing new is required: the interact
  path that eventually calls Map.rideBus near a stop gets real
  wait/board/ride behaviour for free.
- Live mode: when the repeater key lands, the same stepTransit path
  serves live vehicles through the identical rect view and boarding
  model; non-bus live vehicles (SkyTrain/SeaBus) are filtered out of
  the bus rect view and remain for the station layer to consume
  (wave-1 receipt note 4) — not wired in this unit.
- G4 manual section: the wave-1 U-010 receipt's draft stands; add:
  "Buses no longer teleport you. Stand at a stop, wait, board, ride,
  get off at the next stop — and a moving bus in the street will
  still ruin your day if you cross in front of it."

## Gates

G1: no invariant touched (offline-first C3: the whole cycle runs on
the bundled sim with networking stubbed dead). G2: no polling —
updateTransit refetches only past its refreshMs dial, driven by the
game loop. G3: headways/speeds are route config in the client build;
board radius/dwell remain transit.js dials. G4: code + tests here;
manual delta above.
