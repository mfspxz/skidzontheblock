// Headless acceptance test — WEED SUPPLY: THE FOURTH PRODUCT
// GETS A SOURCE (diagnosed in receipts/BUNDLE-REFRESH8.md §1:
// the dealt-queue seed search in integration_closure had to
// SKIP weed heads — 'weed' had no supply path into holdings:
// dealer asks quote the benchmark good only, the catalog
// conversion dealt side/down/rock only, stalls stocked Green
// Label/Black Market, Eli/Tina's books carry no weed).
//
// The fiction's ruling (dialogue-street.json dlg-116, tribe
// side): "Weed is a luxury... The tribes do not move
// luxuries. Luxuries move themselves, at prices that would
// make a landlord blush." No grower, garden, or tribe source
// is named anywhere in the bible or the bank — so the source
// is the blanket itself: Jo's Bag Exchange (bag-main-03)
// stocks weed ×3 at exactly the catalog prices ($10/$6,
// v1-economy.js), finite data-dealt stock in merch-block.json
// with a registry line, like every other stall ware.
//
// Proves, end to end:
//   - the source is singular and honest: one stall, catalog
//     prices to the cent, the dealer benchmark ask untouched,
//     Eli/Tina's dealt books carry no weed;
//   - buy weed at the stall (purse exact) → the unit lands in
//     the jam inventory; the dealt stock drains 3→0 and the
//     next buy refuses 'sold-out' with nothing moved;
//   - the loop's own path carries it: the pool bridge
//     (main.js PRODUCT_ITEM_IDS names weed; the crossing is
//     receipted 'pool-bridge' in the book) → bagFromCatalog
//     converts the held unit to a DEALT weed bag, bag check
//     shown first (true grams, purity read);
//   - a buyer asking for weed is SERVED: the fold moves
//     (cash-handled = dollars × 100, DEALERS +10 / LAW −10),
//     the book pays the dealing price (CONFIG weedPrice
//     $100 × the faction multiplier — the blush margin);
//   - the bag check applies to weed like any product: a
//     parmesan weed bag reads fake-parmesan before the serve
//     and BURNS at handoff (DEALERS −30 / rep −10);
//   - the hot-shot rule never touches weed: a 400-seed sweep
//     deals zero fentanyl cuts and zero hot-shot risk, while
//     parmesan still deals (the tell economy is real).
// Run: node tools/weed_supply_test.mjs
import fs from 'node:fs';

// DOM stubs before the dynamic imports (the dial_sheet idiom).
globalThis.window = globalThis;
globalThis.document = {
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => ({ classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, style: {}, dataset: {}, children: [], textContent: '', innerHTML: '', addEventListener() {}, removeEventListener() {}, appendChild() {}, remove() {}, focus() {}, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }), setAttribute() {}, getAttribute: () => null, setPointerCapture() {} }),
  addEventListener() {}, body: { appendChild() {} },
};
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.fetch = async () => { throw new Error('offline in test'); };
globalThis.Image = class { constructor() { this.onload = null; this.onerror = null; } };

const { createDealing, dealBag, inspectBag } = await import('../client/js/systems/dealing.js');
const { Economy: JamEconomy } = await import('../client/js/systems/economy.js');
const { Economy, ITEMS } = await import('../client/js/v1-economy.js');
const { createGovernor } = await import('../client/js/systems/governor.js');
const { Dials } = await import('../client/js/systems/dials.js');
const { Trust } = await import('../client/js/systems/trust.js');
const { Merch } = await import('../client/js/v1-merch.js');

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.error('FAIL:', label); }
  else console.log('  ok', label);
}
function eq(a, b, label) { ok(a === b, `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`); }

const MERCH_DATA = JSON.parse(fs.readFileSync(new URL('../client/data/merch-block.json', import.meta.url), 'utf8'));
const REGISTRY = MERCH_DATA.registry;

