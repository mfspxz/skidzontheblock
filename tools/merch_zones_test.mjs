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
//
// Wave 10 (ZONE-FRAME) rewrite of the geography: the Wave 8
// version of this suite asserted blanket-main-pender-07 in
// benches_south and cardboard-main-pender-08 in carnegie_sw.
// Both were frame accidents — in the playable frame (the
// shipped client's own projection) stall 07 stands on Main's
// east sidewalk and stall 08 below it; the benches and the
// Carnegie quadrant hold no stalls at all (the benches have
// dealers, not stalls — U-027/U-028 cover their presence).
// The composed cases below run on the stalls' TRUE zones
// with the same arithmetic. The open-street legacy path is
// exercised on a synthetic stall the suite places east of
// the blanket ground, because after the frame fix every
// shipped stall stands in a zone. Evidence:
// receipts/ZONE-FRAME-laneC.md.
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
async function install(cash = 100, data = DATA) {
  const world = makeWorld(cash);
  await Merch.init(world.ctx, JSON.parse(JSON.stringify(data)));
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
  // The blanket row stands on Hastings' south sidewalk, in
  // the playable frame — all five row stalls in the zone.
  for (const id of ['blanket-main-01', 'cardboard-main-02', 'bag-main-03',
    'blanket-half-gore-04', 'cardboard-half-gore-05']) {
    ok(stall(id).zoneId === 'merch_block_south', `${id} stands in merch_block_south (the blanket row trades under zone rules)`);
  }
  ok(stall('bag-main-pender-06').zoneId === 'merch_block_south',
    'bag-main-pender-06 stands on the corner square → merch_block_south (the compiled record’s overlap ownership)');
  for (const id of ['blanket-main-pender-07', 'cardboard-main-pender-08', 'bag-main-pender-09']) {
    ok(stall(id).zoneId === 'merch_block_main_east', `${id} stands in merch_block_main_east (Main’s east sidewalk)`);
  }
  ok(stalls.every((s) => s.zoneId !== 'benches_south' && s.zoneId !== 'carnegie_sw'),
    'no stall stands on the benches or in the Carnegie quadrant (the Wave 8 assignments were frame accidents)');
}

// ---------- open street: byte-identical legacy behaviour ----------
// No shipped stall stands on open street any more, so the
// suite deals one: a copy of blanket-main-01's spec placed
// at along 0.97 of the Main→Gore span (the layout cap is
// raised in the COPY only) — Gore's west sidewalk, east of
// every zone.
console.log('U-029b merch zones: open street is untouched');
{
  const data = JSON.parse(JSON.stringify(DATA));
  data.layouts['hastings-south'].maximumAlong = 1;
  const spec = JSON.parse(JSON.stringify(data.stalls[0]));
  spec.id = 'open-street-synthetic';
  spec.along = 0.97;
  data.stalls.push(spec);
  const { state } = await install(100, data);
  ok(stall('open-street-synthetic').zoneId === null, 'the synthetic stall stands on open street (east of the blanket ground)');
  ok(Merch.getDebug().zoneEffects('open-street-synthetic') === null,
    'open-street stall → no zone effects at all');
  ok(Merch.prompt('open-street-synthetic') === 'E woven blanket $8 · Space sell $4 · C browse (1/3)',
    'open-street prompt is the legacy string, byte-identical');
  const bought = Merch.buy('open-street-synthetic', 'blanket');
  ok(bought.ok && bought.amount === 8, 'open-street buy charges the catalog $8');
  ok(!('zone' in bought), 'open-street buy result has NO zone field — exact legacy shape');
  ok(Object.keys(bought).sort().join(',') === 'amount,itemId,ok,reason,sale,stallId',
    'open-street buy result keys are exactly the legacy keys');
  ok(state.cash === 92 && state.inventory.blanket === 1, 'cash and inventory moved by the catalog amount');
  const sold = Merch.sell('open-street-synthetic', 'blanket');
  ok(sold.ok && sold.amount === 4 && !('zone' in sold) && state.cash === 96,
    'open-street sell pays the catalog $4, legacy shape');
  ok(stall('open-street-synthetic').grossSales === 8 && stall('open-street-synthetic').buybacks === 1,
    'stall books record catalog amounts on open street');
}

