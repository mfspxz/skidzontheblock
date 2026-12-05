# F20 — Shop (cosmetics + slots, never power)

> Comparative draft: ai-router, requested `nim/nvidia/nemotron-3-ultra-550b-a55b`,
> answered by **ministral-8b-2512** (router failover substitution). Draft claims
> fact-checked and corrected against the design spec before inclusion.

## What it is

The real-money shop, bound by RFC-001 C2 and design spec §7: real money
buys ONLY cosmetics and convenience. The complete launch SKU list (§7.1):
outfits, phantom skins (including the golden bloodstain), locker slots
(+4, dial-capped), inventory slots (+2, dial-capped), character slots,
titles and flair, the pigeon (a cosmetic companion; it judges you
silently), episode blocks (new districts; the base block is free
forever), and the supporter pack (priced file on itch).

The **never list** (§7.2) is acceptance-tested per release: cash, stats,
food, safety, sleep quality, respect, rep, paint, print costs — nothing
that touches survival or status may be sold, gifted as a promotion, or
bundled. A release that adds a SKU outside §7.1 fails review
automatically. There is **no in-game storefront screen** (§7.3):
purchase happens on itch / the game's site, entitlements land as ledger
entries (§7.4), and the world does the showing — outfits and skins are
seen on ghosts, stains, and sleepers in other players' worlds. The shop
window is the haunting. Package units: U-111..U-115 (WO-23), U-112.

## Done right

- **CS2's plain ledger** is the estate's chosen pattern (RFC C5): the
  largest cosmetic economy in gaming runs on power-neutral items and a
  boring central ledger — no chain, no token, and the items' value comes
  from being *seen*, which is exactly §7.3's bet. (Its speculative
  secondary market and case-gambling adjacency are the part we refuse:
  no storefront crypto, no marketed scarcity — scarcity claims here are
  arithmetic from a signed ledger, C4, not a marketplace.)
- **Path of Exile** proved a cosmetic-only shop can fund a game for a
  decade when the base game is generous and the cosmetics are pure
  identity — stash tabs as the one convenience everyone accepts, the
  direct ancestor of our locker-slot SKU.
- **Hotline Miami** is the control group: it sold nothing, ever, and its
  masks — earned by score and exploration — are still iconic. Proof that
  cosmetic *desire* is created by play, not by a store page. Our shop
  only works if the haunting makes people want the golden stain before
  they ever see a price.

## Done wrong

- **Diablo Immortal**: the canonical collapse — "cosmetics" wrapped
  around paid power (gems, crests, progression) until the word cosmetic
  itself became a lie players could smell. In a game about being broke,
  purchasable survival is that lie at maximum volume (C2's rationale,
  in the principal's words: this audience detects lies at range).
- **Battlefront II (2017)**: progression in the loot crate made every
  match an advertisement for spending, and the backlash cost more than
  the crates ever earned. The mechanism to refuse is specific: anything
  that makes a non-payer *lose to* a payer.
- **Convenience creep**: the slow version of the same failure — one
  "harmless" paid slot, then paid storage weight, then paid stamina —
  each step defensible, the sum a paywall around survival. The never
  list exists because creep is a slope, not a decision: §7.2 makes the
  boundary a test, not a vibe.

## The golden standard

**EV Nova:** one price, whole game, and a plug-in architecture that gave
the content away — total conversions bigger than the base game, free,
for years. Nova's economy of generosity built a community that bought
everything Ambrosia shipped afterward. SkidZ's version: the base block
is free forever, episodes are the paid expansions, and player papers /
paint / federation blocks are the plug-ins — the catalogue grows by
giving surfaces away and selling only identity inside them.

**Hotline Miami:** masks are *earned in the verbs of the game* — clear
the floor, score the grade, find the mask. The lesson applied to a shop
that does take money: every SKU must also exist as an *earned* fantasy.
Outfits render on ghosts whether bought or found; the pigeon judges
everyone equally. The moment a paid item reads as "the real version" of
an earned one, the shop has started selling power over the player's
self-image — the one power C2 cares most about.

## Suite it proves (or breaks)

**proof-ledger entitlements + Wreck's governor.** §7.4 makes every
entitlement a ledger entry keyed to the account, verified server-side
against itch purchase records; refunds revoke the entry, never the
earned world. That's proof-ledger running the estate's first real
revenue path — if entitlement verification can be forged, replayed, or
double-redeemed, it breaks in the one place money touches the system.
The governor carries the other half: shop transaction validation
(U-115) and the never list as an executable acceptance test — every
proposed SKU is a state transition the governor must refuse if it
touches survival or status. This is the Wreck thesis ("merge proven
state transitions") applied to monetisation itself: the shop is where
the estate proves its governance machinery can say *no* to revenue,
automatically, in public, every release. It also stress-tests the
Cloudflare monetisation rails the estate pitched in Nov 2026 — the game
is the first live tenant of the per-call/sell-through infrastructure.

## Implementation plan

1. **Catalog as data** — SKU catalog in `client/js/v1-data-registry.js`
   (U-113), every entry tagged `cosmetic` or `convenience` with the
   §7.1 clause it ships under; any entry without a clause fails the
   build's never-list check.
2. **Entitlement application** — purchases verified server-side (itch
   API), entitlement entries applied to account state in
   `client/js/main.js`; offline play uses the last verified entitlement
   snapshot (U-114 offline behaviour), never a client claim.
3. **Transaction validation** — `client/js/v1-economy.js` routes every
   shop-adjacent transition (locker slot grant U-112, inventory slots,
   character slots) through the same governor-checked path as in-world
   economy transitions (U-115); refunds revoke grants, not world state.
4. **Display without a storefront** — outfit/phantom-skin rendering on
   the player, ghosts, stains, and sleepers via `client/js/player.js`
   and the F18 render path; ownership visible in the notebook/select
   screens (`client/js/select.js`, `client/js/ui.js` shop/entitlement
   rendering U-111). No purchase UI exists in the client at all.

Units: U-111 (shop/entitlement rendering), U-112 (locker slot purchase
system), U-113 (cosmetic catalog data), U-114 (offline entitlement
behaviour), U-115 (shop transaction validation).

**Acceptance test:** the never-list gate runs as an automated check —
inject a test SKU tagged as selling cash and one selling sleep quality;
both must fail validation and be unlistable, while all §7.1 launch SKUs
pass; then redeem a real test entitlement, verify the locker gains
exactly +4 slots from the ledger entry, refund it, and verify the slots
revoke while locker *contents* and earned world state are untouched.
