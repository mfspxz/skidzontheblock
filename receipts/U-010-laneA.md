# RECEIPT — U-010 LIVE VEHICLE LAYER (Lane A) = dev-plan WO-003

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE (client module;
main.js/map.js wiring specified below, not applied — file ownership).

## Built

- `client/js/transit.js` (new, vanilla JS, no imports, no timers):
  - `createTransitClient()` / `refreshTransit(state, fetchFn)` — fetches
    repeater `/v1/vehicles`, `/v1/trips`, `/v1/alerts`. Vehicles decide
    the mode; trips (delay merged onto vehicles by trip_id) and alerts
    are best-effort enrichment.
  - Response contract consumed is the repeater's real one (verified
    against ~/workspace/translink-repeater/worker-main.js + gtfsrt.js):
    `{feed, feed_ts, fetched_at, served_at, age_s, stale, count,
    vehicles:[{vehicle_id, route_id, trip_id, lat, lon, bearing,
    speed (m/s), stop_id, ts (epoch s)}]}`.
  - `interpolateVehicle()` — lerps between the last two fixes, then
    dead-reckons along bearing at reported speed past the last fix,
    capped by the `maxExtrapolateS` dial. Projection matches map.js
    equirectangular math (origin/pixelsPerMeter are config dials).
  - `classifyRoute()` — bus / skytrain / seabus from route_id; SkyTrain
    and SeaBus ride the same GTFS-RT feed, no separate client.
  - Bundled schedule simulation (`createSimulation`/`updateSimulation`):
    caller supplies routes as world-px paths with stops; vehicles spawn
    on headways, ping-pong the path, dwell at stops (`dwellS` dial).
    Every sim record carries `simulated: true`.
  - Boarding model (`createBoarding`/`beginWait`/`updateBoarding`/
    `ridePosition`): wait at stop → board a dwelling vehicle on a
    matching route → ride (position = vehicle position) → alight at the
    next dwelling stop (or `targetStopId`). Works identically over live
    and sim vehicles; events carry `simulated` so rides are never
    mislabelled.
  - Honesty: `statusLine()` returns `LIVE — TransLink GTFS-RT via
    repeater` (or a stale variant) vs `SIMULATED TRANSIT — repeater:
    <reason>`. Mode flips to live automatically on the first parseable
    vehicles snapshot; no restart, no flag.
  - G2/G3: no polling loop and no D1 anything — `updateTransit()` is
    driven by the game loop and refetches only when the snapshot is
    older than the `refreshMs` dial (default 20 s); all tuning lives in
    `TRANSIT_CONFIG`.

## Tests

- `node tools/transit_test.mjs` — 23/23 PASS, incl.: live mode engages
  on a repeater-shaped snapshot; SkyTrain + SeaBus classified on the
  same feed; trip delay merged; alerts loaded; dead reckoning moves a
  bus east at bearing 90 / 10 m/s; 503 key_not_configured → simulation
  mode + labelled output; full wait→board→ride→alight cycle over the
  sim deck ends back at idle.
- Live smoke vs production repeater (2026-11-23):
  `mode: simulation | reason: key_not_configured | label: SIMULATED
  TRANSIT — repeater: key_not_configured` — the honest fallback engages
  against the real 503 today, and the live path is armed.
- `node tools/boot_test.mjs` — BOOT OK, 180 frames, zero throws.

## Wiring notes (for whoever owns main.js / map.js — NOT applied)

1. In map.js, build the client once:
   `createTransitClient({ originLat: DTES_DATA.meta.originLat,
   originLon: DTES_DATA.meta.originLon, pixelsPerMeter:
   DTES_DATA.meta.pixelsPerMeter, simRoutes: [...] })` where simRoutes
   are the existing street lanes as px paths with `stop` names at the
   five `busStops` (Cambie/Carrall/Main/Heatley/Clark on Hastings) —
   that replaces `createBusSimulation` as the vehicle source while
   keeping the same draw shapes (records expose x/y/bearing/label).
2. Per frame: `const { vehicles, label } = updateTransit(client, dt)`
   then `updateBoarding(client.boarding, vehicles, Map.busStops,
   client.cfg)`; while `boarding.phase === 'riding'`, pin the player
   to `ridePosition(...)`. Replace `rideBus()`'s instant hop with
   `beginWait(client.boarding, nearestStop)` on the interact key.
3. HUD: render `label` (statusLine) wherever the transit state shows —
   this is the §2.5 honesty label; do not hard-code 'LIVE'.
4. SkyTrain: feed `vehicles.filter(v => v.kind !== 'bus')` positions
   to the station layer; keep `trySkyTrain` as the offline toy
   (brainstorm #33: toy offline, real online).
5. Call `refreshTransit(client)` on zone enter for an immediate
   snapshot (brainstorm U-008: fetch on zone enter + player events).

## G4 manual section (draft, for the SupDox transit manual)

"Transit runs on the real TransLink feed through the estate repeater.
When the repeater has no key or is down, the game runs its bundled
schedule simulation and the HUD says SIMULATED TRANSIT with the reason.
Vehicles are interpolated from feed timestamps; boarding is wait,
board, ride, alight — for buses, SkyTrain and SeaBus alike."

## Blockers

None for this unit. The live feed itself stays dark until the
principal sets TRANSLINK_API_KEY on the Worker (known, standing);
WO-003 acceptance is met via the labelled-simulation branch + armed
live path, exactly as the dev plan sequences it.
