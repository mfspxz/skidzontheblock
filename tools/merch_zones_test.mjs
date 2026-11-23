// Headless acceptance test — U-029b MERCH ZONES (Lane C,
// Wave 8). The production package's original U-029 line:
// zone-based merch logic on v1-merch.js + v1-corners.js —
// attempt transactions in each zone and verify merch rules
// apply differently based on zone status and faction control.
// Here: every stall learns its corner zone at install; a
// stall in a zone composes its prices from the zone's U-027
// presence record (standing derivation, or the wired feed's
// live record) with every rule named in the result's zone
// trace; a stall on open street trades through the exact
// legacy path — same result shape, same prices, byte-
// identical. No dice: same zone state in, same prices out.
// Run: node tools/merch_zones_test.mjs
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'merch-zones-test', maxTouchPoints: 0 }, configurable: true });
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

const { Merch, MERCH_ZONE_DIALS } = await import(new URL('../client/js/v1-merch.js', import.meta.url));
const { createZoneStatusFeed } = await import(new URL('../client/js/v1-corners.js', import.meta.url));
const { createGovernor } = await import(new URL('../client/js/systems/governor.js', import.meta.url));
const { Factions } = await import(new URL('../client/js/systems/factions.js', import.meta.url));
const { Dials } = await import(new URL('../client/js/systems/dials.js', import.meta.url));

Dials.reset();

const DATA = JSON.parse(fs.readFileSync(new URL('../client/data/merch-block.json', import.meta.url), 'utf8'));

function makeWorld(cash = 100) {
  const state = { cash, inventory: {} };
  const notes = [];
  const ctx = {
    getState: () => state,
    changeCash: (d) => { state.cash += d; },
    notify: (msg) => { notes.push(String(msg)); },
  };
  return { state, notes, ctx };
}
async function install(cash = 100) {
  const world = makeWorld(cash);
  await Merch.init(world.ctx, JSON.parse(JSON.stringify(DATA)));
  return world;
}
const stall = (id) => Merch.getDebug().stalls.find((s) => s.id === id);

// ---------- zone assignment at install ----------
console.log('U-029b merch zones: every stall knows its ground');
{
  await install();
  const stalls = Merch.getDebug().stalls;
  ok(stalls.length === 9, 'all 9 stalls installed');
  ok(stalls.every((s) => 'zoneId' in s), 'every stall carries a zoneId (zone id or null)');
  ok(stall('blanket-main-01').zoneId === null,
    'blanket-main-01 stands on open street by the compiled geometry (north-side row)');
  ok(stall('blanket-main-pender-07').zoneId === 'benches_south',
    'blanket-main-pender-07 stands in benches_south');
  ok(stall('cardboard-main-pender-08').zoneId === 'carnegie_sw',
    'cardboard-main-pender-08 stands in carnegie_sw');
  ok(Merch.getDebug().zoneEffects('blanket-main-01') === null,
    'open-street stall → no zone effects at all');
}

// ---------- open street: byte-identical legacy behaviour ----------
console.log('U-029b merch zones: open street is untouched');
{
  const { state } = await install();
  ok(Merch.prompt('blanket-main-01') === 'E woven blanket $8 · Space sell $4 · C browse (1/3)',
    'open-street prompt is the legacy string, byte-identical');
  const bought = Merch.buy('blanket-main-01', 'blanket');
  ok(bought.ok && bought.amount === 8, 'open-street buy charges the catalog $8');
  ok(!('zone' in bought), 'open-street buy result has NO zone field — exact legacy shape');
  ok(Object.keys(bought).sort().join(',') === 'amount,itemId,ok,reason,sale,stallId',
    'open-street buy result keys are exactly the legacy keys');
  ok(state.cash === 92 && state.inventory.blanket === 1, 'cash and inventory moved by the catalog amount');
  const sold = Merch.sell('blanket-main-01', 'blanket');
  ok(sold.ok && sold.amount === 4 && !('zone' in sold) && state.cash === 96,
    'open-street sell pays the catalog $4, legacy shape');
  ok(stall('blanket-main-01').grossSales === 8 && stall('blanket-main-01').buybacks === 1,
    'stall books record catalog amounts on open street');
}