function governorAtT2() {
  Dials.reset();
  const g = createGovernor();
  g.propose({ type: 'rep-grant', amount: 75, source: 'test' });
  g.propose({ type: 'cash-handled', amount: 1000, source: 'test' });
  g.propose({ type: 'promotion', toTier: 'T1' });
  g.propose({ type: 'faction-adjust', faction: 'DEALERS', delta: 25, source: 'test' });
  g.propose({ type: 'promotion', toTier: 'T2' });
  return g;
}

function freshDealing(governor, jamSeed) {
  Economy.init({ cash: 200, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor, economy: Economy, jamEconomy: JamEconomy, streetTax: REGISTRY.streetTax });
  dealing.initJam(jamSeed, 1);
  return dealing;
}

function seedFor(product, purity) {
  for (let i = 0; i < 2000; i += 1) {
    if (dealBag(`bag-seed-${i}`, product, 1).purity === purity) return `bag-seed-${i}`;
  }
  return null;
}

// ------------------------------------------------------------------ the source
console.log('— the source: one stall, catalog prices, nobody else carries it —');
{
  const stockists = MERCH_DATA.stalls.filter((s) => s.inventory.some((i) => i.itemId === 'weed'));
  eq(stockists.length, 1, 'exactly one stall stocks weed');
  eq(stockists[0].id, 'bag-main-03', "the source is Jo's Bag Exchange (bag-main-03) — the blanket, not a tribe");
  const line = stockists[0].inventory.find((i) => i.itemId === 'weed');
  eq(line.stock, 3, 'the dealt stock is finite: ×3');
  eq(line.buyPrice, ITEMS.weed.buyPrice, 'stall buy price == catalog buyPrice ($10), to the cent');
  eq(line.sellPrice, ITEMS.weed.sellPrice, 'stall sell price == catalog sellPrice ($6), to the cent');
  const reg = REGISTRY.lines.find((l) => l.itemId === 'weed');
  ok(reg && reg.resolvesTo === 'catalog', 'the registry carries weed as a catalog line');
  eq(REGISTRY.benchmarkGood, 'black_market', 'the dealer ask still quotes the benchmark good — no weed ask was invented');
  const eli = MERCH_DATA.vendorCycles.find((c) => c.identityId === 'eli_2018');
  const tina = MERCH_DATA.vendorCycles.find((c) => c.identityId === 'tina_2010');
  ok(!eli.goods.some((g) => g.itemId === 'weed') && tina.merch !== 'weed',
    "Eli's train slot and Tina's circuit carry no weed — one source, in the fiction's grain");
}

// ------------------------------------------------------------------ stall buy + drain
console.log('— buy at the stall: purse exact, stock drains, zero refuses honestly —');
const jamState = { cash: 100, inventory: {}, x: 0, y: 0 };
{
  const ctx = {
    getState: () => jamState, now: () => 0,
    changeCash: (d) => { jamState.cash += d; },
  };
  Merch.init(ctx, MERCH_DATA);
  const stall = Merch.getDebug().stalls.find((s) => s.id === 'bag-main-03');
  jamState.x = stall.x; jamState.y = stall.y;
  const stockOf = () => Merch.getDebug().stalls.find((s) => s.id === 'bag-main-03')
    .inventory.find((i) => i.itemId === 'weed').stock;
  eq(stockOf(), 3, 'the stall opens with the dealt ×3');
  const bought = Merch.buy('bag-main-03', 'weed');
  eq(bought.ok, true, 'weed buys through the ordinary stall path');
  eq(jamState.cash, 90, 'the purse moved exactly the catalog $10');
  eq(jamState.inventory.weed, 1, 'the unit is in the jam inventory (the stall pool)');
  eq(stockOf(), 2, 'the dealt stock drained by the sale');
  Merch.buy('bag-main-03', 'weed');
  Merch.buy('bag-main-03', 'weed');
  eq(stockOf(), 0, 'three sales drain the dealt stock to zero');
  eq(jamState.inventory.weed, 3, 'all three units are held — no oversell, no phantom stock');
  const dry = Merch.buy('bag-main-03', 'weed');
  eq(dry.ok, false, 'the fourth buy refuses');
  eq(dry.reason, 'sold-out', "the refusal names the dealt stock: 'sold-out'");
  eq(jamState.cash, 70, 'the refusal moved no money');
  eq(jamState.inventory.weed, 3, 'the refusal held no unit');
  ok(Merch.verifySalesBook().ok, 'the stall sales book still verifies');
}

