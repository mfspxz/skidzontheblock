// Headless acceptance test — CLOSURE LANE B: SUPPLY.
// The audit's §3/§5: product existed as prices with no path
// into the player's hands. Proves the paths now close:
//   - the encounter runner consumes a dealer's dealt ask
//     (ctx.buyProduct): the product good lands in the
//     economy book at the ask price; a dealer with no ask
//     refuses by name; the default phone negotiation is
//     untouched by the new branch;
//   - dealing.js's offer flow: inspect a dealer's bag
//     BEFORE committing (the check is shown first), walk
//     away with nothing moved, or trust and hold the dealt
//     bag — a trusted parmesan bag is the player's problem
//     now, by the doctrine's design;
//   - stall-bought catalog goods convert to dealt bags;
//   - Eli sells Black Market + Snacks off his dealt train
//     stock (trainVendorStockAt), refuses past the dealt
//     stock, and snacks never enter the player catalog
//     (ruling (c));
//   - Tina sells syringes off her dealt circuit stock at
//     the DEALING_DIALS price, into dealing holdings —
//     syringes stay out of the catalog entirely;
//   - the merch stalls stock Green Label + Black Market
//     for real (install-time, keyed by stall id), buyable
//     through the ordinary Merch path.
// Run: node tools/dealing_supply_test.mjs
import fs from 'node:fs';

// DOM stubs before the dynamic imports (the jam engine's
// chain touches document at import — the dial_sheet idiom).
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

const { createDealing, dealBag } = await import('../client/js/systems/dealing.js');
const { Economy: JamEconomy } = await import('../client/js/systems/economy.js');
const { Economy, ITEMS } = await import('../client/js/v1-economy.js');
const { createEncounterRunner } = await import('../client/js/minigames.js');
const { createGovernor } = await import('../client/js/systems/governor.js');
const { createNpcExchange } = await import('../client/js/npc-exchange.js');
const { NPC_IDENTITIES, vendorStateAt } = await import('../client/js/npc.js');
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
const eli = NPC_IDENTITIES.find((i) => i.id === 'eli_2018');
const tina = NPC_IDENTITIES.find((i) => i.id === 'tina_2010');

// ------------------------------------------------------------------ encounter ask
console.log('— the encounter consumes the dealer ask —');
{
  Economy.init({ cash: 100, inventory: {}, upgrades: {} });
  const governor = createGovernor();
  const runner = createEncounterRunner({ governor, exchange: createNpcExchange({ governor }), economy: Economy });
  const dealer = {
    id: 'dealer-test', npcId: 'dealer-test', name: 'Vic', kind: 'negotiate', type: 'dealer',
    x: 0, y: 0, zoneId: 'merch_block_south', askItem: 'black_market', askPrice: 9, askCatalog: 12, askBlanket: true,
  };
  const bought = runner.interact(dealer, { buyProduct: true, hour: 12 });
  eq(bought.outcome, 'product-bought', 'buyProduct settles the ask');
  eq(Economy.inventory.black_market, 1, 'the product good is in the economy book');
  eq(Economy.cash, 91, 'the ask price ($9 blanket terms) is what moved');
  ok(bought.because.some((b) => b.includes('dealer ask')), 'the ask is receipted in the because chain');
  const bare = { ...dealer, askItem: null, askPrice: null };
  const noAsk = runner.interact(bare, { buyProduct: true, hour: 12 });
  eq(noAsk.outcome, 'no-ask', 'a dealer with no ask refuses by name');
  eq(Economy.cash, 91, 'no money moved on the refusal');
  const phone = runner.interact(dealer, { take: true, hour: 12 });
  // The phone purchase settles through the untouched path.
  // (The outcome label reads 'deal-closed' for a dealer with
  // no roster line — the runner's pre-existing naming when
  // the exchange serves no line; the purchase itself is the
  // behaviour the new branch must not disturb.)
  eq(phone.purchase.ok, true, 'the default negotiation still settles the phone purchase (branch is additive)');
  eq(Economy.inventory.phone, 1, 'the phone landed in the book');
  ok(phone.because.some((b) => b.includes('bag check')), 'the phone path keeps its jam bag-check line');
}

