# WO-403 — SYNDICATION (Lane B, Wave 12, Unit 3)

Status: **DONE — DEPLOYED LIVE; harness 12/12, production
smoke 6/6. Phase 4 (WO-401..403) is complete.** Spec §5.6,
dev plan WO-403. Depends on WO-401 (operator kit) +
WO-105 (papers) — both standing.

## What a carry is

Republication under the author's key, with the carrying
block's endorsement recorded (spec §5.6's exact shape):

- **The act** — `POST /v1/papers/carry`, a Noter
  envelope of kind `paper-carry` on the carrier's
  `<account>:papers` stream (the WO-105 gate, vv against
  `paper_count`). Content: `{ sourceBlock, paperId,
  zone }`.
- **The dial** — the source peer's `carry` flag in the
  carrying block's own `FEDERATION_PEERS` (§8.1). Until
  the operator enables it, the carry refuses
  `carry-not-enabled`. An unknown peer refuses
  `peer-unknown`; carrying your own block's paper
  refuses `carry-of-own-block`.
- **The resolution** — server-side, once, at carry time
  (readers never fetch — G2): the paper record from the
  source block's `GET /v1/papers?paper=` and the
  author's key pin from the source's
  `GET /v1/identity?account=`. A submitted envelope may
  substitute for the paper read, never for the key pin;
  if neither path yields record + pin →
  502 `source-unreachable`.
- **The verification before endorsement** — shape,
  content hash (`content-hash-mismatch`), the manifest
  naming the source-pinned key
  (`paper-publisher-mismatch`), the manifest's own
  field checks, the id being the id its contents
  compute (`paper-id-mismatch`), and the author's
  Ed25519 signature against the SOURCE pin
  (`identity-signature-mismatch`). A source record
  doctored after publication refuses on its hash —
  proven in the harness.
- **The endorsement** — the carrying block's operator
  signs kind `paper-endorsement` (stream
  `<block>:operator`) naming `{ sourceBlock, paperId,
  contentHash, author, masthead, issueNo, carriedBy,
  zone, carriedAt }`. A block with no operator key
  refuses `operator-key-unavailable` rather than
  carrying unendorsed.
- **The record** — `press_carries` (schema.sql): the
  foreign record stored whole PLUS `authorKey` (the
  source pin), UNIQUE (source_block, paper_id) — a
  re-carry returns the standing record (`already:
  true`). Carry id `car_<seal(sourceBlock|paperId)>`.

## How it reads

`boxFor` merges carries after the natives: in their
carry zone, and in flagship boxes (which stock
everything) regardless of zone, newest carry first. The
flagship-masthead ordering governs natives only. A box
entry is the foreign record's own fields with
`id = carry_id`, `sourcePaperId` kept, and
`carried: { fromBlock, carriedBy, carriedAt,
endorsement }`. `GET /v1/papers?paper=car_…` reads one
directly. `withPublisherKeys` never overwrites a carried
record's key pin with the local registry's answer.

The papers client verifies a carried paper on TWO
signatures before display (`verifyCarriedRecord`): the
original envelope against `authorKey` (the source pin —
hash, manifest-key match, record↔manifest consistency,
signature), and the endorsement against THIS block's
operator identity from `GET /v1/block`, bound to this
paper, this source, and this envelope's hash
(`endorsement-binding-mismatch`). Either failure
withholds the paper, counted, never shown — the WO-105
discipline, extended. If the block's own introduction
cannot be fetched, carried papers are withheld (there
is no one whose endorsement could be checked).

## Production

- Both blocks redeployed with the WO-403 bundle
  (308,981 B). Flagship DDL for `press_carries` was
  applied in the WO-402 step; gastown's schema came
  from the kit.
- **Address change, named:** the flagship's peer entry
  for gastown now points at **https://gastown.cutecity.cc**
  (Workers custom domain bound through the domains API,
  id 49c0a62e4f6ead2f46dbebfc9c0e1911121d2a22) instead of
  the workers.dev alias. Reason, proven live: a Worker's
  subrequest to another script's workers.dev host does
  not complete (the carry returned `source-unreachable`
  while both reads answered 200 from outside); the same
  reads over the custom domain succeed. The workers.dev
  alias still answers for clients; the server-to-server
  path uses the domain. (Same lesson as cutecity-mcp's
  canonical address.)
- `tools/wo403_live_smoke.mjs` — **6/6**: author
  acct-ef9e548888c35b2a (run 1) / the standing artifact
  run: paper **p_740e7915c0cb54a5** (SMOKE GAZETTE #1)
  published on production gastown by a test identity,
  carried by acct-764c36822493a8ce to the flagship's
  main-hastings box as **car_0f7e7df039ddc2eb**, listed
  labelled `carried.fromBlock = 'gastown'`, and verified
  + displayed by the flagship's own papers client.
  Earlier smoke papers from the debugging runs
  (p_d512e1ab0d78f805, p_a28bbc3f6d45559d,
  p_a5391931a9248b9a, p_d1a5c434f46aeaab) sit on
  gastown's books uncarried — debugging artifacts,
  named here rather than hidden.

## Defects found by the live smoke (fixed in this unit)

FakeD1 validates no SQL text, so two WO-402-groundwork
defects in the `press_carries` statements survived the
harness and only real D1 caught them — the WO-106
lesson, second verse:

1. `carryInsert` listed `created_at` (9 placeholders)
   while the code binds 8 values — the column has a
   DEFAULT; removed from the column list.
2. The carry SELECTs omitted `created_at`, which
   `rowToCarry` reads — added.

Both fixed in `backend/src/core.js`; the harness
re-run stays 12/12 and the live smoke passes.

## Named boundaries

- Carried papers carry the source's rating summary as
  published; ratings ON a carried paper are not a
  federation act in this unit (the flagship's own
  rating path addresses native paper ids). Named, not
  stubbed.
- The endorsement's vv position is the block's carry
  count + 1 on its operator stream — endorsements are
  ordered per block, and the stream is auditable via
  the same seal chain as attestations.
- Syndication is pull, not push: a source block learns
  its paper travelled only when a traveller or reader
  shows it the endorsement. No callback exists (G2).

## G4 manual draft — §SYNDICATION (for Lane D's fold-in)

> ## SYNDICATION
>
> A paper does not have to stay on the block that
> printed it. It travels the way the RAG always said
> news travels: somebody picks it up and carries it.
>
> Carrying is an act, signed like publishing. The
> carrier names the paper and the block it was born
> on. This block then goes and looks for itself — once,
> at carry time; readers never go fetching. It takes
> the paper from the home block's own shelf, and it
> takes the author's key from the home block's own
> registry, because a key is only worth what its home
> block says it is. It checks the paper the way a
> careful reader does: the seal unbroken, the signature
> the author's, the name on the paper the name its
> contents compute. A paper doctored on its home shelf
> does not travel. The doctored copy is refused, and
> the refusal says why.
>
> Then this block puts its own name under it. The
> endorsement is signed by the block itself, and it
> says: this paper, from that block, with this seal,
> carried by this person, into this box, at this time.
> The author's words are not touched. Republication is
> not editing — the paper stocks in the box whole,
> under its author's key, wearing a label that says
> where it was born and who vouches for the road it
> took.
>
> Whether a block's papers may be carried at all is
> that block's own operator's choice, set in its own
> dials. A block that has not opened the road refuses
> the carry, and the refusal is the answer — not a
> wall, a closed gate with the gatekeeper's name on
> it. And a carried paper can be checked by anyone:
> two signatures, two different trusts — the author's,
> that the words are theirs; the carrier block's, that
> the road was real.
