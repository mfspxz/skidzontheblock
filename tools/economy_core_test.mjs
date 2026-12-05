// Headless acceptance test — U-036 ECONOMY CORE + MERCH REGISTRY.
// Package test: "Buy a $5 bag of dope from a vendor on Hastings
// Main, verify cash balance drops by $5 and inventory gains 1x
// 'Green Label' (hash-sealed in v1-economy.js); resell for $7 to
// a dealer, confirm profit = $2 + 10% street tax (stored in
// merch-block.json zone tax rates)."
// Per the wave brief: the 10% street tax is registry DATA in
// this unit — stored, named, and proven NOT applied (the full
// $7 moves). Its application is U-039's line. Here: the package
// arithmetic on the real catalog, the hash-sealed economy
// history, the registry's catalog consistency, and the two
// books (economy history + merch sales book) proven consistent
// as a sealed pair over one shared pool.
// Run: node tools/economy_core_test.mjs

// --- DOM stubs (the merch_zones_test pattern) so v1-merch.js
// and its import chain load headless.
const gradStub = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    return typeof k === 'string' ? (() => {}) : undefined;
  },
  set: () => true,
});
const canvasStub = {
  width: 960, height: 540,
  getContext: () => ctxStub,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {},
  dataset: {},
  children: [],
  textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'economy-core-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

import fs from 'node:fs';

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.error('FAIL:', label); }
  else console.log('  ok', label);
}
const eq = (a, b, label) => ok(a === b, `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);

const { Economy, ITEMS } = await import(new URL('../client/js/v1-economy.js', import.meta.url));
const { Merch } = await import(new URL('../client/js/v1-merch.js', import.meta.url));

const DATA = JSON.parse(fs.readFileSync(new URL('../client/data/merch-block.json', import.meta.url), 'utf8'));
const registry = DATA.registry;

// ---------- the package arithmetic, on the real catalog ----------
console.log('U-036 package test: the $5 bag, the $7 resale, the $2 margin');
{
  Economy.init(null, { now: () => 1000 });
  eq(Economy.cash, 40, 'the economy opens at the standing $40');
  eq(ITEMS.green_label.buyPrice, 5, 'Green Label catalog buy price is the package $5');
  eq(ITEMS.green_label.sellPrice, 7, 'Green Label catalog sell price is the package $7');

  const bought = Economy.buy('green_label', 1, { source: 'vendor:hastings-main' });
  ok(bought.ok, 'the vendor buy settles');
  eq(Economy.cash, 35, 'cash drops by exactly $5 (40 -> 35)');
  eq(Economy.inventory.green_label, 1, 'inventory gains 1x Green Label');
  ok(typeof bought.transaction.seal === 'string' && bought.transaction.seal.length === 8,
    'the buy is hash-sealed in v1-economy.js (entry carries its seal)');

  const sold = Economy.sell('green_label', 1, { source: 'dealer:the-benches' });
  ok(sold.ok, 'the dealer resale settles');
  eq(sold.transaction.cashDelta, 7, 'the resale moves the FULL $7 — no tax deducted in U-036');
  eq(Economy.cash, 42, 'cash after the round trip is $42');
  eq(Economy.cash - 40, 2, 'profit = $2, the package margin, realized in cash');
  eq(Economy.inventory.green_label, 0, 'the bag is gone from inventory');

  const verdict = Economy.verifyHistory();
  ok(verdict.ok && verdict.checked === 2, 'the economy history seal chain verifies (2 entries)');
  const tampered = Economy.getHistory();
  tampered[0].cashDelta = -4;
  const bad = Economy.verifyHistory(tampered);
  ok(!bad.ok && bad.code === 'seal-mismatch' && bad.failId === tampered[0].id,
    'a tampered entry breaks the chain at that entry, named by id');
  const stripped = Economy.getHistory();
  delete stripped[1].seal;
  const unsealed = Economy.verifyHistory(stripped);
  ok(!unsealed.ok && unsealed.code === 'unsealed-entry', 'a seal-stripped entry reports unsealed, never passes silently');
}

// ---------- the street tax: stored data, not applied ----------
console.log('U-036 street tax: registry data (application is U-039, proven in street_tax_test)');
{
  eq(registry.streetTax.byZone.merch_block_south, 0.10, 'the 10% street tax is stored in merch-block.json zone tax rates');
  // U-036 stored the rate with applied:false and applied
  // nothing — that was this section's assertion then. U-039
  // has since applied it (accrual in trust.js, sealed into
  // the ledger; tools/street_tax_test.mjs is its proof), so
  // the registry now tells the new truth.
  eq(registry.streetTax.applied, true, 'the registry now says the tax IS applied — by U-039 (was false under U-036, superseded)');
  eq(registry.streetTax.appliedBy, 'U-039', 'the applying unit is named in the data: U-039');
  // The arithmetic above still foots: the sales in THIS
  // suite carry no tax record (no taxed ground is dealt
  // here), so the resale moved the full $7, cashDelta === 7,
  // and the round trip foots to $42. Taxed sales accrue a
  // debt in the ledger instead of skimming the settlement —
  // street_tax_test proves both halves.
}

// ---------- registry <-> catalog consistency ----------
console.log('U-036 registry: every block item carries one line; catalog claims are true');
{
  const lines = new Map(registry.lines.map((l) => [l.itemId, l]));
  const stallItems = new Set();
  for (const stall of DATA.stalls) for (const item of stall.inventory) stallItems.add(item.itemId);
  const vendorItems = new Set((DATA.vendorCycles || []).map((c) => c.merch));
  for (const id of [...stallItems, ...vendorItems]) {
    ok(lines.has(id), `registry carries a line for traded item '${id}'`);
  }
  eq(lines.size, registry.lines.length, 'registry lines are unique by itemId');
  for (const line of registry.lines) {
    if (line.resolvesTo === 'catalog') {
      ok(Boolean(ITEMS[line.itemId]), `line '${line.itemId}' claims catalog and the catalog carries it`);
    } else {
      ok(!ITEMS[line.itemId], `line '${line.itemId}' is named registry-only and the catalog does not carry it`);
    }
  }
  eq(lines.get('green_label').resolvesTo, 'catalog', 'Green Label resolves to the catalog');
  eq(lines.get('black_market').resolvesTo, 'catalog', 'Black Market resolves to the catalog');
  eq(ITEMS.black_market.buyPrice, 12, 'Black Market catalog price is the package $12');
  eq(lines.get('syringes').resolvesTo, 'registry-only', "Tina's line stays registry-only (U-034 ruling (c))");
  const refused = Economy.addItem('syringes', 1, 'vendor-cycle', 'vendor:tina_2010');
  ok(!refused.ok && refused.code === 'unknown-item', "the player economy still refuses 'syringes' — the vendor ledger is its record");
  eq(registry.benchmarkGood, 'black_market', 'the registry names its benchmark good');
}

// ---------- the two books, proven consistent as a sealed pair ----------
console.log('U-036 the pair: economy history + merch sales book over one shared pool');
{
  const shared = {
    cash: 100,
    inventory: Object.fromEntries(Object.keys(ITEMS).map((id) => [id, 0])),
    upgrades: Object.fromEntries(Object.keys(Economy.upgrades).map((id) => [id, 0])),
  };
  Economy.init(shared, { now: () => 2000 });
  const notes = [];
  const ctx = {
    getState: () => shared,
    changeCash: (d) => { shared.cash += d; },
    notify: (msg) => { notes.push(String(msg)); },
  };
  await Merch.init(ctx, JSON.parse(JSON.stringify(DATA)));

  let expected = 100;
  const foot = (label) => eq(shared.cash, expected, `cross-foot after ${label}: pool cash == opening + both books' deltas`);

  // Economy-path trade (catalog): buy a soup through the API.
  const e1 = Economy.buy('soup', 1, { source: 'encounter:vendor' });
  ok(e1.ok, 'economy-path buy settles');
  expected -= ITEMS.soup.buyPrice;
  foot('economy buy soup');

  // Stall-path trade (registry-only good): buy a blanket from Mira.
  const m1 = Merch.buy('blanket-main-01', 'blanket');
  ok(m1.ok, 'stall-path buy settles');
  expected -= m1.amount;
  foot('stall buy blanket');
  eq(shared.inventory.blanket, 1, 'the blanket is in the shared pool inventory');

  // Stall-path buyback of a catalog good at stall data prices:
  // sell the soup back to Mira's stall (her soup line: sell $2).
  const m2 = Merch.sell('blanket-main-01', 'soup');
  ok(m2.ok, 'stall-path buyback settles');
  expected += m2.amount;
  foot('stall buyback soup');

  // Economy-path resale (catalog): the Green Label round trip
  // through the API on the same pool.
  ok(Economy.buy('green_label', 1, { source: 'vendor:hastings-main' }).ok, 'economy buy Green Label settles');
  expected -= 5;
  foot('economy buy Green Label');
  ok(Economy.sell('green_label', 1, { source: 'dealer:the-benches' }).ok, 'economy sell Green Label settles');
  expected += 7;
  foot('economy sell Green Label');

  const econBook = Economy.getHistory();
  const merchBook = Merch.getDebug().salesBook();
  ok(Economy.verifyHistory().ok, 'economy book verifies under its seal chain');
  ok(merchBook.verify.ok && merchBook.verify.checked === 2, 'merch book verifies under its seal chain (2 stall trades)');
  eq(econBook.length, 3, 'the economy book holds exactly the 3 Economy-path trades');
  eq(merchBook.entries.length, 2, 'the merch book holds exactly the 2 stall-path trades');
  const econSum = econBook.reduce((s, e) => s + e.cashDelta, 0);
  const merchSum = merchBook.entries.reduce((s, e) => s + e.cashDelta, 0);
  eq(100 + econSum + merchSum, shared.cash, 'the two books jointly foot to the pool: disjoint, complementary, complete');
  ok(merchBook.entries.every((e) => typeof e.seal === 'string'), 'every merch entry is sealed');
  ok(merchBook.entries.find((e) => e.type === 'sale').cashDelta < 0
    && merchBook.entries.find((e) => e.type === 'buyback').cashDelta > 0,
    'merch cashDeltas are signed from the player side (sale pays out, buyback pays in)');
  const tamperedBook = merchBook.entries.map((e) => ({ ...e }));
  tamperedBook[0].unitPrice += 1;
  const badBook = Merch.verifySalesBook(tamperedBook, merchBook.baseSeal);
  ok(!badBook.ok && badBook.code === 'seal-mismatch' && badBook.failId === tamperedBook[0].id,
    'a tampered merch entry breaks its chain at that entry, named by id');
  ok(Merch.getDebug().verifySalesBook().ok, 'the live merch book itself still verifies');
}

console.log(`\nECONOMY CORE ${failures ? 'FAILED' : 'OK'}: ${checks} checks, ${failures} failures`);
process.exitCode = failures ? 1 : 0;
