// Headless acceptance test — CLOSURE LANE B: THE BAG CHECK
// + THE DEALING ENGINE (the gap register's core indictment:
// the game's core verb did not exist).
//
// Proves, end to end:
//   - a bag is DEALT content: same seed → same bag; the
//     hot-shot rule holds at deal time (side NEVER deals a
//     fentanyl cut, across a seed sweep; down/rock do);
//   - the bag check reads true: parmesan reads as fake from
//     its tells, fentanyl reads as risk, clean reads clean,
//     and the scale shows the bag's true grams;
//   - the dealing gate is the governor fold's tier (T2), not
//     a local flag: a T0 governor refuses with the gate named;
//   - a full dealt sale: buy product → hold → serve a buyer
//     → the governor fold moved (cash-handled in cents,
//     DEALERS +10 / LAW −10), the economy book paid, the bag
//     is gone;
//   - a detected fake fires the BURN through trust.js:
//     DEALERS −30, rep −10, the burn-note is on the account
//     (Trust.knowsBurn), permanent in the fold;
//   - a served hot shot receipts its LAW adjust;
//   - street-tax accrual seals into a taxed sale (U-039);
//   - everything is deterministic: the same seeds replay to
//     the same outcomes.
// Run: node tools/dealing_test.mjs
import fs from 'node:fs';

// The jam engine's module chain touches the DOM at import
// (input.js) — stub the surface first, then import
// dynamically (the dial_sheet idiom).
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

const { dealBag, inspectBag, createBagChecker, createDealing, DEALING_DIALS } = await import('../client/js/systems/dealing.js');
const { Economy: JamEconomy } = await import('../client/js/systems/economy.js');
const { Economy, ITEMS } = await import('../client/js/v1-economy.js');
const { createGovernor } = await import('../client/js/systems/governor.js');
const { Dials } = await import('../client/js/systems/dials.js');
const { Trust } = await import('../client/js/systems/trust.js');

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.error('FAIL:', label); }
  else console.log('  ok', label);
}
function eq(a, b, label) { ok(a === b, `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`); }

const REGISTRY = JSON.parse(fs.readFileSync(new URL('../client/data/merch-block.json', import.meta.url), 'utf8')).registry;

// ------------------------------------------------------------------ bags
console.log('— the dealt bag —');
{
  const a = dealBag('seed-1', 'down', 1);
  const b = dealBag('seed-1', 'down', 1);
  eq(JSON.stringify(a), JSON.stringify(b), 'same seed + product + amount deals the same bag');
  ok(DEALING_PRODUCTS_SAFE(a), 'bag carries product/purity/true weight/tells');
  function DEALING_PRODUCTS_SAFE(bag) {
    return ['side', 'down', 'rock', 'weed'].includes(bag.product)
      && ['clean', 'parmesan', 'fentanyl-cut'].includes(bag.purity)
      && Number.isFinite(bag.trueGrams) && Array.isArray(bag.tells);
  }
}
{
  let sideFentanyl = 0;
  let sideParmesan = 0;
  let downFentanyl = 0;
  let rockFentanyl = 0;
  for (let i = 0; i < 400; i += 1) {
    if (dealBag(`sweep-${i}`, 'side', 1).purity === 'fentanyl-cut') sideFentanyl += 1;
    if (dealBag(`sweep-${i}`, 'side', 1).purity === 'parmesan') sideParmesan += 1;
    if (dealBag(`sweep-${i}`, 'down', 1).purity === 'fentanyl-cut') downFentanyl += 1;
    if (dealBag(`sweep-${i}`, 'rock', 1).purity === 'fentanyl-cut') rockFentanyl += 1;
  }
  eq(sideFentanyl, 0, 'HOT-SHOT RULE: side never deals a fentanyl cut (400 seeds)');
  ok(sideParmesan > 0, 'side does deal parmesan fakes (the tell economy is real)');
  ok(downFentanyl > 0 && rockFentanyl > 0, 'down and rock deal fentanyl cuts (the risk is real)');
}
console.log('— the bag check reads true —');
{
  let parmesan = null;
  let fentanyl = null;
  let clean = null;
  for (let i = 0; i < 400 && (!parmesan || !fentanyl || !clean); i += 1) {
    const bag = dealBag(`check-${i}`, 'down', 1);
    if (bag.purity === 'parmesan') parmesan = parmesan || bag;
    if (bag.purity === 'fentanyl-cut') fentanyl = fentanyl || bag;
    if (bag.purity === 'clean') clean = clean || bag;
  }
  const pc = inspectBag(parmesan);
  eq(pc.purityRead, 'fake-parmesan', 'parmesan reads fake from its own tells');
  ok(pc.tells.some((t) => t.kind === 'smell'), 'the parmesan smell tell is on the check');
  eq(pc.trueGrams, parmesan.trueGrams, 'the scale shows the bag\'s true grams');
  ok(pc.trueGrams < pc.nominalGrams, 'a parmesan bag weighs light — shown, not hidden');
  const fc = inspectBag(fentanyl);
  eq(fc.purityRead, 'fentanyl-risk', 'a fentanyl cut reads as risk from its sheen');
  eq(fc.hotShotRisk, true, 'hot-shot risk flagged on the down bag');
  const cc = inspectBag(clean);
  eq(cc.purityRead, 'clean-read', 'a clean bag reads clean');
  eq(cc.hotShotRisk, false, 'no hot-shot risk on a clean bag');
  // The checker protocol itself: wrong product is a
  // wrong-bag, parmesan is detected, clean serves.
  const verdict = {};
  createBagChecker(parmesan, verdict)((r) => { verdict.result = r; }, { product: 'down', expected: 'down', amount: 1, order: {} });
  eq(verdict.kind, 'detected-fake', 'checker: parmesan detected at handoff');
  eq(verdict.result.clean, false, 'checker: a detected fake does not settle clean');
  const v2 = {};
  createBagChecker(clean, v2)((r) => { v2.result = r; }, { product: 'rock', expected: 'rock', amount: 1, order: {} });
  eq(v2.kind, 'wrong-product', 'checker: a down bag against a rock order is a wrong bag');
}

