# WO-1 — REAL SCHEDULES, LEARNED PROPERLY — RECEIPT

*Lane: WO-1 (Wave A, WORLD EXPANSION work order, as corrected by
RFC-004). Verification boundary: TEST-VERIFIED — headless suites
against the shipped modules + the real GTFS feed. No play-host
swap (bundles ship at wave integration).*

## What was ordered

v12 dealt buses on published *headways*. WO-1 goes further:
actual **timetables** — the N19 first, then the rest of the
NightBus network and the day routes serving the block — from
TransLink's real published schedule data, driving dealt arrivals
for the simulated hour. RFC-004 correction: import **route
geometry + service calendars** from the real GTFS rather than a
manually maintained bus list; the current published timetable
cycle began **September 7, 2026**.

## The source (cited per RFC-004)

- **TransLink published static GTFS**:
  https://gtfs-static.translink.ca/gtfs/google_transit.zip
  (16,194,078 B, zip integrity verified on download).
- `feed_info.txt`: publisher TransLink, **feed_version
  26SEP_20261120, feed_start_date 20260907, feed_end_date
  20270103** — the September 7, 2026 cycle, as RFC-004 states.
- Per-route source is the feed itself: every route record in the
  data file comes from that route's `trips.txt` / `stop_times.txt`
  / `shapes.txt` rows in this feed — no per-route hand data
  exists to cite separately, which is the point of the correction.

## What landed

**Generator** — `tools/build_bus_timetables.mjs` (commit 77e2838).
Re-runnable against any extracted feed; not a hand list.

**Data** — `client/data/bus-timetables.json` (2.46 MB, commit
77e2838, wsign sha256 4a01d89c…):

- **31 routes**: all **ten NightBus routes** (N8, N9, N10, N15,
  N17, N19, N20, N22, N24, N35 — the feed's complete NightBus
  network, confirmed against `routes.txt`) plus every bus route
  (route_type 3) with at least one stop inside the mapped world
  (R5, 3, 4, 5, 6, 7, 8, 10, 14, 16, 17, 19, 20, 22, 23, 50, 84,
  209, 210, 211, 214) — "the day routes serving the block",
  decided mechanically by the feed's own stop locations.
- **Service calendars**: the feed's recurring services reduced
  to three regular day types — weekday (service 1, Mon–Fri
  pattern 1111100), saturday (service 2), sunday (service 3) —
  each with its full departure series and per-trip stop times.
  Date-specific exception services (calendar pattern 0000000,
  active only via `calendar_dates.txt` — e.g. N19 carries 11
  such trips) are **counted per route in the data
  (`exceptionTrips`) and not dealt**; the regular series is what
  the sim runs. Stated in `meta.exceptionServicesNote`.
- **Per trip**: origin departure + terminus arrival in
  service-day minutes (may exceed 1440 — the GTFS convention),
  plus scheduled times at the stops bracketing the mapped world
  (bbox + ~450 m, one stop either side) — the timing points.
- **Route geometry**: downsampled real shapes per route and
  direction (`dirs.*.shape`, lat/lon from `shapes.txt`).
- **Sim geometry**: R5/19/3 keep their street-lane paths, with
  GTFS-stop → path-stop matches by cross-street name (R5:
  stop 2738 EB / 185 WB "E Hastings St @ Main St" → path stop
  2). Every NightBus route whose real shape crosses the world
  gets a sim path built from that shape — map.js's own
  projection, clipped to the world rect, real stops inserted in
  order: **N8, N19, N20, N35 both directions; N15, N24 one
  direction**. **N22 is data-only**: its longest in-world shape
  run measures ~399 px against the 600 px wiring threshold (it
  clips the world's NW corner on its downtown tail) — measured,
  stated, not hidden. N9/N10/N17 never enter the world: data-only.

**Sim** — `client/js/transit.js` + new `client/js/bus-timetable.js`
(commit eeb627d):

- `installTimetables(state, data)` wires the data in;
  `loadTimetables(state)` fetches `data/bus-timetables.json`
  fire-and-forget on the first `updateTransit` (the refresh
  pattern already in that function). Failure leaves
  `state.timetableStatus = 'unavailable'` and the v12
  published-headway deck (`bus-schedule.js`) keeps dealing —
  named, never silent. No edits to main.js/map.js were needed:
  `updateTransit` already receives the real clock (`nowMs`), so
  the service calendar keys off the real Vancouver weekday
  computed in transit.js (America/Vancouver, the weather.js
  clock).
- **Timetable positioning**: each dealt vehicle is a real trip.
  Its position interpolates its own scheduled stop times along
  the path (timing points projected from the stops' real
  coordinates), dwelling at stops for the dwell dial — so dealt
  arrivals *are* the published arrivals, and between trips the
  street is empty, as it is on the real street. Service-day
  candidates are today's and yesterday's service (a 25:39 trip
  is on the street at 01:39), each with its own day type.
- Direction assignment is mechanical: a trip's sim direction
  comes from its shape's in-world travel (eastbound/southbound
  = 'a'), not from GTFS direction_id — the feed's own headsigns
  mix short-turns into both ids (route 19 dir 0 carries both
  "To Metrotown" and "To Granville").
