// Headless acceptance test — U-038 MERCH BLANKET ZONES +
// DYNAMIC PRICING (closure of the package line on evidence).
// Package test: "Stand on the south Hastings Main alley;
// prices for 'Black Market' drop to $9 (50% discount) due to
// zone corners.json 'merch_blanket' flag. Move to Pender
// Street east side: prices reset to $12. Verify dealer NPCs
// adjust their ask_price dynamically via v1-merch.js zone
// checks."
// The package's "(50% discount)" contradicts its own numbers
// ($12 -> $9 is 25% off); the NUMBERS are the test, and the
// registry carries buyDiscount 0.25 (U-036). The 'merch_blanket
// flag' is the corners record's merch-blanket zone kind. Here:
// (a) the blanket case through v1-merch.js's zone check
// (zoneGoodPrice) against the real zones, including a real
// open-street point on Pender's east side; (b) dealer bodies
// from the real spawner carrying askPrice by the ground they
// stand on, pinned equal to the zone check in every zone
// where dealers stand.
// Run: node tools/blanket_pricing_test.mjs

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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'blanket-pricing-test', maxTouchPoints: 0 }, configurable: true });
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

const { Merch } = await import(new URL('../client/js/v1-merch.js', import.meta.url));
const { zoneAt, zoneById } = await import(new URL('../client/js/v1-corners.js', import.meta.url));
const { Map } = await import(new URL('../client/js/map.js', import.meta.url));
const { ITEMS, blanketPriceFor } = await import(new URL('../client/js/v1-economy.js', import.meta.url));
const { dealCast, createZoneSpawner } = await import(new URL('../client/js/npc.js', import.meta.url));

const DATA = JSON.parse(fs.readFileSync(new URL('../client/data/merch-block.json', import.meta.url), 'utf8'));
const state = { cash: 100, inventory: {} };
await Merch.init({
  getState: () => state,
  changeCash: (d) => { state.cash += d; },
  notify: () => {},
}, JSON.parse(JSON.stringify(DATA)));

// ---------- (a) the blanket case, through the zone check ----------
console.log('U-038 (a): Black Market by ground — $9 on the blanket, $12 off it');
{
  const blanket = Merch.zoneGoodPrice('black_market', 'merch_block_south');
  eq(blanket.catalog, 12, 'catalog ask for Black Market is $12');
  eq(blanket.price, 9, 'on merch_block_south the price drops to the package $9');
  eq(blanket.blanket, true, 'the blanket terms are what priced it');
  eq(blanket.discount, 0.25, 'the discount is the registry 0.25 (the numbers, not the package’s “50%” prose)');
  eq(blanket.kind, 'merch-blanket', 'the ground is the corners record’s merch-blanket kind — the package’s merch_blanket flag');

  const open = Merch.zoneGoodPrice('black_market', null);
  eq(open.price, 12, 'on open street the price resets to the $12 catalog');
  eq(open.blanket, false, 'no blanket terms on open street');

  // A real point on Pender's east side: on the Pender
  // centreline east of Main — outside every zone.
  const pender = Map.streets.find((s) => s.name === 'Pender Street');
  const main = Map.crossStreets.find((s) => s.name === 'Main Street');
  ok(Boolean(pender && main), 'the playable map carries Pender and Main');
  const px = main.centerX + 220;
  // 1 m south of the centreline (32 px at the life-size frame):
  // the centreline itself (y 139639.8) now sits 0.19 px inside
  // merch_block_main_east's south edge (poly maxY 139640), so the
  // probe stands on the blanket strip, not the open street. The
  // move is the world-scale receipt's prescription; 1 m south is
  // still on Pender's roadway. (receipts/SMALL-REMAINDERS-V13.md)
  const py = pender.centerY + 32;
  eq(zoneAt(px, py), null, `the point (${px}, ${py}) on Pender east of Main stands in no zone`);
  eq(Merch.zoneGoodPrice('black_market', zoneAt(px, py)?.id ?? null).price, 12,
    'standing there, Black Market prices at $12 — the package’s Pender reset');

  // A real point on the blanket itself.
  const south = zoneById('merch_block_south');
  eq(zoneAt(south.centroid.x, south.centroid.y)?.id, 'merch_block_south', 'the blanket centroid stands in merch_block_south');
  eq(Merch.zoneGoodPrice('black_market', zoneAt(south.centroid.x, south.centroid.y).id).price, 9,
    'standing on the blanket, Black Market prices at $9');

  // The Main-east strip is ALSO merch-blanket ground (its own
  // zone, same kind): the discount follows the kind, and the
  // package's reset is the open street at Pender, not this
  // strip — named here so the reading is on record.
  const east = Merch.zoneGoodPrice('black_market', 'merch_block_main_east');
  eq(east.price, 9, 'merch_block_main_east is merch-blanket ground too: $9');
  eq(east.kind, 'merch-blanket', 'same kind, same terms');

  // The terms are scoped to the benchmark good: other goods
  // price at catalog even on the blanket.
  eq(Merch.zoneGoodPrice('green_label', 'merch_block_south').price, 5,
    'Green Label on the blanket still prices at its $5 catalog (terms name their goods)');
  eq(Merch.zoneGoodPrice('soup', 'benches_south').price, 3, 'soup on the benches prices at catalog $3');
  eq(Merch.zoneGoodPrice('not-a-good', 'merch_block_south'), null, 'an unknown good prices as null, never invented');
}