// ------------------------------------------------------------------ governor helpers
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
  Economy.init({ cash: 100, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor, economy: Economy, jamEconomy: JamEconomy, streetTax: REGISTRY.streetTax });
  dealing.initJam(jamSeed, 1);
  return dealing;
}

function firstOrderProduct(dealing) {
  const q = dealing.queue();
  return q.length ? q[0].product : null;
}

function seedFor(product, purity) {
  for (let i = 0; i < 2000; i += 1) {
    if (dealBag(`bag-seed-${i}`, product, 1).purity === purity) return `bag-seed-${i}`;
  }
  return null;
}

// ------------------------------------------------------------------ the gate
console.log('— the gate is the governor fold —');
{
  Dials.reset();
  const g0 = createGovernor();
  const dealing = freshDealing(g0, 7);
  dealing.holdDealtBag('any', 'side', 1, 'test');
  const refused = dealing.serveNext({});
  eq(refused.ok, false, 'a T0 governor cannot deal');
  eq(refused.code, 'dealing-gated', 'the refusal names the gate');
  eq(refused.gate.gate, 'job:dealing', 'the gate is job:dealing (T2), read off the fold');
  eq(dealing.getHoldings().bags.length, 1, 'a gated serve touches nothing');
}

// ------------------------------------------------------------------ the sale
console.log('— a full dealt sale, end to end —');
{
  const governor = governorAtT2();
  eq(governor.totals().tier, 'T2', 'test governor stands at T2 through real proposals');
  const dealing = freshDealing(governor, 11);
  const product = firstOrderProduct(dealing);
  ok(product, 'the jam queue has a waiting buyer');
  const seed = seedFor(product, 'clean');
  const held = dealing.holdDealtBag(seed, product, 1, 'test-supply');
  eq(held.bag.purity, 'clean', 'the held bag is the dealt clean bag');
  const before = governor.totals();
  const cashBefore = Economy.cash;
  const sale = dealing.serveNext({});
  eq(sale.ok, true, 'the sale serves');
  eq(sale.outcome, 'served', 'outcome: served');
  const after = governor.totals();
  eq(after.cashHandled - before.cashHandled, sale.dollars * 100, 'governor cash-handled moved by the price, in cents');
  eq(after.meters.DEALERS - before.meters.DEALERS, 10, 'the dealing action fires: DEALERS +10');
  eq(after.meters.LAW - before.meters.LAW, -10, 'the dealing action fires: LAW −10');
  eq(Economy.cash - cashBefore, sale.dollars, 'the economy book paid the player the same dollars');
  eq(dealing.getHoldings().bags.length, 0, 'the served bag left holdings');
  ok(sale.heat.delta > 0 && sale.heat.because.length > 0, 'the sale returns its exposure for the host\'s suspicion');
  ok(dealing.verifyLedger().ok, 'the dealing ledger verifies');
}

// ------------------------------------------------------------------ the burn
console.log('— a detected fake burns —');
{
  const governor = governorAtT2();
  const dealing = freshDealing(governor, 23);
  const product = firstOrderProduct(dealing);
  const seed = seedFor(product, 'parmesan');
  dealing.holdDealtBag(seed, product, 1, 'test-supply');
  const before = governor.totals();
  const sale = dealing.serveNext({});
  eq(sale.outcome, 'burned', 'a parmesan bag at handoff burns the sale');
  const after = governor.totals();
  eq(after.meters.DEALERS - before.meters.DEALERS, -30, 'the burn: DEALERS −30 (the locked dial)');
  eq(after.rep - before.rep, -10, 'the burn: rep −10 (the locked dial)');
  ok(after.burnedFactions.includes('DEALERS'), 'the fold carries the burn');
  eq(Trust.knowsBurn(governor, 'DEALERS'), true, 'the account remembers: the burn-note is permanent');
  eq(dealing.getHoldings().bags.length, 0, 'the fake bag is gone — the buyer kept the evidence');
}

