# RECEIPT — TRANSLINK POLLER (Lane A, Wave 18, Unit 1)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
The repeater's named fallback (repeater README, "Known
unknown", standing since 2026-11-22) is built. The only
remaining transit unknown is now the key itself.

## Built

- `tools/rust/src/bin/translink-poller.rs` (new bin in the
  skidz-tools crate; std-only, HTTP via curl subprocess — the
  fetch-osm pattern). Polls the three GTFS-RT feeds, decodes
  protobuf with gtfsrt.js's exact field maps (hand-ported;
  field numbers are NOT declaration order), and emits the
  repeater's KV snapshots in refresh()'s exact shape and key
  order: {"feed","feed_ts","fetched_at","count",<feed>:[…]}
  under KV key `snap:<feed>`.
- JS fidelity is reproduced, not approximated:
  - truthiness quirks (`|| null` drops empty strings on
    vehicle_id/label/route_id/trip_id; entity_id/stop_id read
    direct; `?? null` keeps direction_id 0);
  - varints read unsigned and surfaced as JS Numbers — a
    sign-extended negative int32 delay prints as the huge
    double (18446744073709552000 for −90), exactly as the
    Worker prints it;
  - JSON.stringify byte formatting: shortest-round-trip
    digits with JS exponent rules and JS string escaping.
- Modes: `dry-run` (default; writes snap-<feed>.json files,
  no network writes) and `kv` (PUT to the repeater's
  namespace via the Cloudflare API, success confirmed from
  the API response). Plus a replay mode (POLLER_INPUT_DIR
  reads <feed>.pb files instead of fetching) used by the
  parity proof below.
- Config is environment only (full table in the bin's
  header): POLLER_FEED_BASE / POLLER_PATH_* (defaults are
  TransLink V3 + its paths), TRANSLINK_API_KEY (the
  Worker's secret name; appended as lowercase ?apikey=;
  NEVER logged — log lines carry feed names and counts,
  and error text is scrubbed of the key), POLLER_INTERVAL_S
  (default 5 = the Worker's REFRESH_MS), POLLER_ONCE,
  CF_ACCOUNT_ID / CF_API_TOKEN / CF_KV_NAMESPACE_ID
  (default: the repeater namespace
  afd887dd573b405d8f2897c673568cc6).

## The float tie (found by the parity cmp, fixed exactly)

The first byte-parity run differed at one longitude:
Rust printed -71.0572814941406**3**, JS -71.0572814941406**2**.
The exact value is -71.057281494140625 — a perfect tie at the
shortest length. JS rounds ties to the even last digit;
Rust's formatter rounds ties up. On the captured feed that
misprints 32 of 1,281 float values in the last digit.
Fix: digit choice is now made from the value's EXACT
decimal expansion (every f64 is a dyadic rational; a small
bignum computes the finite expansion) — closest wins, exact
ties go to the even digit, per ECMAScript Number::toString.
The shortest length still comes from Rust's {:e} (shortest
round-trip length is a property of the value). The tie
cases are pinned in the unit tests.

## Proofs

- `cargo test --bin translink-poller` — 7/7 PASS: JS number
  formatting (incl. the tie cases and the negative-delay
  quirk), JS string escaping, wire-format errors, the
  empty-string truthiness split, and three snapshot goldens
  produced by gtfsrt.js itself on synthetic payloads.
- Byte parity on a full live capture: MBTA VehiclePositions
  (64,701 B), TripUpdates (754,581 B), Alerts (233,670 B)
  fetched once, decoded by both implementations with
  fetched_at pinned (POLLER_FIXED_FETCHED_AT_MS): all three
  snapshots BYTE-IDENTICAL to gtfsrt.js + refresh()-shaped
  JSON.stringify (cmp clean) — vehicles 127,010 B / 555,
  trips 156,458 B / 1,160, alerts 98,759 B / 113.
- Live end-to-end (the poller fetching over HTTP itself,
  MBTA base + .pb paths, once, dry-run): vehicles 552
  (552/552 with position), trips 1,159, alerts 111;
  snapshots parse, counts agree with their arrays.
- `cargo check --bins` — the whole crate still builds;
  `node tools/boot_test.mjs` — BOOT OK (wave-end gate).

## Runbook — M75q (one command)

    TRANSLINK_API_KEY=<key> CF_ACCOUNT_ID=<account> \
    CF_API_TOKEN=<kv-write token> POLLER_MODE=kv \
    translink-poller

Defaults carry everything else (TransLink V3 base + paths,
5 s interval, the repeater's KV namespace). The API token
is minted by the operator in the Cloudflare dashboard
(Workers KV Storage: Edit) and lives only in the host's
environment — never in this repo. Dry-run smoke on any
host, keyless, against MBTA:

    POLLER_FEED_BASE=https://cdn.mbta.com/realtime/ \
    POLLER_PATH_VEHICLES=VehiclePositions.pb \
    POLLER_PATH_TRIPS=TripUpdates.pb \
    POLLER_PATH_ALERTS=Alerts.pb \
    POLLER_ONCE=1 translink-poller

## Operational notes (honest boundaries)

- The TransLink feed itself was NOT touched by this unit
  and no key was set anywhere. Enabling the fallback still
  requires the principal's standing step: TRANSLINK_API_KEY
  on the Worker. That step is doubly required in the
  fallback world — serveFeed() refuses 503
  key_not_configured before it ever reads a snapshot, so
  the Worker secret must exist for poller-fed snapshots to
  be served at all. With it set and Cloudflare egress
  refused, the Worker's own refresh fails and it serves
  the poller's snapshot with stale:true — the designed
  degradation.
- What the poller removes: the egress-IP unknown. If the
  gateway accepts the M75q's residential IP, transit goes
  live the day the key lands, Worker or no Worker polls.
- KV mode is implemented and config-complete but was not
  live-fired (no token on this VM; minting one is the
  operator's step). Its wire shape is the documented
  Cloudflare KV REST PUT, and its success check reads the
  API's own response.

## G4 manual section (draft)

"Transit has two feeders and one voice. The repeater
Worker polls TransLink itself when the gateway lets it;
if the gateway refuses Cloudflare's addresses, a small
Rust poller on a residential connection polls instead
and writes the same snapshots to the same store — byte
for byte the same, proven against the Worker's own
decoder on a live feed. The game cannot tell which
feeder wrote its buses, and neither can anyone reading
the snapshots."

## Unit 2 note

Per the wave brief, Unit 2 (final dial flip) runs because
receipts/DOOR3-laneC.md was committed (e1af06b) when this
wave began — see receipts/DIALS4-laneA.md.