// ------------------------------------------------------------------ bridge → bag
console.log('— the loop path: pool bridge → economy book → dealt bag, check first —');
{
  // The wiring pin: the shipped loop's bridge list names weed.
  const mainSrc = fs.readFileSync(new URL('../client/js/main.js', import.meta.url), 'utf8');
  const ids = mainSrc.match(/const PRODUCT_ITEM_IDS = \[([^\]]*)\]/)[1];
  ok(ids.includes("'weed'"), "main.js PRODUCT_ITEM_IDS carries 'weed' — the bridge and the takings sweep include it");

  Economy.init({ cash: 200, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor: null, economy: Economy, jamEconomy: JamEconomy });
  // The bridge crossing, in main.js's own shape: jam-held
  // product units move into the book, receipted 'pool-bridge',
  // and the jam count zeroes — a unit in exactly one pool.
  const n = jamState.inventory.weed || 0;
  jamState.inventory.weed = 0;
  Economy.addItem('weed', n, 'pool-bridge', 'jam-inventory');
  eq(Economy.inventory.weed, 3, 'the bridged units are in the economy book');
  eq(jamState.inventory.weed, 0, 'the jam pool zeroed — the units exist in exactly one pool');
  ok(Economy.history.some((e) => e.reason === 'pool-bridge' && (e.itemChanges?.weed || 0) > 0),
    'the crossing is receipted in the book (reason pool-bridge, weed +3 in its item changes)');

  const seed = seedFor('weed', 'clean');
  ok(seed, 'found a clean weed conversion seed');
  const converted = dealing.bagFromCatalog('weed', seed);
  eq(converted.ok, true, 'a held weed unit converts — no longer not-product');
  eq(converted.bag.product, 'weed', 'weed converts to a WEED bag (identity-mapped, not a tribe product)');
  eq(converted.bag.purity, 'clean', 'the dealt bag is the seed\'s bag');
  eq(Economy.inventory.weed, 2, 'the catalog unit was consumed by the conversion');
  eq(converted.check.trueGrams, converted.bag.trueGrams, 'the bag check shows the true grams at conversion');
  eq(converted.check.purityRead, 'clean-read', 'the check reads the clean weed bag clean');
  eq(converted.check.hotShotRisk, false, 'no hot-shot risk on a weed bag — ever');
  const again = dealing.bagFromCatalog('weed', seedFor('weed', 'clean'));
  eq(again.ok, true, 'a second held unit converts too');
  dealing.bagFromCatalog('weed', 'x');
  const refused = dealing.bagFromCatalog('weed', 'x');
  eq(refused.ok, false, 'converting past holdings refuses');
  ok(dealing.verifyLedger().ok, 'the dealing ledger verifies');
}