// ---------- in a zone, standing rules (no feed wired) ----------
console.log('U-029b merch zones: standing zone rules');
{
  const { state } = await install();
  const status = Merch.getDebug().statusFor('blanket-main-01');
  ok(status && status.standing === true && status.presence.DEALERS.level === 'present',
    'blanket stall reads the standing record: DEALERS present on blanket ground, flagged standing');
  ok(Merch.prompt('blanket-main-01') === 'E woven blanket $8 · Space sell $4 · C browse (1/3) · @ Merch Blanket — Hastings, south side',
    'blanket prompt quotes the zone-effective prices and names the zone');
  const bought = Merch.buy('blanket-main-01', 'blanket');
  ok(bought.ok && bought.amount === 8,
    'blanket buy: LAW only light at standing → no heat discount, catalog $8');
  ok(bought.zone && bought.zone.id === 'merch_block_south' && bought.zone.label === 'Merch Blanket — Hastings, south side',
    'the buy result names its zone (id + label)');
  ok(bought.zone.effects.some((e) => e.includes('DEALERS present') && e.includes('sell +5%')),
    'the zone trace names the rule that prices the NEXT sale (DEALERS present → sell +5%)');
  const sold = Merch.sell('blanket-main-01', 'blanket');
  ok(sold.ok && sold.amount === 4, 'blanket sell: round($4 × 1.05) = $4 — the +5% is real but rounds to catalog here');
  ok(sold.zone.sellAdj === MERCH_ZONE_DIALS.sellBonusDealersPresent && state.cash === 96,
    'sellAdj is the dial value; cash moved by the zone price');
}
{
  const { state } = await install();
  const status = Merch.getDebug().statusFor('blanket-main-pender-07');
  ok(status && status.standing === true && status.presence.DEALERS.level === 'present',
    'Main-east stall reads the standing record for its own zone');
  ok(Merch.prompt('blanket-main-pender-07') === 'E rain-lined blanket $10 · Space sell $5 · C browse (1/2) · @ Merch Blanket — Main, east side',
    'Main-east prompt quotes its prices and names its zone');
  const bought = Merch.buy('blanket-main-pender-07', 'blanket');
  ok(bought.ok && bought.amount === 10, 'Main-east buy at catalog $10 (no buy rule bites at standing)');
  const sold = Merch.sell('blanket-main-pender-07', 'blanket');
  ok(sold.ok && sold.amount === 5 && sold.zone.id === 'merch_block_main_east' && state.cash === 95,
    'Main-east sell: round($5 × 1.05) = $5 under DEALERS present, zone named');
}

// ---------- in a zone, live feed: no rule bites ----------
console.log('U-029b merch zones: live presence where no rule bites');
{
  const { state } = await install();
  const governor = createGovernor();
  const feed = createZoneStatusFeed({ governor });
  Merch.setZoneStatusFeed(feed);
  // Outreach work tanks DEALERS and lifts OUTREACH: on
  // blanket ground DEALERS composes 2 − 1 (meter) = light,
  // OUTREACH 0 + 1 (meter) = light, LAW stays light — every
  // rule needs present/heavy, so nothing bites, traceably.
  for (let i = 0; i < 6; i += 1) Factions.perform(governor, 'outreach-work');
  feed.update(163047, 137336, []);
  const bought = Merch.buy('blanket-main-01', 'blanket');
  ok(bought.ok && bought.amount === 8, 'no-bite buy: catalog $8 where no rule bites');
  ok(bought.zone && bought.zone.id === 'merch_block_south'
    && bought.zone.effects.some((e) => e.includes('no zone price rule bites') && e.includes('Merch Blanket — Hastings, south side')),
    'the result still names its zone, with the no-rule-bites trace');
  ok(bought.zone.standing === false && state.cash === 92, 'the record is the live feed’s, and cash moved by the catalog amount');
  Merch.setZoneStatusFeed(null);
}

// ---------- in a zone, live feed: faction control moves prices ----------
console.log('U-029b merch zones: live faction control');
{
  const { state } = await install();
  const governor = createGovernor();
  const feed = createZoneStatusFeed({ governor });
  Merch.setZoneStatusFeed(feed);
  for (let i = 0; i < 3; i += 1) Factions.perform(governor, 'dealing'); // DEALERS 30, LAW −30 → patrol 2
  // Three law bodies physically on the stall's ground (Main's
  // east sidewalk): the census is the third named part.
  // Composed truth: LAW = base 1 − meter 1 (LAW −30)
  // + patrol 1 (level 2) + bodies 3 = 4.
  const STALL07 = [162811, 138124];
  const lawBodies = [0, 1, 2].map(() => ({ x: STALL07[0], y: STALL07[1], faction: 'LAW' }));
  feed.update(STALL07[0], STALL07[1], lawBodies);
  const status = Merch.getDebug().statusFor('blanket-main-pender-07');
  ok(status && !status.standing && status.presence.LAW.level === 'heavy' && status.presence.LAW.score === 4,
    'under the feed, Main-east LAW composes to heavy (base 1 − meter 1 + patrol 1 + 3 bodies = 4)');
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
  ok(refused.zone && refused.zone.id === 'merch_block_main_east'
    && refused.zone.effects.some((e) => e.includes('no buybacks')),
    'the refusal names its zone and its rule');
  ok(state.cash === cashBefore && state.inventory.blanket === 1
    && stall('blanket-main-pender-07').buybacks === 0,
    'the refusal moved nothing: cash, inventory, and stall books untouched');
  Merch.setZoneStatusFeed(null);
  const sold = Merch.sell('blanket-main-pender-07', 'blanket');
  ok(sold.ok && sold.amount === 5, 'feed unwired → standing rules return (sell $5 under DEALERS present, no heat refusal)');
}

// ---------- dials are live config; derivation is deterministic ----------
console.log('U-029b merch zones: dials + determinism');
{
  const world = await install();
  const governor = createGovernor();
  const feed = createZoneStatusFeed({ governor });
  Merch.setZoneStatusFeed(feed);
  for (let i = 0; i < 3; i += 1) Factions.perform(governor, 'dealing'); // DEALERS heavy on blanket ground: 2 + 1 (meter)
  feed.update(7039, 2916, []);
  Merch.setZoneDials({ sellBonusDealersHeavy: 0.5 });
  Merch.buy('blanket-main-pender-07', 'blanket');
  const sold = Merch.sell('blanket-main-pender-07', 'blanket');
  ok(sold.amount === 8, 'dial override re-prices the same ground: round($5 × 1.5) = $8');
  ok(world.state.cash === 98, 'cash follows the dialled price');
  Merch.setZoneDials({});
  Merch.setZoneStatusFeed(null);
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
