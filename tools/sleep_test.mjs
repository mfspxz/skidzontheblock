// Headless acceptance test — WO-009 SLEEP + DUG (full unit).
// The dev-plan acceptance, verbatim: sleeping rough loses more,
// on average, than sleeping in the best spot across 100
// simulated nights; locker contents are never touched (asserted
// after every single night). Run: node tools/sleep_test.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import {
  createAccount, createCharacter, lockerDeposit,
} from '../client/js/stain.js';
import {
  SLEEP_DIALS, SPOT_TIERS, tierRank, createSpot, createSpotRegistry,
  placementFor, createSleeperStore, beginSleep, simulateNight,
  drawSleeper, DIGGERS,
} from '../client/js/sleep.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

// ---------- the ladder (§3.6) ----------
console.log('WO-009 sleep ladder + placement');
ok(SPOT_TIERS.join(',') === 'street,doorway,squat,shelter,couch,lockup',
  'ladder order: street < doorway < squat < shelter < couch < lockup');
let ladderOk = true;
for (let i = 1; i < SPOT_TIERS.length; i += 1) {
  if (!(SLEEP_DIALS.digChanceByTier[SPOT_TIERS[i]] < SLEEP_DIALS.digChanceByTier[SPOT_TIERS[i - 1]])) ladderOk = false;
}
ok(ladderOk, 'find chance strictly decreases up the ladder (quality IS the defence stat)');
ok(tierRank('lockup') === 5 && tierRank('street') === 0, 'tier ranks match the ladder');

// ---------- placement: chosen spot vs where they lie ----------
const registry = createSpotRegistry([
  createSpot({ id: 'spot-shelter-bed', zone: 'core', x: 100, y: 50, tier: 'shelter', label: 'Shelter bed' }),
  createSpot({ id: 'spot-trike-cab', zone: 'core', x: 900, y: 900, tier: 'lockup', label: 'Trike cab' }),
]);
const chooser = createCharacter('chooser');
chooser.x = 10; chooser.y = 10; chooser.zone = 'core';
chooser.sleepSpotId = 'spot-shelter-bed';
const pChosen = placementFor(chooser, registry);
ok(pChosen.kind === 'spot' && pChosen.tier === 'shelter' && pChosen.x === 100,
  'chosen sleep spot wins when set');
const collapser = createCharacter('collapser');
collapser.x = 33; collapser.y = 44; collapser.zone = 'core';
const pLying = placementFor(collapser, registry);
ok(pLying.kind === 'in-place' && pLying.tier === 'street' && pLying.x === 33 && pLying.y === 44,
  'log-off / collapse = sleep where they lie (street tier)');
ok(registry.nearest(95, 48, 'core').id === 'spot-shelter-bed', 'nearest spot lookup works');

// ---------- sleeper bodies persist in the world ----------
const storage = createMemoryStorage();
const sleeperStore = createSleeperStore(storage);
const body = beginSleep({ character: collapser, placement: pLying, at: 5000 });
sleeperStore.put(body);
ok(sleeperStore.get(body.id).charName === 'collapser', 'sleeper body is in the world while asleep');
ok(sleeperStore.list('core').length === 1, 'zone lists its sleepers');
sleeperStore.remove(body.id);
ok(sleeperStore.get(body.id) === null, 'waking removes the body');

// ---------- the 100-night acceptance ----------
console.log('WO-009 acceptance: 100 simulated nights, rough vs best spot');
function runArm(tier, spotId, seed) {
  const account = createAccount(0);
  account.rep = 500;
  lockerDeposit(account, { item: 'spare-key', qty: 1 });
  lockerDeposit(account, { item: 'mums-photo', qty: 1 });
  const lockerBefore = JSON.stringify(account.locker);
  const rng = lcg(seed);
  let totalLossFrac = 0;
  let dugNights = 0;
  let bankedNights = 0;
  for (let n = 0; n < 100; n += 1) {
    const character = createCharacter('sim-' + tier);
    character.cash = 1000;
    character.zone = 'core'; character.x = 1; character.y = 2;
    if (spotId) character.sleepSpotId = spotId;
    const placement = placementFor(character, registry);
    const report = simulateNight({ account, character, placement, rng, at: n * 1000 });
    totalLossFrac += report.totalStolen / 1000;
    if (report.dug) dugNights += 1;
    if (report.cashBankedTowardStatus > 0) bankedNights += 1;
    for (const d of report.digs) {
      if (!(d.fraction >= 0.10 && d.fraction <= 0.90)) {
        ok(false, `dig fraction within the jam 10–90% range (got ${d.fraction})`);
      }
    }
    if (JSON.stringify(account.locker) !== lockerBefore) {
      ok(false, `LOCKER UNTOUCHED — violated on night ${n} (${tier})`);
      break;
    }
    if (account.rep !== 500) { ok(false, 'digging never touches rep'); break; }
  }
  ok(JSON.stringify(account.locker) === lockerBefore, `LOCKER UNTOUCHED across 100 nights (${tier}) (assert)`);
  ok(account.rep === 500, `rep untouched by 100 nights of digging (${tier})`);
  return { avgLoss: totalLossFrac / 100, dugNights, bankedNights, dreamStains: account.dreamStains.length };
}

const rough = runArm('street', null, 1234);
const best = runArm('lockup', 'spot-trike-cab', 9876);
console.log(`  rough (street): avg loss ${(rough.avgLoss * 100).toFixed(1)}%, dug ${rough.dugNights}/100 nights`);
console.log(`  best  (lockup): avg loss ${(best.avgLoss * 100).toFixed(1)}%, dug ${best.dugNights}/100 nights`);
ok(rough.avgLoss > best.avgLoss,
  'ACCEPTANCE: sleeping rough loses more on average than the best spot across 100 nights');
ok(rough.avgLoss > 0.20, 'rough sleeping is genuinely dangerous (>20% average loss)');
ok(best.avgLoss < 0.25, 'the best spot genuinely defends (<25% average loss)');
ok(rough.dreamStains > 0, 'dug sleepers wake to dream stains on the owner');
ok(best.bankedNights > 50, 'un-dug nights bank cash toward status (§3.6 sleep is the save)');

// ---------- digger nerve: Kid Gloves never risks a shelter bed ----------
{
  const account = createAccount(0);
  const rng = lcg(777);
  let kidGlovesDigs = 0;
  for (let n = 0; n < 200; n += 1) {
    const character = createCharacter('nerve');
    character.cash = 1000; character.zone = 'core';
    character.sleepSpotId = 'spot-shelter-bed';
    const report = simulateNight({
      account, character, placement: placementFor(character, registry), rng, at: n,
    });
    kidGlovesDigs += report.digs.filter((d) => d.diggerId === 'digger-kidgloves').length;
  }
  ok(kidGlovesDigs === 0, 'Kid Gloves (nerve 1) never digs a shelter bed (rank 3) in 200 nights');
  ok(DIGGERS.length >= 3, 'scripted digger roster exists in SP');
}

// ---------- rendering helper is stub-safe ----------
{
  const calls = [];
  const ctx = {
    save() {}, restore() {}, translate() {},
    fillRect(...a) { calls.push(a); }, set fillStyle(v) {}, get fillStyle() { return ''; },
  };
  drawSleeper(ctx, { x: 5, y: 6 });
  ok(calls.length >= 4, 'drawSleeper renders a body with plain canvas calls');
}

console.log(`\n${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