// ------------------------------------------------------------------ serve a weed buyer
console.log('— a weed head is servable: buy → hold → serve → the fold moves —');
{
  let jamSeedUsed = null;
  for (let js = 0; js < 80 && jamSeedUsed === null; js += 1) {
    const probe = freshDealing(governorAtT2(), js);
    const q = probe.queue();
    if (q.length && q[0].product === 'weed') jamSeedUsed = js;
  }
  ok(jamSeedUsed !== null, 'found a dealt queue whose head buyer wants weed (the seed search no longer skips it)');
  const governor = governorAtT2();
  const dealing = freshDealing(governor, jamSeedUsed);
  eq(dealing.queue()[0].product, 'weed', 'the head order is weed');
  Economy.addItem('weed', 1, 'pool-bridge', 'jam-inventory');
  const converted = dealing.bagFromCatalog('weed', seedFor('weed', 'clean'));
  eq(converted.ok, true, 'the supplied unit converts to a held weed bag');
  const before = governor.totals();
  const cashBefore = Economy.cash;
  const sale = dealing.serveNext({});
  eq(sale.ok, true, 'the weed serve settles');
  eq(sale.outcome, 'served', 'outcome: served');
  eq(sale.dollars, Math.max(1, Math.round(100 * sale.multiplier)),
    'the price is the dealing dial: CONFIG weedPrice $100 × the faction multiplier (the landlord-blush margin)');
  const after = governor.totals();
  eq(after.cashHandled - before.cashHandled, sale.dollars * 100, 'governor cash-handled moved by the price, in cents');
  eq(after.meters.DEALERS - before.meters.DEALERS, 10, 'the dealing action fires: DEALERS +10');
  eq(after.meters.LAW - before.meters.LAW, -10, 'the dealing action fires: LAW −10');
  eq(Economy.cash - cashBefore, sale.dollars, 'the economy book paid the player the same dollars');
  eq(dealing.getHoldings().bags.length, 0, 'the served weed bag left holdings');
  ok(dealing.verifyLedger().ok, 'the dealing ledger verifies');
}

// ------------------------------------------------------------------ parmesan weed burns
console.log('— the bag check applies to weed like any product: parmesan burns —');
{
  let jamSeedUsed = null;
  for (let js = 0; js < 80 && jamSeedUsed === null; js += 1) {
    const probe = freshDealing(governorAtT2(), js);
    const q = probe.queue();
    if (q.length && q[0].product === 'weed') jamSeedUsed = js;
  }
  const governor = governorAtT2();
  const dealing = freshDealing(governor, jamSeedUsed);
  Economy.addItem('weed', 1, 'pool-bridge', 'jam-inventory');
  const converted = dealing.bagFromCatalog('weed', seedFor('weed', 'parmesan'));
  eq(converted.check.purityRead, 'fake-parmesan', 'the check TELLS the player the weed bag is fake before the serve');
  const before = governor.totals();
  const sale = dealing.serveNext({});
  eq(sale.outcome, 'burned', 'a parmesan weed bag at handoff burns the sale — same rule as every product');
  const after = governor.totals();
  eq(after.meters.DEALERS - before.meters.DEALERS, -30, 'the burn: DEALERS −30 (the locked dial)');
  eq(after.rep - before.rep, -10, 'the burn: rep −10 (the locked dial)');
  eq(Trust.knowsBurn(governor, 'DEALERS'), true, 'the account remembers the weed burn');
}

// ------------------------------------------------------------------ hot-shot sweep
console.log('— the 400-seed hot-shot sweep: weed is never cut —');
{
  let fentanyl = 0;
  let risk = 0;
  let parmesan = 0;
  let riskReads = 0;
  for (let i = 0; i < 400; i += 1) {
    const bag = dealBag(`sweep-${i}`, 'weed', 1);
    if (bag.purity === 'fentanyl-cut') fentanyl += 1;
    if (bag.hotShotRisk) risk += 1;
    if (bag.purity === 'parmesan') parmesan += 1;
    if (inspectBag(bag).purityRead === 'fentanyl-risk') riskReads += 1;
  }
  eq(fentanyl, 0, '400 weed deals: zero fentanyl cuts (the card is not in weed\'s bag)');
  eq(risk, 0, '400 weed deals: zero hot-shot risk flags');
  eq(riskReads, 0, '400 weed checks: zero fentanyl-risk reads');
  ok(parmesan > 0, `parmesan still deals in weed's bag (${parmesan}/400) — the tell economy is real for the luxury too`);
}

console.log(`\nweed_supply_test: ${checks - failures}/${checks} checks passed`);
if (failures) process.exit(1);