// ---------- in a zone, standing rules (no feed wired) ----------
console.log('U-029b merch zones: standing zone rules');
{
  const { state } = await install();
  const status = Merch.getDebug().statusFor('blanket-main-pender-07');
  ok(status && status.standing === true && status.presence.DEALERS.level === 'heavy',
    'benches stall reads the standing record: DEALERS heavy, flagged standing');
  ok(Merch.prompt('blanket-main-pender-07') === 'E rain-lined blanket $10 · Space sell $6 · C browse (1/2) · @ The Benches',
    'benches prompt quotes the zone-effective sell price ($6, not catalog $5) and names the zone');
  const bought = Merch.buy('blanket-main-pender-07', 'blanket');
  ok(bought.ok && bought.amount === 10,
    'benches buy: LAW only light at standing → no heat discount, catalog $10');
  ok(bought.zone && bought.zone.id === 'benches_south' && bought.zone.label === 'The Benches',
    'the buy result names its zone (id + label)');
  ok(bought.zone.effects.some((e) => e.includes('DEALERS heavy') && e.includes('The Benches') && e.includes('sell +15%')),
    'the zone trace names the rule that prices the NEXT sale (DEALERS heavy → sell +15%)');
  const sold = Merch.sell('blanket-main-pender-07', 'blanket');
  ok(sold.ok && sold.amount === 6, 'benches sell: dealer ground pays round($5 × 1.15) = $6, not catalog $5');
  ok(sold.zone.sellAdj === MERCH_ZONE_DIALS.sellBonusDealersHeavy && state.cash === 96,
    'sellAdj is the dial value; cash moved by the zone price');
}
{
  const { state } = await install();
  const bought = Merch.buy('cardboard-main-pender-08', 'collectible');
  ok(bought.ok && bought.amount === 9, 'carnegie buy: no rule bites at standing presence → catalog $9');
  ok(bought.zone && bought.zone.id === 'carnegie_sw'
    && bought.zone.effects.some((e) => e.includes('no zone price rule bites') && e.includes('Carnegie SW')),
    'carnegie result still names its zone, with the no-rule-bites trace');
  ok(state.cash === 91, 'cash moved by the catalog amount where no rule bites');
}

// ---------- in a zone, live feed: faction control moves prices ----------
console.log('U-029b merch zones: live faction control');
{
  const { state } = await install();
  const governor = createGovernor();
  const feed = createZoneStatusFeed({ governor });
  Merch.setZoneStatusFeed(feed);
  for (let i = 0; i < 3; i += 1) Factions.perform(governor, 'dealing'); // DEALERS 30, LAW −30 → patrol 2
  // Three law bodies physically on the benches: the census is
  // the third named part. Composed truth: LAW = base 1
  // − meter 1 (LAW −30) + patrol 1 (level 2) + bodies 3 = 4.
  const BENCHES = [6940, 2947];
  const lawBodies = [0, 1, 2].map(() => ({ x: BENCHES[0], y: BENCHES[1], faction: 'LAW' }));
  feed.update(BENCHES[0], BENCHES[1], lawBodies);
  const status = Merch.getDebug().statusFor('blanket-main-pender-07');
  ok(status && !status.standing && status.presence.LAW.level === 'heavy' && status.presence.LAW.score === 4,
    'under the feed, benches LAW composes to heavy (base 1 − meter 1 + patrol 1 + 3 bodies = 4)');
  ok(status.presence.LAW.sources.some((s) => s.includes('LAW bodies in zone')),
    'the census is named in the presence sources');
  const bought = Merch.buy('blanket-main-pender-07', 'blanket');
  ok(bought.ok && bought.amount === 9, 'heat discount: buy is round($10 × 0.90) = $9 under LAW heavy');
  ok(bought.zone.effects.some((e) => e.includes('LAW heavy') && e.includes('heat discount')),
    'the discount names its cause in the trace');
  ok(bought.zone.standing === false, 'the trace marks the record as live, not standing');
  const cashBefore = state.cash;
  const refused = Merch.sell('blanket-main-pender-07', 'blanket');
  ok(!refused.ok && refused.reason === 'heat-buyback-refused',
    'under LAW heavy the stall refuses the buyback — heat rule');
  ok(refused.zone && refused.zone.id === 'benches_south'
    && refused.zone.effects.some((e) => e.includes('no buybacks')),
    'the refusal names its zone and its rule');
  ok(state.cash === cashBefore && state.inventory.blanket === 1
    && stall('blanket-main-pender-07').buybacks === 0,
    'the refusal moved nothing: cash, inventory, and stall books untouched');
  Merch.setZoneStatusFeed(null);
  const sold = Merch.sell('blanket-main-pender-07', 'blanket');
  ok(sold.ok && sold.amount === 6, 'feed unwired → standing rules return (sell $6, no heat refusal)');
}

// ---------- dials are live config; derivation is deterministic ----------
console.log('U-029b merch zones: dials + determinism');
{
  const world = await install();
  Merch.setZoneDials({ sellBonusDealersHeavy: 0.5 });
  Merch.buy('blanket-main-pender-07', 'blanket');
  const sold = Merch.sell('blanket-main-pender-07', 'blanket');
  ok(sold.amount === 8, 'dial override re-prices the same ground: round($5 × 1.5) = $8');
  ok(world.state.cash === 98, 'cash follows the dialled price');
  Merch.setZoneDials({});
  ok(Merch.getZoneDials().sellBonusDealersHeavy === MERCH_ZONE_DIALS.sellBonusDealersHeavy,
    'dial reset restores the shipped values');
  const a = Merch.getDebug().zoneEffects('blanket-main-pender-07');
  const b = Merch.getDebug().zoneEffects('blanket-main-pender-07');
  ok(JSON.stringify(a) === JSON.stringify(b), 'same zone state in → identical effects out (no dice)');
}

console.log(failures === 0
  ? `MERCH ZONES OK: ${checks} checks, ALL PASS`
  : `MERCH ZONES: ${failures} of ${checks} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
