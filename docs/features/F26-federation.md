# F26 — Federation (sovereign blocks)

> Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; ACTUAL answering model: **poolside/laguna-xs-2.1**
> (router failover substitution — recorded, not hidden).
> Draft quality note: the router draft was vague and flattered the
> subject ("SkidZ exemplifies federated success" — nothing has
> shipped yet, so nothing exemplifies anything). Its one usable
> point — federation dies without scope discipline — is developed
> below from grounded examples instead.

## What it is

Multiplayer without a landlord. Anyone can self-host their own
block — a SkidZ neighbourhood instance — as a sovereign equal
peer: own keys, own data, own dials (RFC-002 mesh doctrine;
policy values are operator-set, no presets, Nov 21 doctrine).
Blocks exchange Noter envelopes: signed packets carrying a
content hash (sha256 over canonical JSON), author key id,
version vector, and timestamp — Merkle-checkable, replay-safe.
What travels: published papers, spray pieces, hauntings
(bloodstain replays), obituaries. What never travels: payloads
stay local; a node sees itself and its neighbours. Sole
exception: the queen (Zack) sees whole-network shape —
topology, presence, health — never content. The estate demo
already proved the envelope mechanics live: a RAG issue wrapped,
hashed, version-vectored, wsign-signed and verified end to end
(tools/estate-demo/RESULTS.md §2). Cute and shitty and working:
your friend's block is a worse neighbourhood than yours and its
paper is full of lies about yours, and both facts are
cryptographically attributable.

## Done right

- **Minecraft self-hosted servers + modpacks (2011–)** — the
  federation that actually happened: thousands of sovereign
  servers, a shared protocol, zero central permission. The game
  got bigger than its maker because running a world was a file
  you could hold.
- **Doom WADs / Quake mods (1993–)** — content as files, shared
  by hand, no store, no approval queue. Distribution friction
  was zero and the culture compounded for decades.
- **ActivityPub / Mastodon (2016–)** — the non-game proof:
  instance sovereignty + a shared envelope protocol scales to
  millions, and its governance lessons (defederation as a real,
  visible, costly act) are directly portable to blocks.
- **EV Nova plug-ins** — see Golden standard; the plug-in file
  IS federation thinking applied to content.

## Done wrong

- **Bethesda's paid mods / Creation Club (2015–2017)** — the
  2015 Steam paid-mods launch lasted four days before revolt
  forced a rollback: inserting a landlord's toll booth into a
  gift economy destroyed trust faster than any technical flaw
  could have. Federation dies the moment a peer becomes a
  rentier.
- **EVE Online sovereignty (nullsec)** — player sovereignty
  without bounded stakes produced bot empires and decade-long
  political sclerosis: sovereignty is not self-balancing, and
  "the players will govern it" is not a design. Our blocks are
  neighbourhoods, not territory — nothing to conquer, so
  nothing to cartelize.
- **Roblox (the anti-pattern)** — total centralization wearing
  user-generated clothing: the platform owns discovery, money,
  and the kill switch. It is what F26 exists to refuse.
- **Every dead "decentralized game" of the token era** —
  federation as a whitepaper section, shipped as one company's
  server with extra steps. If one operator can halt the
  network, it was never federated.

## The golden standard

**Escape Velocity Nova:** the plug-in architecture is the
standard. A plug-in is a self-contained data file that can add
ships, missions, entire total conversions (Polycon EV) — and
Nova's engine treats plug-in data and base data identically,
resolved by resource ID with clean override rules. Federation
lesson: the envelope is our plug-in file. A block's paper, its
spray, its hauntings arrive as data that the receiving game
renders with the same code paths as its own — no special
"multiplayer content" ghetto, no second-class citizens, and a
malformed plug-in fails alone instead of corrupting the base
game. Version vectors are our resource-ID discipline.
**Hotline Miami:** Miami 1 shipped with no editor and no sharing
— and the community still built one around it, because the
content units (rooms, masks, letters) were small, legible, and
complete. Miami 2's official editor arrived late and limited,
and the scene stayed with the original. Lesson: ship small,
legible, complete content units and a boring envelope; the
culture does the rest. A federation of tiny signed newspapers
beats a grand shared-world simulation nobody can run.

## Suite it proves (or breaks)

**Noter** — its signed-envelope federation protocol (envelope
schema, version vectors, Merkle checks) gets its first
adversarial multi-operator workload here: envelopes authored by
people who do not trust each other, verified by a game client,
at gossip scale. Secondarily the **proof-ledger**: every
envelope's author key is the WSIG identity, so federation is
also a public stress test of whether pl wsign verification
holds up outside the estate's own tooling. If Noter's envelope
format can't survive contact with hostile peers and stale
version vectors, F26 breaks it where everyone can see.

## Implementation plan

1. `docs/` protocol first: freeze the envelope schema from the
   estate-demo artifact (tools/estate-demo/sample-issue-
   envelope.json is the reference instance) — content_hash,
   author_key_id, version_vector, timestamp, kind, payload ref.
2. New `client/js/systems/federation.js` — envelope
   create/verify/merge: canonical-JSON hash check, wsign
   signature verify against a local keyring, version-vector
   merge (dominance, concurrent, stale), defederation list as
   an operator dial (no baked-in blocklist).
3. `client/js/rag.js` — papers become the first federated kind:
   foreign issues render in the same reader, badged with author
   key + block of origin (never silently mixed with local).
4. `client/js/systems/day.js` + WO-05 event bus — gossip fires
   on player events (publish, sleep, box visit), never polling.
5. Package units: U-141..U-145 (WO-29 federation envelopes +
   offline sync: U-141 schema, U-142 sync protocol, U-143
   envelope cache with timeout, U-144 player-event federation,
   U-145 attribution), riding U-101..U-105 (WO-21 papers) as the
   first content kind.

Acceptance test: two local instances (two browser profiles, two
keypairs). Block A publishes RAG issue #2; B receives the
envelope, verifies hash + signature, renders it badged. Tamper
one byte of the payload in transit: B rejects it and logs the
rejection with the author key. Defederate A on B's dial: A's
next envelope is refused at the door, A's earlier accepted
papers remain (sovereignty is prospective, history is local).