// ------------------------------------------------------------------ offer flow
console.log('— inspect first, then trust or walk —');
{
  Economy.init({ cash: 100, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor: null, economy: Economy, jamEconomy: JamEconomy });
  const npc = { name: 'Vic', askItem: 'green_label', askPrice: 5, askCatalog: 5, askBlanket: false };
  const offer = dealing.inspectDealerOffer(npc, 'offer-1');
  eq(offer.ok, true, 'the offer inspects');
  eq(offer.bag.product, 'side', 'green_label deals a side bag');
  eq(offer.check.trueGrams, offer.bag.trueGrams, 'the check shows the true weight before commit');
  const walked = dealing.commitDealerBuy(npc, 'offer-1', { trust: false });
  eq(walked.outcome, 'walked', 'walking is a real outcome');
  eq(Economy.cash, 100, 'walking moved no money');
  eq(dealing.getHoldings().bags.length, 0, 'walking held no bag');
  const trusted = dealing.commitDealerBuy(npc, 'offer-1', { trust: true });
  eq(trusted.ok, true, 'trusting commits');
  eq(Economy.cash, 95, 'the ask price moved on commit');
  eq(Economy.inventory.green_label, 1, 'the catalog good settled in the book');
  eq(dealing.getHoldings().bags.length, 1, 'the dealt bag is held');
  eq(dealing.getHoldings().bags[0].purity, offer.bag.purity, 'the committed bag IS the inspected bag (same seed)');
}
{
  // A trusted parmesan bag: find a black_market seed whose
  // dealt bag is parmesan, buy it, and hold the problem.
  Economy.init({ cash: 100, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor: null, economy: Economy, jamEconomy: JamEconomy });
  const npc = { name: 'Moss', askItem: 'black_market', askPrice: 12, askCatalog: 12, askBlanket: false };
  let seed = null;
  for (let i = 0; i < 2000 && !seed; i += 1) {
    const offer = dealing.inspectDealerOffer(npc, `parm-${i}`);
    if (offer.bag.purity === 'parmesan') seed = `parm-${i}`;
  }
  ok(seed, 'found a parmesan dealer seed');
  const offer = dealing.inspectDealerOffer(npc, seed);
  eq(offer.check.purityRead, 'fake-parmesan', 'the check TELLS the player it is fake before commit');
  const bought = dealing.commitDealerBuy(npc, seed, { trust: true });
  eq(bought.ok, true, 'trusting a known fake still commits — the doctrine leaves the choice to the player');
  eq(dealing.getHoldings().bags[0].purity, 'parmesan', 'the fake sits in holdings (resale risk is the player\'s)');
}

// ------------------------------------------------------------------ catalog → bag
console.log('— stall goods become dealt bags —');
{
  Economy.init({ cash: 100, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor: null, economy: Economy, jamEconomy: JamEconomy });
  Economy.buy('green_label', 1, {});
  const converted = dealing.bagFromCatalog('green_label', 'conv-1');
  eq(converted.ok, true, 'a held green_label converts');
  eq(converted.bag.product, 'side', 'green_label deals side');
  eq(Economy.inventory.green_label || 0, 0, 'the catalog unit was consumed');
  const refused = dealing.bagFromCatalog('green_label', 'conv-2');
  eq(refused.ok, false, 'converting what you do not hold refuses');
  eq(dealing.bagFromCatalog('soup', 'conv-3').code, 'not-product', 'soup is not a product good');
}

