# Receipt — WO-203 EPISODE FRAMEWORK (Lane B, Wave 10, Unit 1)

Status: DONE — built, tested (25/25 harness), boot OK.
Spec 7.1 / dev plan WO-203: "district-as-expansion
packaging (content manifest + entitlement gate at the
district edge, in-fiction: the bridge fare, the new
block's introduction)." Acceptance: "a test district
loads for entitled accounts and is politely,
diegetically closed for others." The episode-gastown
SKU has granted since WO-201 and done nothing since;
this unit is its effect.

## What is GATE and what is CONTENT (named, per brief)

- THE GATE is new: client/js/systems/episodes.js —
  package manifests, the content hash, the access
  check, the district edge (createEpisodeGate).
- THE CONTENT is not new and was not invented: the
  Gastown package's manifest names four derived-zone
  records the corner pipeline already compiled
  (Powell Street, Cambie to Carrall — 105 real member
  places), and its landmarks (Gastown Steam Clock,
  Water Street Cafe, Gastown Printers) are member
  places those zones carry. Loading RESOLVES the
  manifest against the world record; a name the record
  does not carry fails the load. The package's own
  authored text is its intro (the new block's
  introduction) and its closed record (the keeper's
  lines) — package text, labelled as such.
- No district geography was authored here (spec 2.3:
  no invented coordinates, ever).

## What shipped

- EPISODE_PACKAGES: one launch package, Gastown, keyed
  by its SKU (episode-gastown). Each package carries a
  contentHash over its canonical body (the entitlement
  chain's seal idiom); verifyPackage recomputes it and
  requires the SKU to be a real episode SKU in the
  shared catalog — a package pointing at the pigeon is
  not a package.
- episodeAccess(owned, skuId) — resolveCosmetics'
  sibling: a pure read of the store fold. Entitled ->
  open with the grant refs. Not entitled -> the
  diegetic closed record PLUS the store named as the
  reason (SKU, name, real-money price, soldVia =
  "itch / the game's site", spec 7.3).
- createEpisodeGate({ storeClient }).enter(): asks the
  WO-202 store client for the account's entitlements —
  which re-verifies the chain seals and re-folds
  before answering — and decides from that fold alone:
  * server fold -> source 'server';
  * offline, cached verified fold -> the fold decides,
    source 'local-only', offline:true (C3);
  * offline, no cached fold -> honest refusal from an
    empty fold, labelled local-only — never a guess;
  * broken chain ('entitlement-chain-broken',
    'entitlement-fold-mismatch', 'stored-chain-broken')
    -> WITHHELD: the store client's code is the gate's
    answer, no content, no closed-record theatre.
- loadEpisode(): all-or-nothing resolution — every
  named zone resolves against ALL_ZONES and every
  named landmark is a member of a loaded zone, or the
  load fails 'episode-content-missing', naming the
  gap, and loads nothing.
- baseAccess(): the base box is free forever (spec
  7.1) — a district with no package is open by
  construction and the gate never reads a fold for it.
- Wiring note (not done here, per lane rules): the
  edge is consumed where the loop meets a district
  boundary — main.js is the integration pass's file;
  gate.enter({ accountId, skuId }) is the whole
  surface it needs.

## Acceptance — tools/wo203_episodes_test.mjs, 25/25

Real Worker + FakeD1, real store client, real gate:
package hash recomputes; retitle -> hash-mismatch;
non-episode SKU -> not-a-package; closed record is
diegetic (keeper + fare) with the store named; the
Core is base-box-free while Gastown is episode ground;
the load resolves 4 zones with real member counts and
the Steam Clock among them; a doctored package naming
'nowhere-face' loads nothing and names the gap; end to
end — closed before the grant, loads after it, still
loads offline from the cached fold (labelled), closed
again after the refund revokes; a stranger offline
with no cached fold is refused honestly; a corrupted
stored seal withholds the district outright.

## G4 manual section (draft, for the SupDox fold-in)

§THE BRIDGE FARE. Gastown is not locked; it is owed.
At the edge of the episode districts stands a keeper,
and the fare he collects is not cash — it is a line in
your entitlement book, the same receipt chain that
dresses your ghost. Show him the line and you cross:
the district loads, its streets and storefronts
resolved out of the same world record as the free
block. Without the line he is polite about it — he
tells you the fare, what it costs, and where fares are
paid — and the block stays closed the way a door is
closed, not the way a wall is built. Offline, your
last verified book speaks for you and says so on its
face; a book whose seals do not add up speaks for no
one, and the keeper keeps the bridge. Why a fare and
not a lock screen: the base box is free forever, and
what is sold is a place, so the selling is done by the
world — a man at a bridge, reading a book of receipts.
ELI25: the keeper doesn't want your money. He wants
to see the receipt that says you already paid it,
somewhere else, and receipts can be checked by anyone.

## Files

- client/js/systems/episodes.js (new: dials, packages,
  hash, access, load, gate)
- tools/wo203_episodes_test.mjs (new, 25/25)
- tools/replay_regression.mjs (manifest: +1 suite)
