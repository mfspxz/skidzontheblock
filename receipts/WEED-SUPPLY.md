# WEED SUPPLY — THE FOURTH PRODUCT GETS A SOURCE

Date: 2026-11-23 · Builder: Weed Supply Lane subagent · Status:
DONE (Units 1–5). Verification boundary: **TEST-VERIFIED**
(headless suites + the play-host byte proofs below; no human
playtest in this lane).

## The gap (reproduced before any fix)

'weed' is one of the four dealt products (side/down/rock/weed —
buyers ask for it, DEALING_DIALS prices its bag at the CONFIG
weedPrice $100, its purity bag is dealt) — but no supply path
into player holdings existed. receipts/BUNDLE-REFRESH8.md §1
named it from the staging side: integration_closure's §4b
seed search had to SKIP weed heads. Reproduced directly on
the pre-fix tree:

- `dealing.bagFromCatalog('weed', seed)` with a weed unit
  held in the economy book → `{ ok: false, code:
  'not-product' }` (DEALING_DIALS.catalogProducts mapped
  green_label/black_market only).
- merch-block.json: zero stalls stock weed; zero registry
  lines name it.
- main.js's pool bridge: `PRODUCT_ITEM_IDS =
  ['green_label', 'black_market']` — weed could not cross
  from the jam pool into the book even if held.
- Dealer asks quote the registry benchmark good only
  (black_market, npc.js dealerAsk); Eli's train slot (5×
  Black Market + 3× Snacks) and Tina's circuit (syringes)
  carry no weed.

## The fiction check — who sells greens on this block?

Read in full: docs/STORY-BIBLE.md, client/data/
dialogue-street.json, receipts/CLOSURE-DEALING-laneB.md.
**The fiction names no grower, no garden plot, and no
weed-selling NPC.** The one ruling the bank carries is
dlg-116 (tribe_side, nw_corner): *"Weed is a luxury and
acid is a rumour with a punchline. The tribes do not move
luxuries. Luxuries move themselves, at prices that would
make a landlord blush."* systems/effects.js agrees: weed is
"the rare luxury." So no tribe, no dealer ask, and no
train/circuit vendor book was extended — that would
contradict the only sentence the world speaks on the
subject.

**The call (named as this lane's, not the bible's):** the
luxury moves itself *on the blanket* — the blanket is where
everything on this block sells (dlg-001), and the stall
ware shape is the estate's proven catalog-product path
(Green Label / Black Market landed exactly this way,
Wave-3). The stockist is **Jo's Bag Exchange
(bag-main-03)** — the stall that already carries the
block's no-provenance goods ("Bags, phones, and absolutely
no provenance paperwork") beside its Green Label line.

## Unit 1 — the supply (commit 92ac978)

- **merch-block.json (data):** bag-main-03 stocks
  `{ itemId: 'weed', stock: 3, buyPrice: 10, sellPrice: 6 }`
  — finite, data-dealt like every stall line, at EXACTLY
  the v1-economy catalog prices for the existing 'weed'
  catalog item (buy $10 / sell $6, pinned to the cent by
  the suite). Plus the registry line the install validator
  requires: weed resolvesTo 'catalog', its note carrying
  the dlg-116 ruling.
- **systems/dealing.js:** `DEALING_DIALS.catalogProducts`
  gains `weed: 'weed'` — the catalog item IS the product,
  identity-mapped. A held unit now converts via
  bagFromCatalog to a dealt weed bag under the same
  dealBag/inspectBag machinery as every product: the bag
  check applies at conversion (true grams, tells, purity
  read), and weed's purity bag carries no fentanyl card
  (the hot-shot rule never touches it — unchanged dial,
  re-proven by sweep in Unit 2).
- **client/js/main.js:** `PRODUCT_ITEM_IDS` gains 'weed' —
  the pool bridge carries stall-bought weed from the jam
  inventory into the economy book (receipted 'pool-bridge'
  by the book), loopServe's boundary conversion can bag
  it, and the waves takings sweep (takenBy) now also
  sweeps held weed — carried illegals are carried illegals.
- **docs/DIAL-SHEET.md:** the DEALING_DIALS canonical
  snapshot + the catalogProducts row follow the dial
  (dial_sheet 146/146 in the gate below).

Chance doctrine: stock is dealt data (finite ×3 in the
file), prices are catalog dials, the bag is dealt at
conversion from its seed — nothing is rolled at purchase.

## Unit 2 — the proof suite (commit bcdb8dc)

NEW tools/weed_supply_test.mjs — **56/56**:

- Source singular + honest: exactly one stockist
  (bag-main-03), data prices == catalog to the cent,
  registry line present, benchmark ask untouched, Eli/Tina
  books carry no weed.
- Stall buy: purse moves exactly $10, unit lands in the
  jam inventory, stock drains 3→0 over three buys; the
  fourth refuses `reason: 'sold-out'` with no money and
  no unit moved; the stall sales book verifies.
- The loop path: bridge crossing in main.js's own shape
  (jam pool zeroes, book gains, 'pool-bridge' receipt with
  weed +3 in its item changes) + a wiring pin that
  PRODUCT_ITEM_IDS names 'weed'; bagFromCatalog converts
  (unit consumed), check shown first (trueGrams ==
  bag's, clean-read, hotShotRisk false); converting past
  holdings refuses.
- **A weed head is servable:** a dealt queue whose head
  buyer wants weed (the search §4b used to skip) is served
  end to end — dollars == $100 × faction multiplier
  (CONFIG weedPrice, the blush margin), governor
  cash-handled +10,000¢, DEALERS +10 / LAW −10, the book
  pays the same dollars, the bag leaves holdings, the
  dealing ledger verifies.
- Bag check parity: a parmesan weed bag reads
  'fake-parmesan' before the serve and BURNS at handoff —
  DEALERS −30 / rep −10, Trust.knowsBurn true.
- **400-seed hot-shot sweep:** 0 fentanyl cuts, 0
  hotShotRisk flags, 0 'fentanyl-risk' reads; parmesan
  dealt 75/400 (the tell economy is real for weed too).

## Unit 3 — the skip is gone (commit 8686dfa)

tools/integration_closure_test.mjs §4b: the `continue //
weed: no supply path` branch is replaced — a weed head is
supplied via `Book.buy('weed')` + `bagFromCatalog('weed',
…)` in the same staging idiom as side/down/rock, and the
staging comment now records the path. Suite: **21/21 on 3
consecutive runs** + 21/21 in the full gate at the real
hour.

## Unit 4 — regression manifest (commit dfc11c9)

tools/replay_regression.mjs: weed_supply_test listed with
a WEED-SUPPLY header note — **106 suites**. Full gate,
run once, exit 0: **106/106 suites, 4910/4910 checks, ALL
PASS** (up from Refresh 8's 105/105, 4852/4852; the delta
is exactly weed_supply's 56 + closure's §4b holding).
Named lines from that run, reported whole:

- `weed_supply_test.mjs` **PASS 56/56**
- `integration_closure_test.mjs` **PASS 21/21** (in the
  gate, at the real hour)
- `bundle_test.mjs` **PASS 63/63** · `dial_sheet_test.mjs`
  **PASS 146/146** · `dealing_supply_test.mjs` **PASS
  54/54** · `wave3_cast_stock_test.mjs` **PASS 40/40**
- `transit_live_test.mjs` **PASS 28/28, as-run.** This
  suite reads the live TransLink repeater; that is a
  statement about this run, not a standing guarantee
  about the live feed.

## Unit 5 — BUNDLE v9

- Assembly: `rm -rf dist && cp -a client/. dist/`, then
  `find dist -name '*.sig' -delete`, then the exclusion
  `rm -rf dist/.edge-v1-*` (a no-op — `find client -name
  '.edge-v1-*'` = 0, `find dist -name '*.sig'` = 0).
- **Build-Id: `skidz-bundle-v9-7babff43328a`**, assembled
  from HEAD **dfc11c9928167f703205617049c362e52eaace7e**
  (client/ clean at assembly — the only working-tree
  modifications were tools/rust/* and an untracked
  operator-kit/__pycache__/, neither a bundle input).
  Inventory hash
  7babff43328af86772ac22118321a206f769d7e622dd08fba10ff33aa4ab33ff
  (derivation stated byte-exact in dist/BUNDLE-MANIFEST.txt;
  inventory script kept at
  ~/workspace/skidz-bundle9-scratch/inventory.mjs).
- **238 content files, 47,639,312 bytes** (+ manifest: 239
  files on disk). Inventory-verified byte-identical to
  client/ minus *.sig/profiles (CLIENT_MATCH true).
- Grep proofs inside the bundle: weed stocked in
  dist/data/merch-block.json (inventory + registry lines);
  `weed: 'weed'` in dist/js/systems/dealing.js
  catalogProducts; `PRODUCT_ITEM_IDS = ['green_label',
  'black_market', 'weed']` in dist/js/main.js;
  `depotPayout(grossCents)` at dist/js/jobs.js (1 hit);
  `Math.min(10, state.cash)` absent from dist/js/v1.js;
  `go and meet yourself` in dist/js/main.js.
- Gates against the bundle/tree: **BOOT OK**;
  **bundle_test 63/63**; **integration_acceptance 10/10**;
  **integration_closure 21/21**; full gate above.

### Play-host swap — play.cutecity.cc now serves v9

- Deploy: `python3 ~/workspace/skidz-play-host/deploy.py
  --payload ~/workspace/skidzontheblock/dist` →
  DEPLOY_DONE; custom domain play.cutecity.cc re-asserted
  (binding b6f6dc739593129a3d53af2264d3c59a5824da58,
  enabled).
- verify.py: **VERIFY_OK** — `/` and `/index.html`
  identical after stripping the zone's CF beacon;
  `/js/main.js`, `/data/corners.json`,
  `/data/manual-index.json` byte-identical (sha256);
  exclusion check `/.edge-v1-test/Local State` → 404.
- Cache-busted decider: live `/BUNDLE-MANIFEST.txt`
  serves **Build-Id skidz-bundle-v9-7babff43328a**; a
  cache-busted fetch of /js/main.js returns sha256
  d77cbce0773143b696eb3f05a759ec0bd5dfdc0941dc2c6e3bb4fd66fe995593,
  byte-identical to dist/js/main.js on disk; a
  cache-busted fetch of /data/merch-block.json carries
  the weed stock line.
- Honest boundary: byte equality proves the served game
  IS bundle v9; the bundle's boot proof is bundle_test's
  63/63 above; no human playtest was done by this lane.

### Itch zip v9

- Path: ~/workspace/skidz-upload/skidz-current.zip
  (replaced the v8 zip).
- **27,534,445 bytes · sha256
  e4ce42ef88f3044326062a58949b5ea3a5beaf539d4c107903001ad12142103e**
- 239 file entries (the v9 dist files; 255 zip records
  including 16 directory entries), 47,643,812 bytes
  uncompressed, index.html at the zip root, zero *.sig
  entries, zero `.edge-v1-*` entries, CRC testzip clean,
  the zipped BUNDLE-MANIFEST.txt reads Build-Id
  skidz-bundle-v9-7babff43328a.
- Boundary: packaged and verified on disk only. Nothing
  was uploaded to itch.io; the upload remains the
  principal's Turnstile step, now carrying the v9 zip.

## Commits

- `92ac978` Unit 1 — supply data + conversion + bridge +
  dial sheet
- `bcdb8dc` Unit 2 — weed_supply_test 56/56
- `8686dfa` Unit 3 — integration_closure §4b weed branch
- `dfc11c9` Unit 4 — regression manifest (106 suites)
- This receipt's commit (Unit 5 record; dist/ itself is
  gitignored, the zip lives in ~/workspace/skidz-upload/)

All deliverables Ed25519-signed via `pl wsign` (manifest:
~/workspace/proof-ledger/signatures/manifest.jsonl).

## Chance doctrine

No randomness added or touched. The stock is finite dealt
data in merch-block.json; the conversion bag is dealt from
its seed by the existing dealBag; the serve, burn, and
sweep outcomes are the dealt contents read true.