// ---------- (b) dealer ask_price, on the body, by the ground ----------
console.log('U-038 (b): dealer bodies carry the ask for the ground they stand on');
{
  const benches = dealCast(zoneById('benches_south'), 20);
  const benchDealers = benches.filter((s) => s.type === 'dealer');
  ok(benchDealers.length >= 1, 'dealers stand on the benches at 20:00');
  ok(benchDealers.every((s) => s.askItem === 'black_market' && s.askPrice === 12 && s.askBlanket === false),
    'on the benches the ask is the $12 catalog (no blanket terms on benches ground)');
  ok(benchDealers.every((s) => s.because.some((b) => b.startsWith('dealer ask:'))),
    'every dealer spec names its ask in its because');
  ok(benches.filter((s) => s.type !== 'dealer').every((s) => s.askPrice === undefined),
    'non-dealer specs carry no ask');

  const south = dealCast(zoneById('merch_block_south'), 20);
  const southDealers = south.filter((s) => s.type === 'dealer');
  eq(southDealers.length, 1, 'one night dealer stands on the blanket at 20:00');
  eq(southDealers[0].askPrice, 9, 'on the blanket his ask drops to $9 — the dynamic adjustment');
  eq(southDealers[0].askBlanket, true, 'the ask records that blanket terms priced it');
  ok(southDealers[0].because.some((b) => b.includes('blanket terms −25%')),
    'the because names the blanket terms and the discount');

  // The two surfaces agree wherever dealers stand: the ask on
  // the body IS the v1-merch zone check for that ground.
  for (const zoneId of ['benches_south', 'merch_block_south', 'merch_block_main_east']) {
    const specs = dealCast(zoneById(zoneId), 20).filter((s) => s.type === 'dealer');
    const checked = Merch.zoneGoodPrice('black_market', zoneId);
    ok(specs.length >= 1 && specs.every((s) => s.askPrice === checked.price),
      `agreement in ${zoneId}: body ask == zoneGoodPrice == $${checked.price}`);
  }
  // And where dealers never stand, the core itself is pinned
  // against the registry data directly.
  for (const zoneId of ['native_block', 'carnegie_sw', 'nw_corner']) {
    const zone = zoneById(zoneId);
    const direct = blanketPriceFor(ITEMS.black_market, DATA.registry.blanketTerms, zone.kind);
    eq(Merch.zoneGoodPrice('black_market', zoneId).price, direct.price,
      `agreement in ${zoneId}: zoneGoodPrice == the pricing core == $${direct.price}`);
  }

  // Through the spawner: bodies in the world carry the ask.
  const spawner = createZoneSpawner();
  const onBenches = spawner.sync({ zone: zoneById('benches_south'), hour: 20 });
  ok(onBenches.active.filter((n) => n.type === 'dealer').every((n) => n.askPrice === 12),
    'spawner bodies on the benches carry askPrice 12');
  const onBlanket = spawner.sync({ zone: zoneById('merch_block_south'), hour: 20 });
  ok(onBlanket.active.filter((n) => n.type === 'dealer').every((n) => n.askPrice === 9),
    'spawner bodies on the blanket carry askPrice 9');

  // A dealer identity on his selling stop carries the ask
  // too; loitering, he quotes nothing.
  const withRoutines = createZoneSpawner({ routines: true });
  const selling = withRoutines.sync({ zone: zoneById('merch_block_south'), hour: 0, minuteOfDay: 0 });
  const dustySelling = selling.active.find((n) => n.identityId === 'dusty_2023');
  ok(Boolean(dustySelling), 'Dusty stands on the blanket at 00:00');
  eq(dustySelling?.askPrice, 9, 'Dusty selling on the blanket asks $9');
  const loitering = withRoutines.sync({ zone: zoneById('native_block'), hour: 0, minuteOfDay: 30 });
  const dustyLoitering = loitering.active.find((n) => n.identityId === 'dusty_2023');
  ok(Boolean(dustyLoitering), 'Dusty stands on the Native Block at 00:30');
  eq(dustyLoitering?.askPrice, undefined, 'Dusty loitering carries no ask — he is not dealing');
}

console.log(`\nBLANKET PRICING ${failures ? 'FAILED' : 'OK'}: ${checks} checks, ${failures} failures`);
process.exitCode = failures ? 1 : 0;
