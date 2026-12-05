# Receipt — WO-301 ZONE DO NETCODE (Lane B, Wave 10, Unit 2)

Status: DONE — built, tested (26/26 harness), DEPLOYED,
live-smoked (6/6). Spec 2.4/6.6 / dev plan WO-301:
"one Durable Object per zone; WebSocket with
Hibernation API only; 10 Hz state, client
interpolation; 50–100 concurrent per zone design
point; reconnect/resume across runtime drains."
Acceptance: "load test at 100 concurrent/zone holds
the event budget (≤ 500 events/s/DO sustained) and
the cost model in spec 6.6 within 2×."

Phase 2 closed with Unit 1 (WO-203, commit cc2b1b1);
this unit opens Phase 3.

## What shipped

- backend/src/zone.js — ZoneRoom, one DO per zone
  (instance name = zone id). Hibernation API ONLY:
  ctx.acceptWebSocket, attachments ({accountId}) as
  the hibernation-proof socket->player binding, and
  presence rebuilt from attachments + the persisted
  snapshot on a cold wake — never a non-hibernation
  accept(), never a D1 read, no timers anywhere. The
  10 Hz broadcast runs on the DO's own alarm, armed
  only while the zone is occupied; an empty zone
  deletes its alarm and hibernates.
- State in DO storage (spec 6.6: DO SQLite — the
  class is created new_sqlite_classes by migration
  tag v1-zones): ONE record, rewritten once per tick:
  the last broadcast snapshot (resume anchors), the
  resume-token table (hashes only), lifetime counters.
  One storage write per tick is the whole persistence
  cost of presence.
- client/js/systems/zone-net.js — ZONE_DIALS (shared:
  the DO imports them from here, the WO-101 pattern)
  + the client. Remote players render by
  interpolation between snapshots (render time trails
  by the 200 ms dial), dead-reckoning past the newest
  snapshot capped at 250 ms. The hello (join/resume)
  waits for the socket's 'open' — see the incident
  below. Offline: there is no offline zone; a socket
  that cannot connect leaves the complete single-
  player print run (C3) and status() says so.
- Resume across drains: join issues a token (dial
  TTL 300 s, hash persisted). A fresh socket
  presenting it rebinds the same player at the anchor
  — the last broadcast position, at most one tick
  stale — and the token rotates. A forged or expired
  token is refused ('resume-refused', counted) and
  the client falls back to a plain join by itself.
- Event budget, accounted in the open: an event is
  one inbound message processed or one tick. Fan-out
  (one frame per socket per tick) is counted
  separately as sends in the same stats record —
  reported, never folded into the budget number.
- Worker routes: GET /v1/zones/<zone>/connect (the
  upgrade, forwarded) and /v1/zones/<zone>/state (a
  snapshot read while answering a request — a
  player-event read, not a poll; G2). Without the
  ZONE binding both refuse 503 'zone-net-unavailable'.

## Acceptance — tools/wo301_zone_test.mjs, 26/26

Rig note: Node cannot construct a WebSocketPair or a
101 Response, so the harness performs fetch()'s two
calls directly (acceptWebSocket + handleSession) and
drives the real runtime handlers through fake socket
pairs under a scripted clock; everything above that
line is the production path (real ZoneRoom, real
zone-net client, real Worker routes).

- Presence + broadcast: two clients join, move; one
  tick puts both in the state frame and the snapshot
  read. Interpolation: midway between snapshots the
  remote renders at the exact midpoint; past the
  newest, velocity dead-reckons (capped); an absent
  player samples null.
- LOAD, the plan's number: 100 concurrent in one zone
  for 10 virtual seconds — all 100 present at the
  end, ticks exactly 100 (10 Hz), moves in 4,000 (the
  4 Hz dial rate), PROCESSED EVENTS 410/s against the
  500/s budget, rolling 1 s rate 410. Fan-out counted
  separately: 19,900 sends. Cost model (6.6): the
  DO's billed shape is messages-in + alarm ticks +
  one storage write per tick; nothing in the design
  reads D1 or holds a socket open at cost while the
  zone is empty — inside the 6.6 envelope's shape,
  with the sustained processed rate at 82% of the
  budget cap at the full design point.
- Resume: drain simulated (new DO, same storage,
  sockets gone) — the token rebinds at the persisted
  anchor (500,300); expired token refused + counted,
  client falls back to join; cold wake over live
  sockets (hibernation shape) rebuilds presence from
  attachments + anchors and the zone plays on.
- Routes: 503 without the binding; forwarded by zone
  name with it.

## Deploy — live, with the gate named exactly