- `BUS_ROUTES` gains N8/N15/N24 night-liveried entries so the
  new buses draw as night buses (N19/N20/N35 already had them).
- Credits wall re-pins transit.js (sha256 48931788…) with its
  role extended; the file also carries the WO-5 lane's in-flight
  PORT_DIALS door hunk, swept additively — content verified.

## Proof — spawn_traffic §D (16 new checks; suite 52/52)

Tolerance stated up front: **±2 service-minutes** for
dealt-vs-published arrivals (projection + dwell granularity).

- Feed identity: version 26SEP_20261120, cycle 20260907–20270103.
- All ten NightBus routes present; N19 weekday eastbound series
  is exactly the published one (8 trips, 25:39 → 28:25);
  R5 first/last (04:51 / 25:36) cross-match the v12 table.
- **N19 eastbound at Pender @ Carrall** (Friday service, clock
  Saturday 01:30–03:10): dealt arrivals **1546.0, 1573.0,
  1594.0, 1622.0** vs published **1546.03, 1573.03, 1594.03,
  1622.03** — within ~0.05 min, tolerance ±2.
- **R5 eastbound at Hastings @ Main** (weekday midday): dealt
  **727.6, 742.6, 756.6, 771.6** vs published **727.62, 742.62,
  756.62, 771.62**.
- **Zero-service hour**: N19 at Wednesday midday deals **zero**
  buses. At **03:15–03:45** the day routes deal zero (last trips
  gone — the v12 §B "zero buses at 03:30" claim is superseded
  for the night hours: the street now truthfully carries the
  NightBus) while the **N19 is on the street**.
- N35, N20, N8 each deal vehicles inside their published
  Friday-service windows.
- §A/§B/§C unchanged and green: the headway deck remains the
  fallback and its proofs still hold.

## Suites as run

- spawn_traffic_test: **52 checks, 0 failures**.
- transit_test OK · transit_fare_test 18/18 ·
  transit_integration_test OK (one transient failure on first
  run under concurrent lane edits; green on re-run) ·
  transit_live_test OK · boot_test OK.
- credits_test: transit + manifest checks green after re-pin.
  Remaining reds are **not WO-1's**: stain/sleep wall hashes
  (both files carry other lanes' uncommitted edits in this
  tree) and the dial-door aggregation + dial_sheet snapshot
  (the tree holds new registries — PORT_DIALS, STREETLIFE —
  from in-flight expansion lanes whose snapshot re-capture is
  wave-integration bookkeeping). WO-1 added no dials and
  touched none of those files.
- integration_closure_test: 21 checks, 0 failures.
  integration_acceptance pack: exit 0 (PASS tail).
- Full regression gate (replay_regression.mjs): as-run, its
  manifest guard is red for reasons that are not WO-1's — four
  test files from in-flight expansion lanes are on disk but
  not yet in the gate manifest (hud_layout_test.mjs,
  port_test.mjs, renderer_depth_test.mjs, ride_parking_test.mjs);
  the gate run itself was then cut by a service restart ~12 min
  in, before suite results printed. Every suite WO-1 touches
  was run individually to completion and is green (above); the
  manifest listing is wave-integration bookkeeping.

## Named boundaries

- The game deals the **regular** series (weekday/Saturday/
  Sunday). Holiday/exception-date service exists in the feed
  and is counted, not dealt.
- Route 19's sim path remains the Pender street lane; its
  Main St/Kingsway-leg timing points project onto that lane —
  arrival *times* at Pender stops are timetable-true, the bus
  does not visually turn down Main. Route geometry for the
  full turn is in the data (`dirs.*.shape`) for WO-2.
- Day routes beyond R5/19/3 are data-complete (timetables,
  calendars, geometry) but not dealt as sim traffic — they
  have no paths on the current map; wiring them is map work
  (WO-2's extension), not schedule work.
- Bundle/dist not rebuilt and play host not swapped, per the
  brief — that happens at wave integration; until then the
  live bundle still deals the v12 headway deck, and deals the
  timetable the first time it boots with the new dist.
