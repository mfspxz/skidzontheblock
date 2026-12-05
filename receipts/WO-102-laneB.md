# Receipt — WO-102 NOTER-ENVELOPE SYNC (Lane B, Wave 5, Unit 1)

Status: DONE — built, tested, DEPLOYED, smoke-tested live.
The WO-101 envelope gains what its receipt deferred to
this unit: identity. Offline queues now settle over the
wire as Noter envelopes signed by the account's own key.

## What shipped

- POST /v1/register — pins an account's Ed25519 public key.
  Same key re-registering is idempotent; a different key
  for the account is 409 identity-key-conflict, never a
  silent re-pin; a key id that does not fingerprint-match
  its key is 400 identity-key-id-mismatch.
- POST /v1/sync — a batch of Noter envelopes
  (noter-federation/1, the estate-demo shape; the demo's
  detached wsign signature rides in-band on the wire).
  Each carries one WO-101 envelope. Verification order,
  all codes distinct: shape (400 invalid-noter-envelope)
  -> content hash (401 content-hash-mismatch) -> pinned
  key (403 identity-unregistered / 401
  identity-key-mismatch) -> Ed25519 signature (401
  identity-signature-missing / identity-signature-
  mismatch) -> version vector (409 version-vector-gap)
  -> WO-101 envelope chain (401 envelope-seal-mismatch /
  envelope-stale-head) -> governor (422, its own codes).
  The batch settles in order and stops at the first
  failure; the accepted prefix stays committed (it is
  sealed history) and the response carries per-envelope
  results + head + totals so the client re-chains the
  remainder and continues.
- GET /v1/totals now also returns envelopeHead,
  envelopeCount, stainCount — the state a sync client
  chains from. WO-101's response fields are unchanged.
- client/js/systems/sync.js — the client half:
  generateIdentity / loadOrCreateIdentity (the private
  key persists ONLY inside the local save envelope via
  save.js), exportIdentity / importIdentity (the
  device-move path; a record whose key id lies about its
  key is refused at import), createNoterSigner (shared
  with WO-103's client), and createSyncClient: propose()
  applies to the local governor at once (provisional,
  spec 6.7) and queues the transition in a persisted
  outbox; sync() registers if needed, pulls the server
  head/count, builds the batch chained from it, and
  drains in order. SYNC_DIALS holds the endpoint +
  batch/retry bounds (config, G3) — a new dial registry
  for the next dial-sheet pass.

## Identity, honestly

Real asymmetric crypto, no shared secrets: Ed25519 via
WebCrypto (generateKey/sign/verify), available in the
client runtime and proven live inside the Worker. The
key id is a fingerprint of the public key material
(sealFor over its canonical JWK core), so an id cannot be
pointed at a key it does not name. content_hash_alg names
the hash actually used — 'cyrb53-chain', the codebase's
seal family; it swaps with the receipt seals when
ref-hash-seal lands (spec 6.2). Platform limit, stated:
browsers without WebCrypto Ed25519 cannot mint an
identity (sync reports identity-crypto-unavailable);
local play is unaffected (C3). Losing the private key =
losing the sync identity; there is no recovery path in
this unit and none is pretended.

## Conflict rule (stated per brief, tested below)

The server chain is canonical for totals (GAP-4 ruling).
Sync touches only the outbox, the tracked head/count, and
the stored server totals: it NEVER writes the local
governor and NEVER destroys local archived lives. If the
server governor rejects a queued transition at settlement
(local fold had diverged — another device settled first),
the transition moves to a persisted rejected list with
the governor's code, the rest of the queue re-chains and
continues, and sync() reports diverged:true with both
folds in the open. Resolving a diverged LOCAL chain
(rewriting provisional receipts) is deliberately not
done here — it is named for the integration layer; the
server's fold is the truth other players see.

## Acceptance — node harness, 50 checks, ALL PASS

tools/wo102_sync_test.mjs (real Worker + FakeD1, real
sync client over a switchable transport):

- Registration: pin / idempotent re-pin / key conflict /
  key-id mismatch, as above.
- Offline queue: 3 transitions proposed with the link
  down queue in order; sync reports 'offline' with the
  queue intact; on reconnect 3/3 settle, server totals ==
  local totals, and the server's stored receipt seals ==
  a lockstep local governor's (order proven, not just
  totals).
- Second client, same identity (export -> import): pulls
  the same totals, chains from the same head + count.
- Forgery battery, each with totals + count unmoved:
  unsigned -> identity-signature-missing; wrong key id ->
  identity-key-mismatch; forged key id + wrong-key
  signature -> identity-signature-mismatch; content
  tampered post-signing -> content-hash-mismatch;
  tampered + rehashed under a wrong key ->
  identity-signature-mismatch; version vector skipped ->
  version-vector-gap; inner seal broken ->
  envelope-seal-mismatch; inner head replayed ->
  envelope-stale-head; unregistered author -> 403
  identity-unregistered.
- Divergence: a second device earns T1 locally, the first
  device promotes on the server first; the queued
  promotion settles as rejected[not-next-tier], the three
  honest transitions around it settle, the server fold is
  adopted, the local governor's receipts are byte-
  identical before/after sync.
- start-life rides the queue: cash + start-life settle in
  order, the server archives the life, later syncs from
  the other client destroy no archives on either side.

## Live smoke (production, real client modules) — 10/10
shared with WO-103 (one script, /tmp during the run):
health; register + sync 2/2 with totals == local;
wrong-key forgery -> 401 identity-signature-mismatch;
unregistered -> 403. Smoke account acct-5fa70c7ae803d9c4
remains in the live DB as a smoke artifact (WO-101
pattern). Bundle 46,557 B via backend/build.sh, deployed
with cf-worker-deploy.py (script + D1 binding); the
identities/stains/replays tables were applied to
skidz-governor-db first (cf-d1.py --batch, 4 statements,
verified in sqlite_master).

Regression: WO-101 harness still 43/43; full-life 46/46;
boot OK; replay_regression 21/21 suites (473/473).

## G4 manual section (draft, for the SupDox fold-in)

§SYNC. Your notebook has a key page. It is yours, it lives
on your device, and it is how the block knows your
receipts are yours when you come back from offline. Play
offline all week: everything you do queues in order, and
when you reconnect the block settles its books — the
governor checks every queued action against the receipts,
in order, and anything it refuses comes back to you with
the reason written on it. The server's books are the ones
other players see. Lose the key page and the block cannot
know you — your game on this device still plays, but it
cannot settle as you. Why a key and not a password: a
password can be guessed or phished off a server that
holds it; your key never leaves your device, so there is
nothing on the server worth stealing. ELI25: it's a
wax-seal stamp you keep in your pocket — the block checks
the stamp, and nobody can copy a stamp they've never
held.

## Files

- backend/src/noter.js (new: Noter shape, content hash,
  key fingerprints, Ed25519 verify, version vectors)
- backend/src/core.js (seal primitives exported; identity
  SQL + storage helpers)
- backend/src/worker.js (/v1/register, /v1/sync, totals
  extended; WO-103 routes ride the same commit's file)
- backend/schema.sql (identities table)
- backend/test/fake-d1.mjs (identity statements)
- client/js/systems/sync.js (new)
- tools/wo102_sync_test.mjs (new)
