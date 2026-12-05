# F28 — Signed ownership ledger

> Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; ACTUAL answering model: **poolside/laguna-xs-2.1**
> (router failover substitution — recorded, not hidden).
> Draft quality note: the router draft's frame (CS2 right, Axie
> wrong) was usable and is kept; its claim that Steam inventories
> are "cryptographically secured and publicly auditable" was not —
> Steam is centralized trust in Valve, which is precisely the
> difference this feature exists to close. Developed below from
> the grounded record.

## What it is

Ownership in SkidZ is a signature, not a token. Rare cosmetics,
locker contents, first-print papers, the good spray walls —
ownership of each is an entry in the game's own Ed25519-signed,
hash-chained public ledger: every entry names the item, the
owner's key, the previous entry's hash, and is signed with the
same WSIG key discipline that signs the estate's work products
(proof-ledger, key id d452a6b7bdefd1ac; the estate demo verified
sign + verify live, tools/estate-demo/RESULTS.md §1). Anyone
holding the published WSIG public key can verify any entry,
offline, forever. There is NO blockchain token, NO wallet, NO
marketplace cash-out, and no crypto on any storefront surface
(RFC-002 crypto doctrine; RFC-001 invariant). Items move
player-to-player as signed transfer entries appended to the
chain — the CS2 pattern (a ledger a community trusts because it
never lies) without CS2's landlord. The ledger is public
because THE BOOKS prints from it (F23): the RAG publishes
ownership transfers of note, and a forged claim is checkable by
any reader with the pubkey and thirty seconds. Cute and shitty
and working: the deed to your fishnet-cop cosmetic is a line of
JSON your grandma could verify and no exchange can delist.

## Done right

- **Counter-Strike skins (2013–)** — the pattern that works: a
  boring, consistent ledger (Valve's), scarcity from drop rules
  rather than financial engineering, items whose value is
  cosmetic and social. A decade of nine-figure volume on
  nothing but trust in the record. (Its failure mode — third-
  party gambling sites, the 2016 skin-gambling scandal — came
  from cash-out rails, which is why ours has none.)
- **EV Nova's pilot file** — see Golden standard: ownership as
  a local, inspectable save that no server can revoke.
- **Magic: The Gathering (paper, 1993–)** — the physical proof
  of the model: ownership is possession + community recognition
  of provenance; WotC runs no ledger at all and the secondary
  market still functions. A ledger only needs to be as strong
  as the community's ability to check it — ours is checkable
  by design.
- **Speedrun / fighting-game record culture** — leaderboards
  and titles owned purely as public, verifiable claims (input
  files, replays). Our bloodstain replays (F18) use the same
  trick: the proof is a hash-sealed log anyone can re-run.

## Done wrong

- **Axie Infinity (2021–2022)** — the full collapse, on the
  record: play-to-earn loops that were Ponzi-shaped (new buyer
  inflow paying old players), SLP inflation to zero, and the
  Ronin bridge hack (~$625M) — the ownership ledger itself
  robbed. Ownership designed as finance eats the game, then
  itself.
- **Diablo III real-money auction house (2012–2014)** — from
  inside a great studio: the moment drops became dollar-priced
  ledger entries, loot stopped being fun, drop rates bent
  toward the market, and Blizzard removed the whole system.
  Cash value corrupts drop design. Our cosmetics are never
  sold for power and never priced by us in real money (WO-23:
  cosmetics + convenience slots only, RFC-001 C2).
- **Ubisoft Quartz (2021)** — NFT cosmetics announced to
  immediate, measurable player revulsion and quietly wound
  down: the market research nobody needed. Players can smell
  a financial instrument wearing a game's skin.
- **The Sandbox / Decentraland land** — deeds to places nobody
  visits: ownership of nothing, verified beautifully. A ledger
  entry is worth what the underlying play is worth — which is
  why our ledger records things earned on an actual corner.

## The golden standard

**Escape Velocity Nova:** your empire — the përs you've
charmed, the fleet, the storylines completed — exists entirely
inside a pilot file on your machine, in a documented data
format the community could read, copy, and plug-in around. No
account, no server, no revocation vector; Ambrosia is gone and
the pilot files still work. That is the ownership guarantee to
match: SkidZ ledger entries verify against a published public
key with zero infrastructure, so the deeds outlive Cute City
exactly the way pilot files outlived their publisher.
**Hotline Miami:** Miami's masks are the purest cosmetic
ownership in the canon — earned by performance (grades unlock
masks), each changing how you play, none tradable, none
purchasable, all the more coveted for it. The Miami rule for
our catalog: an item's ledger entry should record an ACT
(found, earned, printed, survived) before it records an owner.
Provenance is the flex; possession is paperwork.

## Suite it proves (or breaks)

**The proof-ledger** — pl wsign, the WSIG key, and the
hash-chained signature manifest get their first PUBLIC,
third-party verification workload: strangers checking game
deeds with the published pubkey, at volumes the estate's
internal signing never reaches, against adversaries motivated
to forge (a forged Block Royalty deed is worth griefing for).
Chain integrity, canonical-JSON hashing, and manifest behaviour
under thousands of appends all get stress-tested in the open.
If the proof-ledger's verification story has a crack, F28 is
where the whole internet gets to find it — which is the
strongest argument for shipping it: a ledger only the estate
verifies is a diary, not a proof system.

## Implementation plan

1. New `client/js/systems/ledger.js` — entry format (item id,
   kind, act, owner key, prev_hash, timestamp, sig), append +
   verify in canonical JSON, mirroring the estate-demo envelope
   discipline (sha256 over canonical JSON, wsign-compatible).
2. `client/js/systems/trust.js` (stub → real) — the shop's
   transaction validation (U-115) reads/writes ledger entries;
   locker contents (U-112) and the cosmetic catalog (U-113)
   resolve ownership through the ledger, never through a
   server response.
3. `client/js/rag.js` + papers (U-101..U-105) — first-print
   papers are ledger items (print run = entries); THE BOOKS
   column (F23) aggregates transfers from the public chain.
4. Verification surface: an in-game "check the deed" panel that
   verifies any entry against the embedded published WSIG
   public key, offline; the same check documented in the
   SupDox manual so players can do it outside the game.
5. Package units: U-111..U-115 (WO-23 shop: U-112 locker slots,
   U-113 cosmetic catalog, U-114 offline path, U-115
   transaction validation), U-109 (WO-22 persistent artifact
   logging), U-103 (WO-21 paper/box economy).

Acceptance test: earn a cosmetic in offline play → a signed
ledger entry exists locally with correct prev_hash chaining.
Verify it two ways: the in-game panel (embedded pubkey) and
`pl wsign op=verify` against the estate manifest discipline —
both pass. Flip one byte in the entry's payload: both
verifications FAIL and the game refuses the item's ownership
claim while leaving the rest of the chain readable. Grep gate:
no `token`, `wallet`, or chain-bridge code exists anywhere in
client/js (the doctrine is enforced by absence).
