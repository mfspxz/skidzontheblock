# RECEIPT — Wave B first cut: PIGS + PERCYPHON CHARACTER GENERATOR

Date: 2026-11-24 · Lane: Wave B first cut (new modules only)
Verification boundary: **TEST-VERIFIED** — modules proven standalone.
NOT integrated (nothing imports them yet), NOT deployed, no dist/.

## Built (all NEW files, nothing existing modified)

- `client/js/systems/pigs.js` — the enemy roster as data + behaviour
  states, from docs/ENEMY-ROSTER.md.
- `client/js/systems/charactergen.js` — deterministic resident
  generator on the Percyphon seed/trait layer (WO-11 path,
  docs/FIND-PERCYPHON-PARKSEND.md).
- `tools/pigs_test.mjs` — **28/28 pass**.
- `tools/charactergen_test.mjs` — **14/14 pass**.
- `tools/fixtures-percyphon-golden.jsonl` — golden vectors (below).
- Boot test still OK after landing (modules unwired, as briefed).

## pigs.js — what it holds

- **16 pigs, exact roster**: 8 Pig Powers (Skypig, Greenpig,
  Mallpig, Biipig, RCMPig, SWATPig, Undercoverpig, Inbro Society
  Pig), 2 WO-9 base ranks (Street Cop, Train Pig), 6 Chauvinist
  Pigs (Skid, Construction Worker, Suit Guy, Canucks Fan, Lounge
  Lizard, Old Man). The parked hobo warmage is absent — not an
  enemy order.
- Authority pigs carry **jurisdiction + powers + tier + cover**;
  `canAct(pig, action, domain)` enforces both (mallpig can evict
  in the mall, cannot raid; skypig's authority ends at the fare
  gate). SWATPig is `onCallOnly` — never ambient-spawns.
  `escalationChain(domain)` orders heat by tier (beat → brass →
  SWAT last, only where a summon power exists in-domain).
- **Behaviour machines**: authority (PATROL→OBSERVE→CHALLENGE→
  PURSUE→DETAIN→DISENGAGE) and harasser (IDLE→NOTICE→CATCALL→
  APPROACH→ESCALATE→BACK_OFF), pure step functions over
  (pig, state, event, history). Powers/behaviours gate events
  (a raid-order means nothing to a mall guard; old-man has no
  'escalate' to run).
- **The invariant, proven by test**: behaviour + event history
  drive mechanics; identity never enters. Two recorded infractions
  make the third notice skip OBSERVE (the record escalates); an
  authority consequence in a harasser's history collapses ESCALATE
  to BACK_OFF. The step functions accept no resident parameter —
  a smuggled 5th "identity" argument provably changes nothing —
  and the roster data contains no identity-keyed fields.

## charactergen.js — which engine, stated plainly

**The Rust percy-mcp binary is NOT built on this machine, so this
module is a JS port of the engine derivation** — copied from
`~/workspace/longtail/rust/percyphon/src/engine.rs` + `wordlist.rs`
(sha256 seed/salt/vuuid/anchor, 25-variant permute table, 51-word
builtin list, 18 PERSONA_ROLES, slot = sha256(anchor|i|env) with
coord = xxh3-128, valence = be64 % 3 − 1, role = be32 % 18), with
pure-JS synchronous sha256 and an xxh3-128 port (default secret,
the 32-byte path — the only input size the engine ever hashes).

**Proof, not assertion**: a scratch harness
(`~/workspace/skidz-waveb-scratch/percy-golden/`) ran the engine's
own derivation code against the real sha2 + xxhash-rust crates and
emitted golden vectors for 6 personas (seed "skidz" × envs
"dtes"/"world"). The JS port reproduces **all 6 vuuids + anchors
and all 768 slot coords/valences/roles byte for byte**
(fixture committed at tools/fixtures-percyphon-golden.jsonl;
first candidate xxh3 arrangement failed 768/768 and was corrected
against the xxhash-rust source — the fixture is the arbiter).
If percy-mcp is stood up beside the game later, its generate()
output and this module agree slot for slot; swapping changes no
resident.

**The mapping**: appearance picks come from identity-trunk slots
1–5 (engine pick style, be32 % table) onto the MCP art lane's
layer tables — head/top/bottom/feet/acc variants are exactly the
43 PNGs in client/assets/layers/; the test verifies every file a
resident names exists on disk (2,654 files across 200 residents).
Personality readout: trunkRole (modal trunk role), top-3 traits,
temperament from the valence sum.

**Determinism + variety, proven**: same (seed, env, index) →
byte-identical residentKey; 200 residents = 200 unique vuuids,
200 unique canonical forms, ≥100 distinct looks of 1,200 possible,
all 3 temperament bands, ≥10 trunk roles, ≥40 anchors.

## Defects found in my own first cut, fixed before landing

1. **Temperament bands were unreachable** (±32 on a sum that
   concentrates near 0; 200 residents all read 'steady').
   Recalibrated to ±10 from the measured distribution
   (range −22..+26) and documented in the module.
2. **acc_bag_shoulder has no _up frame on disk** (the art lane
   shipped it down-only). The generator now names only files that
   exist (`LAYER_DOWN_ONLY`); if the up frame is ever drawn,
   residents gain it with no pick changes. Owed by: art lane,
   only if wanted — not blocking.

## Remainders (named, not done here)

- **Wiring** into main.js/entities/population dealing is the next
  integration lane's job (a playtest lane owns the live tree).
- WO-12's gender/harassment *system* consumes pigs.js's harasser
  data + machine; the system itself is not in this cut.
- WO-9's in-world pig pen / cop behaviour in entities likewise
  rides the integration lane.
