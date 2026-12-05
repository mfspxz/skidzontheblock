# Receipt — WO-303 TRADE (GIFT FIRST) (Lane B, Wave 11, Unit 2)

Status: DONE — built, tested (29/29 harness),
DEPLOYED (in the WO-302 upload), live-smoked (7/7).
Dev plan WO-303: "player-to-player gift as a ledger
operation; trade windows deferred to the O3 review."
Acceptance: "a gifted outfit's ledger chain verifies
end-to-end by a third party." Commit 61e5eda. The
principal gate the plan names — the O3 review for
trade windows — is NOT crossed: this unit ships
GIFT only, exactly as scoped; trade (escrowed /
simultaneous exchange) remains gated on O3.

## What shipped

- client/js/systems/store-catalog.js (the SHARED
  module — one catalog, one fold, both sides):
  foldEntitlements learns the third action,
  'gift-out' (deletes the ref, like 'revoke').
  giftRefFor(giver, ref) = gift:<giver>:<ref> — the
  receiver's grant is recorded under a ref naming
  the transfer. verifyGift(giverEntries,
  receiverEntries, { giver, skuId, ref }) is the
  third-party proof: both chains verify seal-for-
  seal; the giver's chain is REPLAYED for the ref —
  a grant, still active when the gift-out landed
  (a revoke in between refuses 'gift-not-held'), the
  gift-out itself with source 'gift' (absent refuses
  'gift-out-missing'); the receiver's chain holds
  the matching grant (source 'gift', the derived
  ref). ownedNow reports whether the receiver's fold
  still holds it — history verifies either way.
- backend/src/store.js — giftEntitlement: BOTH
  chains are loaded and verified before anything is
  appended, and every refusal is decided before the
  first write, so a refused gift writes nothing on
  either chain. Refusals: unknown sku 404;
  missing/self receiver ('invalid-gift' 400 /
  'gift-to-self' 422); giver does not currently hold
  (sku, ref) → 422 'gift-not-owned'; receiver
  already owns a non-repeatable → 409
  'store-already-owned'; repeatable slot cap → 422
  'store-slot-cap-reached' (the grant path's own
  math — a gift can never mint a copy the store
  would refuse to sell). Append order: giver
  { action 'gift-out', source 'gift', ref }, then
  receiver { action 'grant', source 'gift',
  ref giftRef }. Idempotent: a transfer already
  standing on both chains returns already:true and
  appends nothing.
- backend/src/worker.js — POST /v1/store/gift, kind
  'store-gift', through the existing storeStreamGate
  (the giver's '<account>:store' stream);
  bumpStoreCount on the GIVER only. Named asymmetry:
  the receiver's ledger grows without their stream
  moving — entitlement entries are not vv-ordered,
  and the receiver's next store act resyncs from the
  entitlements read, the standing WO-201 pattern.
- client/js/systems/store.js — ROUTES += 'store-gift';
  gift({ skuId, ref, to }) returns the receiver's
  fold as `owned` and the giver's post-gift fold as
  `giverOwned`; verifyGift + giftRefFor re-exported
  so any client can run the proof.

## Verification

- tools/wo303_gift_test.mjs — 29/29 on FakeD1 + the
  real Worker + the real store clients: grant →
  gift → the giver's fold empties, the receiver owns
  under gift:<A>:promo-gift-1, and resolveCosmetics
  dresses B's ghost in the gifted outfit; a third
  party verifies from the two public
  /v1/store/entitlements reads alone; idempotent
  re-send appends nothing; refusals (not-owned,
  self, already-owned, unknown sku, no receiver)
  write nothing — chain lengths move only for the
  setup grants; tamper battery — flipped seal
  'receiver-chain-broken'; a gift-shaped grant minted
  through the operator grant path with NO gift-out
  behind it refuses 'gift-out-missing'; a validly
  sealed foreign chain whose gift-out follows a
  revoke refuses 'gift-not-held'; onward gift B→C
  under the gift ref verifies, C's ref nests the
  whole custody path (gift:<B>:gift:<A>:promo-gift-1),
  and the original A→B proof still verifies with
  ownedNow honestly false; A's earned world
  (governor fold + receipt chains from /v1/totals)
  is byte-identical before and after every gift.
  The identity battery rides along: unregistered
  giver 'identity-unregistered', vv gap 409.
- No regressions in the store family: wo201 50/50,
  wo202 27/27 with the fold change in place.
- Deploy: same upload as WO-302 (one bundle,
  273,361 B, D1 + ZONE DO bindings + vars preserved;
  gift needs no DDL — the entitlements table already
  carries arbitrary action/source strings).
- tools/wo303_live_smoke.mjs — 7/7 against
  production: two fresh identities (giver
  acct-4d30cdc9ecf6edbb, receiver
  acct-2682538da94a6e66, left as artifacts); grant →
  gift → live folds move; verifyGift over the two
  public production reads proves the transfer;
  B's own client reads the outfit under the gift
  ref.
- Wave-end regression: shared with the WO-302
  receipt — 68/71 suites in-run, reds owned
  elsewhere (entities_update + stale_traffic red by
  design; transit_live the known load flake, green
  individually); the manifest guard names
  wo303_gift_test.mjs unlisted until Lane D's
  post-commit refresh — the designed posture.

## G4 manual section (draft, for the SupDox fold-in)

### Giving things away (WO-303)

Anything in your locker that you hold under a ref
can be given to another player. Giving is a ledger
operation, not a handshake: your chain records the
gift-out, the receiver's chain records the grant,
and the ref they receive it under names you —
gift:<your account>:<the ref you held>. It leaves
your locker the moment it lands in theirs.

A gift can be refused, and a refused gift writes
nothing anywhere: you cannot give what you do not
hold, cannot give to yourself, and cannot give a
one-of-one item to someone who already owns it.
Sending the same gift twice changes nothing — the
second send finds the transfer already standing.

Gifts can be passed on. When the receiver gives the
item onward, the next ref nests the whole path, so
the chain of custody is readable from the refs
alone. And nobody has to take the game's word for
any of it: both chains are public reads, and the
transfer re-verifies end-to-end from them — seals,
order, and all.

Trade — two-way, simultaneous exchange — is not in
this build. It waits on the O3 review, by design.

## Open items / boundaries

- TRADE (escrow / simultaneous swap) is the named
  principal gate (open question O3): not built, not
  stubbed — gift is the whole surface until the
  review rules.
- The receiver gets no push notification of a gift;
  their next entitlements read shows it (the store's
  standing read model, G2 — no polling invented).
- Phase 3 (WO-301..303) is now complete: zone
  netcode, block party mode, gift. Phase 4
  (federation, WO-401..403) is the next phase in the
  plan — not this lane's dispatch.
