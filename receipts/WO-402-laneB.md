# WO-402 — TRAVEL + ATTESTATION (Lane B, Wave 12, Unit 2)

Status: **DONE — DEPLOYED LIVE on both blocks; the Phase 4
exit scenario passes in the harness (24/24) and against
production (10/10).** Spec §8.2 (travel) + §8.3
(defederation), dev plan WO-402. Depends on WO-401
(operator kit) + WO-102 (identity) + WO-301 (zone net) —
all standing, reused in shape.

## What a travel document is

An **attestation**: a Noter envelope of kind
`travel-attestation` on the stream `<homeBlock>:operator`,
signed by the HOME block's operator key (WO-401's
`signAsBlock`), whose content is folded server-side from
the home block's own chains — never from the player's
claims:

```
{ attestationId, accountId, keyId, publicKey, homeBlock,
  destBlock ('*' or one block), totals {rep, tier,
  cashHandled}, archivedLives, locker [{skuId, ref}],
  entitlementHead, governorHeads {account, life},
  issuedAt, expiresAt }
```

TTL is a dial (`FEDERATION_DIALS.attestationTtlS` =
86400, env `FEDERATION_ATTESTATION_TTL_S`). The player
asks with a signed act on their own stream
(`POST /v1/federation/attest`, kind `travel-attest`,
vv-gated against the new `identities.travel_count`),
carries the document themselves (no server talks to
another server on the read path — G2), and arrives with
`POST /v1/federation/arrive` = { attestation, arrival },
the arrival being the player's own envelope (kind
`travel-arrive`) signed by the key the attestation names.

## The receiving block's side (§8.2, §8.3)

