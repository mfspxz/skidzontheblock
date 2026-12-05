# Receipt — WO-103 HAUNTING SERVICE (Lane B, Wave 5, Unit 2)

Status: DONE — built, tested, DEPLOYED, smoke-tested live.
The haunting layer goes multiplayer: one player's death
is now served into every other player's world from the
registry, with the 4.1 persistence rule enforced
server-side.

## What shipped

Backend, on the same Worker + D1 as the governor:

- POST /v1/stains — one Noter envelope, kind
  'stain-submit', on the author's '<accountId>:stains'
  stream (its own version-vector counter on the identity
  row). Content: { stain, replayLog }. The server checks
  identity + signature + version vector (the WO-102
  pipeline), then the replay: verifyLog must pass
  (422 replay-seal-mismatch) and the stain's replayRef
  must be that log's ref (422 replay-ref-mismatch) —
  a stain cannot name a death it does not carry.
  Re-submitting the same death is idempotent (200,
  already:true); a different record under a taken id is
  409 stain-id-conflict.
- POST /v1/stains/touch — Noter envelope, kind
  'stain-touch': plays a stain and increments its
  server-side view count (the count every world agrees
  on). Unknown stain: 404.
- GET /v1/stains?zone=<zone> — the zone's stain index,
  newest first (the zone-entry player event, G2).
- GET /v1/stains/replay?ref=<ref> — the sealed replay
  log, re-verified against its seal before serving
  (500 stored-replay-broken if the store ever lies).
- The prune rule is stain.js's own, mirrored exactly:
  per-zone cap, oldest UNVIEWED fade first, viewed
  persist. The cap is env config (HAUNT_ZONE_CAP),
  defaulting to STAIN_DIALS.zoneStainCap (50) — the
  suite asserts the two agree.

Client, client/js/systems/haunting.js (stain.js NOT
edited — it consumes its record shapes):

- submitDeath(stain, replayLog) queues into a persisted
  outbox and flushes in order; offline it waits, labelled.
- fetchZone(zone, { localStains, curatedStains }) merges
  three origins into one pool, every entry flagged:
  'local' (this device's stain store), 'server' (the
  registry), 'curated' (the offline bundle's haunting
  edition, 6.7). Same id in two origins = one stain,
  local flag wins. samplerStore(zone, sources) hands the
  pool to stain.js's sampleGhosts() unchanged.
- touch(stain) reports views for server stains only;
  fetchReplay(ref) pulls a server stain's log for
  playback. Every failure path degrades to the
  local-only pool and LABELS it ({ ok:false,
  code:'offline', source:'local-only' }) — RFC-001 C3:
  the game never requires the network.

Honest scope notes: replay blobs ride in D1 (a replays
table) because this Worker has no R2 binding yet —
spec 6.6 assigns blobs to R2; the move is a storage
swap behind the same routes when the binding exists,
and WO-101 already deferred R2 to its consumers. The
haunting stream's version vector is per-author like
sync's; cross-author ordering is the chain/at fields,
as in the local store. Dream stains stay local this
unit (they are the digger's lap, 4.2 — the registry
serves bloodstains and ghosts; the dev plan's dream-
stain serving rides the same submit shape when wired).

## Acceptance — node harness, 31 checks, ALL PASS

tools/wo103_haunting_test.mjs (real Worker + FakeD1;
deaths built the real way — recorder -> sealed log ->
stain.js applyDeath; real haunting client):

- A's death appears in B's fetched pool flagged
  'server', beside B's own 'local' stain and a 'curated'
  bundle stain; the ghost sampler draws the server
  stain through the adapter; its skin resolves (bus =
  flat).
- View counts: B touches A's stain twice through the
  client; a fresh fetch agrees views == 2. The fetched
  replay verifies by seal, saves under the very ref the
  stain names, and stainPlayback plays it.
- Idempotent re-submit: still exactly one registry copy.
- Golden: a T4 death round-trips with tier intact and
  renders ghostSkin style 'golden'.
- Tamper battery (nothing reaches the registry):
  post-signing record edit -> content-hash-mismatch;
  replay with a moved frame -> replay-seal-mismatch;
  stain naming another log's ref -> replay-ref-mismatch;
  B signing as A -> identity-key-mismatch.
- Persistence at cap 3 (env-configured): the 4th stain
  fades the oldest unviewed; a viewed survivor persists
  through two more submissions while unviewed fade;
  cap holds at 3.
- Offline: the death queues (labelled), the pool goes
  local-only (labelled, source:'local-only'), reconnect
  flushes it, and the stain lands flagged 'server'.

## Live smoke (production, shared script with WO-102) —
the WO-103 half, 4/4: stain submitted by the smoke
account; a second live identity fetches main-hastings
and sees it flagged 'server'; touch increments the
server count to 1; the fetched replay verifies by seal.
The smoke stain (s_aaca7e6f, main-hastings) remains in
the live registry as a smoke artifact.

Regression: WO-101 43/43, WO-102 50/50, full-life 46/46,
boot OK, replay_regression 21/21 suites (473/473), plus
gap_fixes 27/27, telemetry 29/29, corners 43/43.

## G4 manual section (draft, for the SupDox fold-in)

§HAUNTING. When you die, the block keeps the stain: where
you fell, what got you, and the last seconds of the life,
sealed so nobody can retouch them. Other players find it
in their world and can watch the death play out. Watching
is remembering — a stain the block has watched does not
fade; a stain nobody ever looks at washes away when the
zone fills up, oldest first. Your ghosts drift the same
way: other players' minutes, looping, untouchable. Why
sealed replays: a death you can edit is a story, not a
haunting — the seal is what makes it evidence, and the
registry checks the seal before it serves the stain to
anyone. Playing offline? Your dead stay on your device,
labelled as yours alone, and publish when you reconnect;
the game never waits on the network. ELI25: it's
chalk outlines that remember how the body fell — and the
chalk only washes off the ones nobody stopped to look
at.

## Files

- backend/src/haunting.js (new: record validation,
  replay verification, registry storage, prune)
- backend/src/core.js + worker.js (stain SQL, routes —
  landed in the WO-102 commit; shared backend)
- backend/schema.sql (stains + replays tables, zone
  index — landed in the WO-102 commit)
- backend/test/fake-d1.mjs (stain/replay statements —
  WO-102 commit)
- client/js/systems/haunting.js (new)
- tools/wo103_haunting_test.mjs (new)
