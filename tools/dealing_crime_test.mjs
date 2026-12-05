// Headless acceptance test — CLOSURE LANE B: HEAT + THE
// DIG VERB (spec §5.4, the crime core's other half).
//
// Proves:
//   - heat is exposure algebra, not dice: Trust.exposureFor
//     is deterministic, scales with the LAW patrol level
//     and minutes exposed, halves when concealed, caps, and
//     names every factor; an activity with no named rate
//     earns no heat;
//   - painting carries a heat rate through the same path
//     (the host adds it at the spray site — hookup spec in
//     the receipt);
//   - the dig verb mirrors the dealt night: planDig's risk
//     read IS resolveDig's math (identical exposure for
//     identical inputs, asserted);
//   - an unspotted dig takes the sleeper's dealt cash
//     fraction through stain.js digSleeper (diggerId
//     'player', the dream stain records it) and pays the
//     player through the economy book;
//   - a spotted dig takes nothing and returns heat;
//   - holdings can be LOST: loseBag/loseGoods are the
//     takers' hooks, receipted in the dealing ledger.
// Run: node tools/dealing_crime_test.mjs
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

const { createDealing } = await import('../client/js/systems/dealing.js');
const { Economy: JamEconomy } = await import('../client/js/systems/economy.js');
const { Economy } = await import('../client/js/v1-economy.js');
const { Trust, HEAT_DIALS } = await import('../client/js/systems/trust.js');
const { dealNight } = await import('../client/js/sleep.js');
const { createAccount, createCharacter } = await import('../client/js/stain.js');

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.error('FAIL:', label); }
  else console.log('  ok', label);
}
function eq(a, b, label) { ok(a === b, `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`); }

// ------------------------------------------------------------------ heat
console.log('— heat is exposure, not dice —');
{
  const a = Trust.exposureFor('dealing', { lawLevel: 1, minutes: 5 });
  const b = Trust.exposureFor('dealing', { lawLevel: 1, minutes: 5 });
  eq(a.delta, b.delta, 'same exposure inputs → same heat, every time');
  ok(a.delta > 0, 'dealing in the open earns heat');
  ok(a.because.every((line) => typeof line === 'string') && a.because.length >= 3, 'every factor is named in the because chain');
  const hot = Trust.exposureFor('dealing', { lawLevel: 3, minutes: 5 });
  ok(hot.delta > a.delta, 'a hotter LAW patrol level raises the same act\'s heat');
  const concealed = Trust.exposureFor('digging', { lawLevel: 1, minutes: 5, concealed: true });
  const open = Trust.exposureFor('digging', { lawLevel: 1, minutes: 5 });
  ok(concealed.delta < open.delta, 'concealment lowers exposure');
  const capped = Trust.exposureFor('painting', { lawLevel: 3, minutes: 30 });
  ok(capped.delta <= HEAT_DIALS.maxDelta, 'heat caps at the dial');
  ok(Trust.exposureFor('painting', { lawLevel: 0 }).delta > 0, 'painting carries a heat rate through the same path');
  eq(Trust.exposureFor('jaywalking', {}).delta, 0, 'an activity with no named rate earns no heat');
  ok(Trust.exposureFor('selling', { lawPresence: 'heavy' }).delta
    > Trust.exposureFor('selling', { lawPresence: 'absent' }).delta, 'zone LAW presence (the U-027 record) scales heat too');
}

// ------------------------------------------------------------------ the dig verb
console.log('— digging a sleeper, mirrored —');
{
  Economy.init({ cash: 0, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor: null, economy: Economy, jamEconomy: JamEconomy });
  // A spot far from every dealt route: the read is clean.
  const farSpot = { id: 'test-far', tier: 'street', x: 500, y: 500 };
  const night = dealNight('dig-night-1');
  const plan = dealing.planDig({ night, spot: farSpot, hour: 1 });
  eq(plan.exposure, 0, 'no dealt route crosses the far spot — exposure 0, read before committing');
  eq(plan.spotted, false, 'the plan says workable');
  const account = createAccount(0);
  const sleeper = createCharacter('marks');
  sleeper.cash = 200;
  const resolved = dealing.resolveDig({ night, spot: farSpot, hour: 1, sleeperAccount: account, sleeper });
  eq(resolved.exposure, plan.exposure, 'the resolve runs the plan\'s own math (identical exposure)');
  eq(resolved.ok, true, 'the dig lands');
  ok(resolved.stolen >= 20 && resolved.stolen <= 180, `the take is digSleeper's dealt fraction of $200 (got $${resolved.stolen})`);
  eq(sleeper.cash, 200 - resolved.stolen, 'the sleeper keeps the rest — the locker rule is digSleeper\'s own');
  eq(Economy.cash, resolved.stolen, 'the player is paid through the economy book');
  eq(account.dreamStains.length, 1, 'the dream stain records the dig');
  eq(account.dreamStains[0].diggerId, 'player', '…and names the player as the digger');
  ok(resolved.heat.delta > 0, 'a landed dig still returns its (concealed) heat');
}
{
  // A spot ON the Hastings route, a long work window, a
  // seed whose roster crosses it: the read says spotted,
  // and the resolve obeys its own read.
  Economy.init({ cash: 0, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor: null, economy: Economy, jamEconomy: JamEconomy });
  const hotSpot = { id: 'test-hot', tier: 'street', x: 500, y: 40 };
  let found = null;
  for (let i = 0; i < 60 && !found; i += 1) {
    const night = dealNight(`dig-hot-${i}`);
    for (const hour of [0, 1, 2, 3, 4, 5]) {
      const plan = dealing.planDig({ night, spot: hotSpot, hour, workMin: 120 });
      if (plan.spotted) { found = { night, hour, plan }; break; }
    }
  }
  ok(found, 'found a dealt night + hour where the Hastings spot is watched');
  const account = createAccount(0);
  const sleeper = createCharacter('watched');
  sleeper.cash = 200;
  const resolved = dealing.resolveDig({
    night: found.night, spot: hotSpot, hour: found.hour, workMin: 120, sleeperAccount: account, sleeper,
  });
  eq(resolved.exposure, found.plan.exposure, 'spotted resolve == spotted plan, to the digit');
  eq(resolved.ok, false, 'a spotted dig does not land');
  eq(resolved.outcome, 'spotted', 'the outcome names the spot');
  eq(sleeper.cash, 200, 'nothing was taken');
  eq(account.dreamStains.length, 0, 'no dream stain — the dig never happened');
  ok(resolved.heat.delta > 0, 'getting spotted returns open heat');
  ok(resolved.contributors.length > 0, 'the read names WHO accumulated the exposure');
}

// ------------------------------------------------------------------ losing product
console.log('— product can be lost —');
{
  Economy.init({ cash: 50, inventory: {}, upgrades: {} });
  const dealing = createDealing({ governor: null, economy: Economy, jamEconomy: JamEconomy });
  const held = dealing.holdDealtBag('loot-1', 'rock', 1, 'test');
  const lost = dealing.loseBag(held.bag.id, 'confiscated');
  eq(lost.ok, true, 'a held bag can be taken');
  eq(dealing.getHoldings().bags.length, 0, 'holdings are empty after the take');
  eq(dealing.loseBag(held.bag.id, 'confiscated').ok, false, 'taking what is not held refuses');
  ok(dealing.verifyLedger().ok, 'the dealing ledger (holds, sales, takes) verifies end to end');
}

console.log(`\ndealing_crime_test: ${checks - failures}/${checks} checks passed`);
if (failures) process.exit(1);