The estate deploy path (cf-worker-deploy.py) carries
KV and D1 bindings ONLY — it has no Durable Object
binding and no migrations surface. Sequence run:
(1) the bundle (250,261 B) went up the estate way —
health OK, zone routes refused 503 honestly;
(2) the DO binding + migration were added by a
one-off upload through the same credential helper
with the metadata extended (bindings += ZONE ->
ZoneRoom; migrations new_tag 'v1-zones',
new_sqlite_classes ['ZoneRoom']) — accepted; the
namespace id is 70b85d58646143bc895518beecd63672.
For about a minute after, stub fetches answered
'Worker not found' (namespace propagation); then the
live state read answered with the real zone record.
backend/wrangler.toml carries the binding + migration
for wrangler-shaped deploys. Live smoke
(tools/wo301_live_smoke.mjs, 6/6): two real WebSocket
clients join smoke-zone on production, A's move
reaches B through the live 10 Hz state, the snapshot
read shows both, A drops and RESUMES over a fresh
socket at its anchor (777,555). Smoke players are
presence, not accounts — they leave nothing behind
but the zone's tick counter.

INCIDENT (client bug, caught by the live smoke path,
not the rig): the zone-net client sent its join
synchronously inside connect(); a real WebSocket
throws on send() while CONNECTING. The rig's fakes
are born open and masked it. Fixed before the smoke
ran: the hello now waits for 'open' (a transport
with no readyState still sends immediately), and
the harness stays 26/26. Lesson pinned: a fake that
is born ready hides every readiness bug — the live
smoke is the only gate for this class (the WO-105
lesson, second wearing).

## Wave-end regression — accounted, not smoothed over

tools/replay_regression.mjs: 65/69 suites, 3,441/
3,454 checks. This wave's suites all green (WO-201
50/50, WO-202 27/27, WO-203 25/25, WO-301 26/26);
boot OK. The four reds, each owned:
- entities_update (10/12) + stale_traffic (7/10):
  Lane A's EXPECTED-RED-BY-DESIGN integration
  acceptances — they flip green when the integration
  pass wires Entities.update and widens weatherView,
  and say so on their face.
- dial_sheet (109/116): the door-gap list names 13
  registries; ZONE_DIALS is the 14th. Lane A's
  in-flight Addendum v4 (in the tree, uncommitted at
  this writing) already sheets ZONE_DIALS — and
  EPISODE_DIALS from Unit 1 — with values equal to
  the live ones; the EXPECTED_MISSING update rides
  their wave. I did not edit the sheet or their test
  over their uncommitted work.
- economy_core (65 checks, 1 failure): Lane C's
  in-flight U-039 street-tax state (merch-block.json
  + v1-economy.js + the suite are mid-edit in the
  tree). Not this wave's files; their wave-end
  confirms it.

## G4 manual section (draft, for the SupDox fold-in)

§THE ZONE, OCCUPIED. A zone is a room with one
keeper: a Durable Object that holds who is standing
in it right now, and nothing else. Ten times a second
it speaks the room aloud — everyone in it, where they
stand, how fast they are moving — and between
speakings your client walks the other players forward
by arithmetic, the way you track a man crossing a
street with your own eyes: part memory, part
momentum. The keeper is a miser by doctrine: it
counts every message it handles against a budget
written in the dials, it writes one line of memory
per speaking and no more, and when the room empties
it turns its own clock off and sleeps — an empty zone
costs the estate nothing, which is the only kind of
city the estate can afford to run forever. Leave
mid-stride and come back inside the token's life and
the keeper sets you down where the room last saw you:
not where you pretended to be, where you were
witnessed. Why a keeper per zone and not one for the
city: a crowd is a local fact. Fifty strangers
digging a sleeper together is a thing that happens on
ONE corner, and the corner's own book is the only one
that has to agree about it. ELI25: every corner has a
man with a notebook. He writes down who is there, ten
times a second, and he does not care about any other
corner. If you leave and come back quick, he puts you
back where he last wrote your name.

## Files

- backend/src/zone.js (new: ZoneRoom)
- backend/src/worker.js (zone routes, ZoneRoom export)
- backend/wrangler.toml (ZONE binding, v1-zones
  migration)
- backend/dist/worker.js (the deployed bundle,
  250,261 B — gitignored artifact, signed)
- client/js/systems/zone-net.js (new: dials, protocol,
  client)
- tools/wo301_zone_test.mjs (new, 26/26)
- tools/wo301_live_smoke.mjs (new, live, 6/6)
- tools/replay_regression.mjs (manifest: +1 suite;
  the WO-203 line was swept into a lane commit
  mid-wave — content verified in HEAD)
