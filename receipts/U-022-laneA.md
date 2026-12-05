# Receipt — U-022 SAVE CONTRACT SCHEMA (Lane A, Wave 9, Unit 2)

Package: docs/production-package/PRODUCTION-PACKAGE.md U-022
(files: client/js/player.js, client/js/config.js; deps: U-021;
test: player state — position, inventory, status — serializes
to Ed25519-signable JSON with offline persistence). Built in
client/js/player.js (a save-contract section appended to the
live module; the Player object itself is behaviourally
untouched) with the schema registry in client/js/config.js.
Persistence composes systems/save.js's envelope — no second
envelope was invented.

## Built

- `client/js/config.js` — `PLAYER_STATE_SCHEMA = { name:
  'skidz.player-state', version: 1 }`, registered beside
  SW_CACHE / BUS_EVENTS in the exported-registry style.
  (Landed in the wave's config commit b9b8695 alongside
  BUS_EVENTS.)
- The contract shape (closed — unknown fields do not
  survive normalization):

    { position: { x, y }, facing,
      status: { health, sanity, sleep, battery },
      inventory: { cash, items: [{ id, count }] } }

  `normalizePlayerState()` maps any state-shaped input to
  it: missing status fields take the CONFIG.PLAYER starting
  values; inventory items are merged by id and sorted, cash
  floored to whole cents — so two inventories holding the
  same things normalize identically. The live Player carries
  no inventory (the economy layer owns it); the schema
  carries it because the contract is position + inventory +
  status, and snapshotPlayerState() accepts it from the
  caller's economy surface.
- `canonicalPlayerState()` / `playerStateBytes()` — the
  signable form: canonical JSON (keys sorted at every depth)
  of the normalized state, via a byte-identical local copy
  of the sync/governor canonical primitive (the established
  pattern; all copies swap together when ref-hash-seal
  lands, spec 6.2). Same state → same bytes, whatever order
  the keys were inserted in.
- `snapshotPlayerState(source, { inventory })` /
  `applyPlayerState(state, target)` — live object ⇄ contract
  state.
- `savePlayerState(storage, state, { key, now })` /
  `loadPlayerState(storage, { key })` — the payload rides
  INSIDE save.js's envelope, versioned under the schema's
  own name: `{ schema: 'skidz.player-state', schemaVersion:
  1, state }`, under slot key 'skidz.player-state.v1'.
  - Refusals mirror save.js's honesty: corrupt JSON, a
    payload that is no player state, and a schemaVersion
    NEWER than this build all load as null — refused, never
    guessed. Schema migrations are keyed steps
    (PLAYER_STATE_MIGRATIONS), empty at v1.
  - Legacy migration: an unstamped payload migrates two
    ways — the schema shape written before the stamp
    existed, and the raw live Player shape ({ x, y, facing,
    stats }). Both return `migratedFrom: 'legacy-plain'`;
    save.js's own write-forward re-stamps the envelope on
    the same load.
- `signPlayerState(signer, state, { position, now })` /
  `verifyPlayerState(envelope, publicKeyX)` — the WO-102
  surface, imported not re-implemented: the normalized state
  rides as the content of a Noter envelope (kind
  'player-state', stream '<accountId>:player-state') signed
  by sync.js's createNoterSigner. Verification follows the
  papers.js shape: content_hash must equal sync.js's
  contentHash of the content; the content must be exactly a
  contract state (canonical form of its own normalization —
  no extra fields ride along); the Ed25519 signature must
  verify over the canonical unsigned envelope against the
  signer's public key. Distinct codes: player-state-
  unverifiable / -hash-mismatch / -shape-mismatch /
  -signature-mismatch.

## Acceptance — tools/save_schema_test.mjs, 27/27

- Canonical stability: the same state built with every
  object in a different key order, inventory items reversed
  and one count split across two entries, produces identical
  canonical JSON and identical signable bytes.
- Round-trip: save → the stored bytes are save.js's envelope
  (saveVersion 1) carrying the schema stamp → load deep-
  equals the original, migratedFrom null. Snapshot/apply
  round-trips position, facing and status through a stand-in
  target and through the real Player.
- Legacy: both plain shapes migrate and report
  'legacy-plain'; the envelope is written forward.
- Refusals: missing slot, corrupt payload, non-state
  payload, and schemaVersion 99 all load as null.
- Signing: a real WO-102 identity signs; verification passes
  and returns the state. One changed value in the content
  fails at the hash gate; one changed envelope byte outside
  the content (timestamp) fails the Ed25519 signature check;
  a different identity's key fails.

## Found en route

player.js imports the game's Map module under the name
`Map`, shadowing the global constructor inside the module —
the first cut of normalizeInventory used `new Map()` and
threw. It now accumulates in a null-prototype object. Worth
knowing for any future code added to player.js.

## Regressions

boot OK (180 frames); bus 40/40; wo011_save 9/9; telemetry
29/29; day_cycle OK; credits 41/41 ALL PASS (the weather
panel Lane A owed from Wave 8 has been re-cut — credits is
fully green again).

## Gates

G1: no invariant touched (local saves stay local; signing
is the player's own identity). G2: no timers/polling. G3:
the schema name/version are the config.js registry, not
buried constants. G4: this receipt; a §SAVES addendum can
fold the contract into the manual at Lane D's next census.
