# Receipt — WO-302 BLOCK PARTY MODE (Lane B, Wave 11, Unit 1)

Status: DONE — built, tested (42/42 harness),
DEPLOYED, live-smoked (9/9). Dev plan WO-302:
"scheduled event nights — full co-presence in the
event zones; most-cash-by-7am scoring on governor
receipts." Acceptance: "a 4-player party completes a
night; the winner is provable from receipts alone."
Commit d4d6ab0.

## What shipped

- client/js/systems/party.js — the shared module
  (WO-101 pattern: one semantics, both sides).
  PARTY_DIALS { tz America/Vancouver, startHour 21,
  endHour 7, entryEarlyMin 0, maxEntrants 100,
  listLimit 20 } — endHour IS dawn's settleHour; the
  harness asserts the mirror (STORE_DIALS precedent).
  Window math is Intl-derived (no tz library, offset
  iterated to a fixed point, so the code agrees with
  itself in any tz database). foldPartyWindow = the
  governor's own cash fold (cash-handled − spend)
  restricted to (entrySeq, endSeq]. verifyPartyResult
  = the third-party proof: per entrant, auditChain +
  both anchor seals at their seqs + re-fold + argmax
  winner/tie comparison. Plus a store-shaped party
  client (signed envelopes on '<account>:party',
  resync via GET /v1/party/stream — never /v1/totals,
  the WO-201 lesson; queues nothing).
- backend/src/party.js — create / enter / close /
  reads. Create freezes the dial window into the row;
  party_id = pty_<seal(host|zone|night)>, so a host
  re-creating their own party gets it back
  (already:true), while ANY second party over an
  overlapping window in the same zone conflicts 409
  'party-already-scheduled'. A night already over
  refuses 'party-window-past'. Enter anchors the
  entrant at the SERVER's canonical life-chain head
  (seq + seal): receipts before the anchor never
  count, and re-entry returns the ORIGINAL anchor —
  a baseline cannot be re-based after a bad start.
  Entry outside the window refuses ('party-not-open'
  / 'party-ended'); a governor-less account anchors
  at GENESIS (seq 0).
- THE CLOSE is close-on-read: the first GET at/after
  endsAt fixes every entrant's end anchor from the
  canonical chains in one pass, folds, and writes
  closed_at + result exactly once (partyClose is
  guarded by closed_at IS NULL). After that the
  result is history — the harness earns the winner
  5000 more post-close and the recorded standings do
  not move. While open, reads return PROVISIONAL
  standings, labelled, with verification: null. The
  named boundary: receipts settled after 07:00 but
  before the close call land inside the end anchor —
  the window is anchor-bounded, not wall-clock-
  bounded, which is precisely what makes it provable
  from the receipts alone.
- backend/src/zone.js — the badge. The DO record
  carries a schedule LIST (record.parties, soonest
  first, capped at 8, ended nights pruned on write):
  a zone holding tonight's AND tomorrow's party was
  the harness's first catch — a single slot silently
  overwrote tonight's schedule when tomorrow's party
  was created (fixed before deploy; the list is the
  design now). fetch() answers POST /__party (the
  Worker's own stub call only — the public routes
  match GET connect|state, so the path is unreachable
  from outside). welcome/state frames and the state
  read carry party (the ACTIVE schedule or null),
  scheduledParty (next upcoming), and mode: 'party'
  inside the window, 'phantom' outside — computed per
  frame from the DO's own clock, never polled (G2).
