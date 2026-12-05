# RFC-002 — The Estate Is The Engine

Status: ADOPTED by construction, 2026-11-22 (Zack's order: the game
is a tech demo for what Cute City can do, dogfooded — "utilize the
fuck out of our organelles"). Companion to RFC-001 (Vanity Press).
RFC-001 says what the game publishes. This RFC says what the game
RUNS ON: the Lucidota estate itself, no mocks where a real organelle
exists.

## Thesis

SkidZ is the estate's public proof. A player who asks "is any of
this real?" gets receipts: the paper in the box is Ed25519-signed
with the same key that signs the estate's work products; the buses
are where TransLink says they are; the NPC who suddenly talks
smarter is spending real exchange tokens; the depot pays out on the
actual VanCan function. The game profiles the estate (RFC-001), and
the estate powers the game. One loop, both directions.

## The mapping (game system → estate organelle)

| Game system | Organelle | State today |
|---|---|---|
| Papers, issues, ownership | proof-ledger (`pl wsign`, Ed25519, hash-chained manifest) | REAL — signing demo in tools/estate-demo |
| Federation between blocks | Noter signed envelopes + version vectors + Merkle | DEMO tonight; protocol per RFC-001 Phase 4 |
| NPC brains (smart tier) | the exchange (656 capabilities, exact-model binding, receipts) via ai-router | REAL — router call demo tonight; in-game wiring is a factory unit |
| Value transitions / anti-cheat | Wreck governor pattern: deterministic verification, receipts-or-it-didn't-happen | PATTERN proven in estate; in-game governor is a factory unit |
| In-world manuals | SupDox (live: supdox.cutecity.workers.dev) | REAL — the game's manuals are the real corpus |
| Live transit | translink-repeater (live GTFS-RT → JSON) | REAL — blocked only on the TRANSLINK_API_KEY Worker secret (Zack's dashboard step) |
| Weather | Open-Meteo + offline snapshot fallback | REAL pattern; client already carries weather-current.json |
| World data | OSM compile pipeline (tools/compile_world.py) | REAL — byte-identical reruns, 2,157 buildings |
| Event discipline | eventd doctrine: reads on player events, NEVER polling | DOCTRINE — the D1 burn is the counterexample, paid for |
| Releases | signed manifests + R2 cold storage; itch = storefront | REAL estate discipline, applied per release |

## Crypto doctrine ("crypto works")

Crypto in SkidZ means signatures, hash chains, and a public
ownership ledger — verifiable by anyone holding the published
WSIG public key. It does NOT mean a chain token, a wallet, or
anything on a storefront surface: RFC-001's invariant stands (no
crypto on storefront surfaces; the web3 verdict from the Nov 22
research stands with it — market collapsed, Steam ban, royalties
unenforceable). Ownership lives in our own signed ledger, CS2
pattern. An export bridge, if it ever exists, is one-way, later,
and only if players ask.

## Mesh federation doctrine

Federated blocks are sovereign tenants (Zack's refinement,
2026-11-22): every operator's instance is an equal peer, self-
hosted, own keys, own data; nodes see themselves and their
neighbours; payloads stay local. Sole exception: the queen —
Zack alone sees the whole network shape (topology, presence,
health). Federation traffic is Noter envelopes: signed, version-
vectored, Merkle-checkable. All policy values are operator-set
dials; no presets, no named groupings, no defaults baked in
(Zack's policy doctrine, 2026-11-21).

## Dogfood rules

- D1. No mock where a real organelle exists and is reachable.
- D2. Every integration degrades to a LABELLED offline fallback,
  never a fake. A simulated bus says it's simulated. An NPC on
  scripted lines is not pretending to be live.
- D3. The credits are a walkable alley; every organelle the build
  uses is sprayed on its walls with its manifest hash.
- D4. Integration failure is content, not silence: when the
  exchange is down, the smart NPCs visibly dumb down and complain
  about it in character. The demo never lies about the estate.
- D5. The RAG publishes THE BOOKS: real governor receipt
  aggregates from the live game economy. The press prints the
  proof (RFC-001 × RFC-002 crossover).
- D6. Prove-or-break (Zack, 2026-11-22): the game is the
  estate's proving ground — it exists to prove the other
  suites, or break them trying. A suite the game breaks is a
  finding, not an obstacle: the suite gets fixed until it is
  itself 10/10. The game never ships a workaround whose job
  is hiding a broken organelle. The bar for the game is the
  same sentence as the bar for the estate: cute, shitty,
  and fucking working — Game of the Year is the stated aim,
  and "working" is the part with receipts.

## Sequencing

RFC-002 deliverables ride RFC-001's phases; they never gate the
single-player core (RFC-001 failure mode F1 governs: the press
prints nothing until a finished SP core ships — and the engine
demo doesn't either). Order inside the factory queue: estate-demo
receipts (tonight) → juice/input wiring → RAG-in-game → exchange
NPC tier → governor receipts → federation envelopes → credits
alley.

## Acceptance

A build claims RFC-002 conformance when: (1) its papers verify
against the published WSIG public key; (2) its live-data surfaces
show feed timestamps and fall back labelled; (3) its credits alley
manifest matches the build's signed manifest; (4) the boot test
passes headless. Anything less is a PREVIEW (RFC-001 labelling).