// ------------------------------------------------------------------ Eli
console.log('— Eli sells from his dealt train stock —');
{
  Economy.init({ cash: 200, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor: null, economy: Economy, jamEconomy: JamEconomy });
  const arrivals = [600];
  const state = vendorStateAt(eli, 660, {}, -1, MERCH_DATA, { arrivals });
  ok(state.vendor && state.vendor.stock, 'Eli carries his train stock fold');
  // The arrival refilled him to par (5); his own circuit
  // then sold from the stock at its selling stops — the
  // dealt availability is whatever his fold says it is.
  const dealtBM = state.vendor.goods.find((g) => g.itemId === 'black_market').held;
  eq(dealtBM, state.vendor.stock.held.black_market, 'the goods list mirrors the stock fold');
  ok(dealtBM > 0, `the arrival stocked him (dealt availability ${dealtBM} after his own cycle's sales)`);
  const buy = dealing.buyFromVendor(state, 'black_market');
  eq(buy.ok, true, 'Eli sells a Black Market');
  eq(buy.price, 12, 'at the record price $12');
  eq(Economy.inventory.black_market, 1, 'the catalog good settled');
  eq(buy.remaining, dealtBM - 1, 'the purchase book counts down the dealt stock');
  const snack = dealing.buyFromVendor(state, 'snacks');
  eq(snack.ok, true, 'Eli sells snacks');
  eq(dealing.getHoldings().goods.snacks, 1, 'snacks ride in dealing holdings');
  eq(Economy.inventory.snacks, undefined, 'snacks never enter the player catalog (ruling (c))');
  // Drain the rest, then the dealt stock refuses.
  for (let i = 0; i < dealtBM - 1; i += 1) dealing.buyFromVendor(state, 'black_market');
  const dry = dealing.buyFromVendor(state, 'black_market');
  eq(dry.ok, false, 'past the dealt stock, Eli is sold out');
  eq(dry.code, 'sold-out', 'the refusal names the dealt stock, not a roll');
  eq(Economy.inventory.black_market, dealtBM, 'exactly the dealt stock was sold — no oversell');
}

// ------------------------------------------------------------------ Tina
console.log('— Tina sells syringes off her circuit stock —');
{
  Economy.init({ cash: 100, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor: null, economy: Economy, jamEconomy: JamEconomy });
  const state = vendorStateAt(tina, 60, {}, -1, MERCH_DATA, {});
  const dealt = (state.vendor.stock.crate || 0) + (state.vendor.stock.held || 0);
  ok(dealt > 0, `Tina's dealt stock is on her at minute 60 (${dealt})`);
  eq(ITEMS.syringes, undefined, 'syringes are not a catalog item (ruling (c) stands)');
  const buy = dealing.buyFromVendor(state, 'syringes');
  eq(buy.ok, true, 'Tina sells a syringe pack');
  eq(buy.price, dealing.dials.vendorPrices.syringes, 'at the DEALING_DIALS vendor price');
  eq(dealing.getHoldings().goods.syringes, 1, 'the pack rides in dealing holdings');
  eq(Economy.cash, 100 - buy.price, 'cash settled without touching the catalog');
}

// ------------------------------------------------------------------ stalls
console.log('— the stalls stock product for real —');
{
  const state = { cash: 100, inventory: {}, x: 0, y: 0 };
  const ctx = {
    getState: () => state, now: () => 0,
    changeCash: (d) => { state.cash += d; },
  };
  Merch.init(ctx, MERCH_DATA);
  const debug = Merch.getDebug();
  const bag03 = debug.stalls.find((s) => s.id === 'bag-main-03');
  const pender09 = debug.stalls.find((s) => s.id === 'bag-main-pender-09');
  ok(bag03.inventory.some((i) => i.itemId === 'green_label' && i.stock === 6), 'bag-main-03 stocks Green Label ×6');
  ok(pender09.inventory.some((i) => i.itemId === 'black_market' && i.stock === 3), 'bag-main-pender-09 stocks Black Market ×3');
  state.x = bag03.x; state.y = bag03.y;
  const bought = Merch.buy('bag-main-03', 'green_label');
  eq(bought.ok, true, 'Green Label buys through the ordinary stall path');
  eq(state.cash, 95, 'at the catalog $5');
  eq(state.inventory.green_label, 1, 'the good is in the jam inventory (the stall pool — the economy-book conversion path serves encounter/vendor buys; the pool bridge is a named seam in the receipt)');
  ok(Merch.verifySalesBook().ok, 'the stall sales book still verifies');
}

console.log(`\ndealing_supply_test: ${checks - failures}/${checks} checks passed`);
if (failures) process.exit(1);