- client/js/systems/zone-net.js — the client tracks
  party/mode from welcome/state frames and exposes
  them on status(). Rendering (solid bodies,
  collision, digging a sleeper together) is the game
  loop's call in party mode; sampleRemote is
  unchanged — this unit ships the signal, and the
  receipt names the hookup as the integration pass's
  (main.js is not Lane B's file).
- backend/src/worker.js — POST /v1/party/create,
  POST /v1/party/enter (partyStreamGate mirroring the
  store gate: shape → identity → kind → version
  vector vs identity.partyCount), GET /v1/party?id= |
  ?zone=, GET /v1/party/stream?account=. Create
  notifies the zone DO best-effort and reports
  zoneNotified honestly. totals() gains partyCount.
- Schema (backend/schema.sql only): parties +
  party_entrants tables, parties_by_zone index,
  identities.party_count (migration comment in the
  WO-201 style). All SQL lives in core.js's SQL map;
  FakeD1 extended to match (it throws on unknown SQL,
  so the harness is a real gate for statement drift).

## Verification

- tools/wo302_party_test.mjs — 42/42. A 4-player
  night end-to-end on FakeD1 + the real Worker + the
  wo301 DO rig, virtual clock: window/dial mirror;
  pre-entry 500 excluded by the anchor; in-window
  300−50=250, 900, 900, 100−100=0; provisional
  standings labelled; close-on-read fixes anchors
  (A 1→3, B 0→1, C 0→1, D 0→2); winners B+C tied;
  post-close earnings move nothing; verifyPartyResult
  re-proves from /v1/chains alone; tamper battery —
  inflated score 'score-mismatch', tampered receipt
  'chain-audit-failed', truncated chain
  'end-anchor-out-of-range', crowned loser
  'winner-mismatch'; forgery battery —
  identity-unregistered / version-vector-gap /
  invalid-noter-envelope; DO badge phantom→party→
  phantom across the window on real frames.
- Deploy: live D1 DDL FIRST (parties, party_entrants,
  index, ALTER identities ADD party_count — verified
  in sqlite_master + pragma_table_info), then the
  bundle (273,361 B; greps for the new codes) via a
  one-off upload in the WO-301 pattern — the estate
  deploy tool carries KV/D1 only and would strip the
  DO binding; the one-off mirrored the live settings
  (fetched first: D1 39e813dd…, ZONE namespace
  70b85d58…) and set bindings D1 + DO + the three
  plain_text vars (RATE_LIMIT_MAX 120,
  RATE_LIMIT_WINDOW_S 60, STORE_PAYMENT_PROVIDER
  none — the code defaults, unchanged behaviour).
  NO migrations key (v1-zones already applied).
- tools/wo302_live_smoke.mjs — 9/9 against
  production: fresh host registered; a party created
  for tonight (2026-11-23) on a fresh smoke zone;
  the server's window spans exactly 10h; zoneNotified
  true; the public zone state read names the party;
  the party reads back 'scheduled'; entry outside
  the window refuses 'party-not-open' (the smoke ran
  in the Vancouver morning — it asserts whichever
  branch the real clock makes true, never forces
  one). Smoke host acct-ea0ac76664a19530 and its
  party remain in production as artifacts.
- Regression: boot green; wo301 26/26 (the DO changes
  did not move the netcode contract); wave-end
  replay_regression 68/71 suites in-run — reds:
  entities_update + stale_traffic (RED BY DESIGN,
  the coordinator's integration pass) and
  transit_live (the known load flake; green on
  individual re-run at load ~4.9). The manifest guard
  names wo302_party_test.mjs + wo303_gift_test.mjs
  (and Lane C's locker_dug) as unlisted — the
  designed posture per the manifest's own Wave-17
  comment: listing happens at Lane D's refresh, after
  the suites commit (they now have).

## G4 manual section (draft, for the SupDox fold-in)

### Block Party nights (WO-302)

A block party is a scheduled night in one zone. A
host creates it ahead of time for a night (the
Vancouver date of the evening); doors open at 21:00
and scoring closes at 07:00 — dawn. While the night
runs, the zone is in party mode: everyone present is
fully present, bodies not phantoms.

Entering is your baseline. The moment you enter, the
server records where your receipt chain stands; only
cash handled after that point counts, and cash you
spend counts against you. Money you made before you
entered is last night's business. You cannot re-enter
to reset a bad start — your first anchor stands.

When the night ends, the first person to look fixes
the result: every entrant's chain head is recorded,
each window is folded (cash in minus cash out), and
the highest fold wins — ties share the win. The
result never changes afterwards. And it is not a
claim you have to trust: anyone can read the party's
record and the players' public receipt chains and
re-run the fold. The winner is provable from the
receipts alone.

## Open items / boundaries

- Full co-presence RENDERING (solid remote bodies,
  collision) is the game loop's consumption of
  status().mode — integration pass (main.js), named
  here, not built by this lane.
- entryEarlyMin ships 0 (doors at 21:00 sharp): an
  early door would widen an entrant's own window
  backwards via their anchor, so early entry is an
  operator's deliberate dial turn, never a default.
- Phase 3's remaining surface is WO-303 (gift),
  shipped in the same wave (receipt WO-303-laneB).
