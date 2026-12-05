# TRANSIT LIVE-FLIP PROOF — Lane A receipt

tools/transit_live_test.mjs — 28 checks, ALL PASS, stable across
repeated runs. The test drives the WIRED client (main.js booted
for real; map.js's transit client, unmodified) against a local
fixture server over real HTTP. The client's fetch is routed:
repeater-host URLs go to 127.0.0.1, everything else 404s.

## The fixture speaks the real contract

Response bodies are byte-shape-identical to the deployed Worker
(~/workspace/translink-repeater/worker.js serveFeed):
{ feed, feed_ts, fetched_at, served_at, age_s, stale, count,
vehicles|trips|alerts }, with records in exactly the field shape
the Worker's GTFS-RT decoders emit (decodeVehicles / decodeTrips
/ decodeAlerts — entity_id, vehicle_id, route_id, trip_id,
direction_id, lat, lon, bearing, speed, stop_id, ts; trips carry
delay; alerts carry routes/periods/header/description).

## What is proven

1. **No-key phase = today's production truth.** The fixture first
   answers 503 { error: 'key_not_configured' } — what the real
   repeater answers right now. The wired client sits in
   simulation and the HUD label reads, verbatim,
   "SIMULATED TRANSIT — repeater: key_not_configured".
2. **The flip.** The fixture starts serving snapshots (the moment
   the key lands, in production terms) and the same client flips
   to live through its own refresh path — no caller action, no
   code change. statusLine() and the main.js HUD label both read,
   verbatim: "LIVE — TransLink GTFS-RT via repeater". Envelope
   fields land (feed_ts, fetched_at); live records carry
   simulated: false; the rect view draws the live bus as
   not-simulated; trips enrichment applies (delay 180 on the
   fixture bus); the alerts feed loads.
3. **Interpolation from the fixture's real fixes.** A second
   snapshot chains prev; interpolateVehicle at the window midpoint
   returns the exact midpoint of the two projected fixes; at real
   now, updateTransit dead-reckons the moving bus past its last
   fix along its bearing at its reported speed.
4. **A full boarding cycle on live-mode vehicles.** Wait at
   Hastings/Cambie (rideBus returns a wait, labelled live) →
   board the dwelling live bus 8101 (event labelled
   simulated: false) → rider pinned to the vehicle every riding
   frame (10/10) → tracked through an enroute walk of snapshots
   at real fix density → alight at Hastings/Main, a different
   stop, event labelled live. No bus hit while waiting or riding.

## FINDING — live-mode defect, map.js owner's fix

On the alight frame, the bus that just dropped the rider HITS
them: measured damage 24, health 100 → 76, hit event from bus
8101 on the same step that produced the alight. Mechanism, in
code: stepTransit runs updateBoarding before its hazard step, so
the phase is already 'idle' when the hazard evaluates; and the
rect view's dwelling flag (map.js toBusRect,
`dwelling: v.dwelling === true`) is only ever set on SIM
records. A live vehicle expresses dwelling as
speed < dwellSpeedMaxMps — the boarding model's own test — which
the hazard never consults. Sim mode is immune (its rects carry
dwelling: true), which is why the wave-2 integration test never
saw it. Suggested fix (map.js, not this lane's file): derive the
rect dwelling flag for live records from speed/dwellSpeedMaxMps
the same way updateBoarding does. The test prints this as a
FINDING line, not a check — the boarding cycle itself completes.

## The boundary, stated exactly

This proves everything about the live flip EXCEPT the network
hop itself: this VM → Cloudflare → TransLink, and whether
TransLink's gateway accepts the Worker's egress. That hop goes
live the moment the principal sets the TRANSLINK_API_KEY secret
on the translink-repeater Worker. Nothing else is outstanding:
when the key lands, the shipped client flips on its own first
refresh, exactly as it does here against the fixture.

## Files

- tools/transit_live_test.mjs (new)
- receipts/TRANSIT-LIVE-laneA.md (this file)