// ------------------------------------------------------------------ the hot shot
console.log('— a served hot shot receipts itself —');
{
  const governor = governorAtT2();
  let dealing = null;
  let jamSeedUsed = null;
  for (let js = 0; js < 60 && !dealing; js += 1) {
    const probe = freshDealing(governorAtT2(), js);
    if (firstOrderProduct(probe) === 'down') { jamSeedUsed = js; }
  }
  ok(jamSeedUsed !== null, 'found a jam seed whose head buyer wants down');
  dealing = freshDealing(governor, jamSeedUsed);
  const seed = seedFor('down', 'fentanyl-cut');
  dealing.holdDealtBag(seed, 'down', 1, 'test-supply');
  const before = governor.totals();
  const sale = dealing.serveNext({});
  eq(sale.outcome, 'served', 'a fentanyl-cut down bag serves (the buyer cannot read the sheen)');
  ok(sale.hotShot, 'the hot shot is on the sale receipt');
  const after = governor.totals();
  eq(after.meters.LAW - before.meters.LAW, -15, 'LAW moved −10 (dealing) and −5 (the hot-shot adjust)');
}

// ------------------------------------------------------------------ street tax
console.log('— street tax seals into the sale —');
{
  const governor = governorAtT2();
  const dealing = freshDealing(governor, 31);
  const product = firstOrderProduct(dealing);
  dealing.holdDealtBag(seedFor(product, 'clean'), product, 1, 'test-supply');
  const historyBefore = Economy.getHistory().length;
  const sale = dealing.serveNext({ zoneId: 'merch_block_south' });
  eq(sale.ok, true, 'taxed sale serves');
  const entry = Economy.getHistory()[historyBefore];
  ok(entry && entry.tax && entry.tax.zoneId === 'merch_block_south', 'the sale entry carries its tax record (U-039)');
  eq(entry.tax.amount, sale.dollars * 0.10, 'accrual is the registry rate on the gross');
  ok(Economy.verifyHistory().ok, 'the economy history still verifies with the taxed entry sealed in');
}

// ------------------------------------------------------------------ determinism
console.log('— the same night replays the same —');
{
  const run = () => {
    const governor = governorAtT2();
    const dealing = freshDealing(governor, 47);
    const product = firstOrderProduct(dealing);
    dealing.holdDealtBag(seedFor(product, 'clean'), product, 1, 'test-supply');
    const sale = dealing.serveNext({});
    return JSON.stringify({ outcome: sale.outcome, dollars: sale.dollars, totals: governor.totals() });
  };
  eq(run(), run(), 'same seeds → same sale, same fold');
}

// ------------------------------------------------------------------ the stall's reach
console.log('— the stall interact radius: the authored 11 m —');
{
  const { Map } = await import('../client/js/map.js');
  const ppm = Map.pixelsPerMeter;
  eq(ppm, 32, 'the shipped frame is 32 px/m');
  const radiusPx = Math.round(11 * ppm);
  eq(radiusPx, 352, 'the authored 11 m restates to 352 px at the shipped frame');

  // The serves below run the real update() path — the
  // interact press is the only stubbed edge; the gate
  // under test is isNearStall itself (receipts/
  // STALL-RADIUS.md). The checker settles clean, so a
  // passed gate receipts a 'served' event.
  let rngState = 123456789;
  const rng = () => {
    rngState = (Math.imul(rngState, 1103515245) + 12345) & 0x7fffffff;
    return rngState / 0x80000000;
  };
  const press = { isPressed: (action) => action === 'interact' };
  const cleanChecker = (done) => done({ clean: true, fill: 1 });
  const serveFrom = (dx) => {
    JamEconomy.init({ x: 20000, y: 20000, rng, bagChecker: cleanChecker, day: 1 });
    JamEconomy.consumeEvents();
    const player = { x: 20000 + dx, y: 20000 };
    const near = JamEconomy.isNearStall(player);
    JamEconomy.update(0.016, { player, input: press, bagChecker: cleanChecker });
    const served = JamEconomy.consumeEvents().some((event) => event.type === 'served');
    return { near, served };
  };

  const atEdge = serveFrom(radiusPx);
  eq(atEdge.near, true, 'the player at the authored 11 m edge is within reach of the stall');
  eq(atEdge.served, true, 'the interact press at the edge serves the first waiting buyer');
  const beyond = serveFrom(radiusPx + 1);
  eq(beyond.near, false, 'one pixel past the authored edge is out of reach');
  eq(beyond.served, false, 'no serve fires from beyond the edge');
  const midBand = serveFrom(200);
  eq(midBand.near, true, '200 px (6.25 m) reaches — the stale 88 px radius (2.75 m) refused this');
  eq(midBand.served, true, 'the mid-band serve fires');
}

console.log(`\ndealing_test: ${checks - failures}/${checks} checks passed`);
if (failures) process.exit(1);