`backend/src/federation.js` `honourArrival`, in order:
home == self → 422 `travel-to-self`; home not a peer →
403 `peer-unknown`; peer defederated (config
`enabled:false` OR the switch) → 403 `peer-defederated`
(naming `via`); the operator document verifies end to
end (`verifyOperatorDocument`: shape, author, pinned key
id, content hash, Ed25519 signature, home match,
expiry → 401 / 422 `attestation-expired`); the document
is addressed here (`attestation-dest-mismatch`); the
arrival's signature verifies against the identity the
attestation carries (first-seen pinning backed by the
home operator's countersignature); a standing local pin
under a DIFFERENT key → 409 `identity-key-conflict`,
never overwritten.

**Trust weighting is the receiving block's dial:**
`weightedRep = floor(rep × peer.trustWeight)`, weight
clamped 0..1, an unstated weight is 0 — never 1. Tier
and cash travel unscaled as facts; the weighting applies
to the standing the block grants, and the raw figures
stay on the arrival record for anyone to re-derive.

**The locker carries as republication of custody:** each
attested (sku, ref) lands through the WO-201 grant path
with source `federation-carry` and ref
`travel:<homeBlock>:<attestationId>:<homeRef>` — the
whole custody path in the ref, idempotent per ref, caps
and already-owned enforced by the grant path itself. A
SKU the receiving block does not stock is named
`skipped-unknown-sku` (SKU participation is the
receiving operator's §8.1 dial); other refusals are
recorded per item as `refused:<code>`. The arrival row
is UNIQUE on the attestation id: the same document
landed twice changes nothing (`already: true`).

**Defederation is the operator's signed act**
(`operator-defederate`, verified against the block's OWN
published operator key): one row in
`federation_defederations`, effective on the next
arrival. With `revokeCarried`, every still-held carried
grant from that peer is revoked by an appended entry
(source `federation-defederated`) — history kept, fold
changed. Config defederation needs no envelope. The peer
view (`GET /v1/federation/peers`) shows the switch
(`defederated`, `defederatedVia`) — a cut peer is a
stated fact, not a silent absence (§8.3).

**The third-party proof** (`verifyTravelProof`, shared
module): the attestation + the home block's PUBLIC reads
(`/v1/chains`, `/v1/store/entitlements`) re-fold to the
same totals (`totals-mismatch`), the same chain heads
(`chain-head-mismatch`), the same entitlement head
(`entitlement-head-mismatch`), and exactly the attested
locker (`locker-mismatch`) — an operator-signed lie is
caught by the folds, not the signature.

## The two production blocks

- **flagship** — skidz-governor (existing), DDL applied
  live (federation_attestations / federation_arrivals /
  federation_defederations / press_carries +
  `identities.travel_count`), redeployed with
  `FEDERATION_PEERS` = [gastown @ 0.5, carry].
- **gastown** — NEW Worker `skidz-block-gastown`
  (https://skidz-block-gastown.cutecity.workers.dev), a
  block stood up WITH THE WO-401 KIT: keypair from
  `tools/operator_keygen.mjs` (key id
  `310d718b2b214ca6`; private JWK at
  ~/workspace/keys/skidz-gastown-operator.json, mode 600,
  outside the repo — the principal's artifact to vault),
  database `skidz-gastown-db`
  (36086f03-5710-44a2-aa20-0652852d34b4) created and
  schema'd by `operator-kit/apply-schema.py`, deployed
  by `operator-kit/deploy-oneoff.py` (its own D1, its
  own ZoneRoom namespace + `v1-zones` migration,
  `PRESS_FLAGSHIP_ZONES=steam-clock` — gastown's press
  home is the Steam Clock corner, the operator's own
  choice), secret set via set-secret.py. Its peer entry
  for the flagship: trustWeight **0.5**, carry true.
  (One platform step the kit now documents by doing:
  a fresh script's workers.dev alias needs the
  subdomain endpoint POSTed `{"enabled": true}` before
  it answers — the WO-401 governor predates the need.)

## Kit fixes found by using it (in this commit)

- `apply-schema.py` default schema path resolves
  relative to the script, not the caller's cwd.
- `apply-schema.py` now applies the schema's migration
  comments (`-- ALTER TABLE …;` — the file's own
  convention) one by one after the main batch,
  tolerating duplicate-column refusals (HTTP 400 with
  the reason in the body): a fresh block gets every
  identity counter column; a re-run is idempotent
  (verified: 7 skipped, 0 errors).

## Proof

- `tools/wo402_federation_test.mjs` — **24/24**: two
  real Worker instances, two FakeD1s, two operator
  keypairs. Earn (rep 30, cash 488) → grant outfit →
  attest (document states the folds) → arrive (weighted
  15, outfit carried under the custody ref, ghost
  dresses from the carried fold, key pinned) → idempotent
  re-arrival → third-party proof ok → operator-signed
  lies refused on the folds (totals/locker mismatch) →
  hand-edited document refused on its hash → dest
  mismatch / expired / travel-to-self refused → the
  signed switch revokes the carried grant (appended
  entry, fold changed) and refuses new arrivals, shown
  in the peer view as `via: 'switch'`.
- `tools/wo402_live_smoke.mjs` — **10/10 against
  production**: fresh identity (run accounts
  acct-8eb2e8753495ff2d and acct-afd1bedcdaa3f5cb, both
  left standing as artifacts) earns through the live
  sync path, server fold verified (rep 30, cash 488,
  travelCount 1), attests from production flagship,
  arrives at production gastown (weighted rep 15,
  outfit carried, standing read agrees), and
  `verifyTravelProof` re-derives the visit from the two
  blocks' public reads.
- Boot test green; WO-201 (50) and WO-302 (42) suites
  re-run green after the worker changes.

## Named boundaries

- **The defederation switch is proven in the harness
  and NOT flipped in production** — flipping it would
  cut the only live peer link as a side effect of a
  smoke. The switch's production exercise is the
  operator's act, when there is a peer worth cutting.
- The arrival's vv position is the client's own
  per-endpoint sequence, not server-gated: the
  attestation id is the idempotency key (a document
  lands once, however it is presented). The attest act
  IS vv-gated on the home block.
- Attestations are bearer documents inside their TTL:
  whoever holds the document + the player's key can
  arrive. The key never travels; the document alone
  pins nothing (the arrival signature is the proof).
- Sovereign-tenants note: the flagship's peer list now
  names gastown and gastown's names the flagship — each
  block publishes only its OWN peer view (§8.1). No
  route returns the network's whole shape; the
  principal's whole-shape view remains their own
  assembly from the per-block reads, as the doctrine
  holds.

## G4 manual draft — §TRAVELLING (for Lane D's fold-in)

> ## TRAVELLING
>
> Your rep is yours, but it is only worth what the
> block you are standing on says it is worth.
>
> To travel, your home block writes you a letter. The
> letter is signed by the block itself — not by you —
> and it says only what the block's own books say: your
> rep, your tier, the cash your hands have moved, the
> lives you have already lost, and what is in your
> locker, item by item. You cannot edit the letter. You
> carry it yourself; no block phones another block on
> your behalf.
>
> The block you arrive at reads the letter its own way.
> It checks the signature against the key it already
> trusts for your home. It checks the letter is
> addressed to it, or to anywhere. It checks the letter
> has not expired — a letter is good for a day. Then it
> weighs your rep by how much IT trusts your home: a
> block that half-trusts yours counts your 30 as 15.
> The letter still says 30. Both numbers are on the
> record, and anyone can re-add them.
>
> Your locker travels as custody, not as copies. Each
> item lands in the new block's books under a name that
> carries the whole road it took — home block, letter,
> the name it had at home — so the chain of hands is
> never in doubt. What the new block does not stock, it
> does not carry, and it tells you which items those
> were. Your home locker is untouched; travelling moves
> nothing out of it.
>
> A block can cut another block. The cut is a signed
> act by the block doing the cutting, it takes effect
> on the next arrival, and it is written where anyone
> can read it — a cut peer is a stated fact, not a
> silent absence. If the cut says so, everything that
> ever arrived from that block is struck from the local
> books — struck by a new line naming the cut, never by
> erasing the old ones. What you earned at home stays
> earned at home. The road is what closes.
