# Receipt — WO-401 OPERATOR KIT (Lane B, Wave 12, Unit 1)

Status: DONE — built, tested (21/21 harness),
DEPLOYED (the flagship's operator identity is live).
Spec 8.1 / dev plan WO-401: "reference zone-server
package + twin-data importer (any neighbourhood's OSM
box → a block), dial surface (§8.1), operator manual
(SupDox)." Acceptance: "a clean operator (test account,
docs only) stands up a block in under a day."
Deps WO-102 (envelopes) + WO-301 (zone server): both
standing, both reused, neither modified in shape.

## What shipped

- backend/src/operator.js — the operator surface.
  operatorConfig(env) reads the block's identity from
  operator-supplied config ONLY: BLOCK_ID / BLOCK_NAME,
  the operator keypair (public half as vars
  OPERATOR_PUBLIC_KEY / OPERATOR_KEY_ID; the private
  half as the OPERATOR_PRIVATE_KEY_JWK secret, imported
  per signing call, never served), the FEDERATION_PEERS
  registry (parsed defensively; a peer with no stated
  trustWeight is trusted at 0, never silently at 1),
  and the server-enforced dial summary. blockView() is
  the public face; signAsBlock() signs Noter envelopes
  authored by the block itself (attestations WO-402,
  endorsements WO-403) on the block's operator stream.
- GET /v1/block (worker.js) — the block introduces
  itself: identity, operator public key, its OWN peer
  view (itself + its neighbours — no surface assembles
  the whole network's shape; the sovereign-tenants
  doctrine is structural here, not a promise), dials.
- tools/twin_import.mjs — the twin-data importer: an
  Overpass-shaped extract + an operator-named bbox →
  world.json + collision.bin + block.json, with
  compile-world.rs's semantics ported faithfully
  (projection, classification, scanline fill,
  round-half-even, sha256 roofs), generalized to any
  box, with box-clipping (an element belongs when any
  of its points falls inside the operator's box).
- tools/operator_keygen.mjs — the operator keypair:
  public half printed as config, private half written
  only to a mode-600 file for the set-secret step.
- operator-kit/ — OPERATOR-MANUAL.md (the SupDox
  operator manual: keygen → twin → database → deploy →
  prove → dial table → peering → defederation →
  syndication), wrangler.operator.toml (the same
  surface, wrangler-shaped), deploy-oneoff.py (the
  WO-301/302 one-off upload made a tool: full metadata
  — D1 + DO bindings, vars, migrations — from one
  operator-owned JSON config), apply-schema.py
  (schema.sql → D1, statement-split; --create makes
  the database).

## Acceptance — tools/wo401_operator_kit_test.mjs, 21/21

The harness plays the clean operator, following the
manual:
- Keygen: the key id is the fingerprint of the key
  material (keyIdFor), stable across reads.
- IMPORTER PARITY: on the flagship's frozen extract
  with the DTES box, the importer reproduces the
  flagship's world EXACTLY — counts 2157/2490/1489/
  4647, collision blocked 869199, every building /
  road / poi / surface record identical to
  data/world.json, and collision.bin BYTE-IDENTICAL.
  On a Gastown sub-box it produces a new, clipped
  block package with the operator's frame.
- Standup: a fresh Worker (fresh FakeD1, manual vars
  only) answers /v1/block as 'gastown' with the
  generated operator key, an EMPTY peer list (peering
  is a choice, not a default), and the operator's own
  box zones (steam-clock — NOT the flagship's
  main-hastings preset).
- Play: a governor transition settles on the new
  block and folds back at /v1/totals; the imported
  zone routes to its room with a DO binding present
  and refuses 503 'zone-net-unavailable' without one.

## Deploy — the flagship takes its own kit

The flagship operator keypair was generated with the
kit tool (private key at ~/workspace/keys/
skidz-flagship-operator.json, mode 600, outside the
repo — the principal's artifact to vault). Bundle
276,454 B via deploy-oneoff.py (bindings mirrored
from live: D1 39e813dd…, ZONE namespace, the three
standing vars) + BLOCK_ID/NAME + operator vars +
FEDERATION_PEERS '[]' (no peers exist yet — WO-402
creates the first); OPERATOR_PRIVATE_KEY_JWK set via
set-secret.py (stdin only). Live proof: GET
https://skidz-governor.cutecity.workers.dev/v1/block
answers blockId 'flagship', operator keyId
75ccedf234d3b665; /health green.

## Dial surface (§8.1) — where every dial lives

Server vars: WALL_BUFFS_PER_DAWN (buff rate),
PRESS_FLAGSHIP_ZONES (box policy), PRESS_PAGE_CAP /
PRESS_PRINT_BASE / PRESS_PRINT_PER_PAGE (paper rules),
RATE_LIMIT_MAX / RATE_LIMIT_WINDOW_S, STORE_PAYMENT_
PROVIDER (swap point), FEDERATION_PEERS trustWeight +
carry (WO-402/403). Build-time: the operator's own
store-catalog.js (SKU participation) and client dial
modules (respect/hazard curves). The manual's dial
table maps each one. NO presets ship: the flagship's
values are the flagship's.

## G4 manual section (draft, for the SupDox fold-in)

§THE OPERATOR. Every block has a human behind it, and
the human has a key. The key is the block's voice:
when a block says "this player earned this much, and
here is their locker," the saying is a signed envelope
any stranger can check and nobody can forge. Running a
block is five unglamorous steps — make a key, compile
your streets, create a database, deploy the server,
prove it answers — and then one interesting decision
repeated forever: whom do you trust, and how much is
their word worth on your corner? The kit's answer is
that the question is yours. The protocol brings the
till, the ledger, and the press; the dials, the peers,
and the door are the operator's, set with their key,
in public, forever. ELI25: a block is a corner store,
not a franchise. Head office ships the cash register.
What you stock, whom you credit, and when you lock up
are your calls — and your name is on the sign.

## Files

- backend/src/operator.js (new)
- backend/src/worker.js (GET /v1/block route + import)
- tools/twin_import.mjs (new)
- tools/operator_keygen.mjs (new)
- operator-kit/OPERATOR-MANUAL.md (new)
- operator-kit/wrangler.operator.toml (new)
- operator-kit/deploy-oneoff.py (new)
- operator-kit/apply-schema.py (new)
- tools/wo401_operator_kit_test.mjs (new, 21/21)
- backend/dist/worker.js (deployed bundle, 276,454 B —
  gitignored artifact, signed)
