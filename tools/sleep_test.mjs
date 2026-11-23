// Headless acceptance test — WO-009 SLEEP + DUG, rebuilt under
// the CHANCE DOCTRINE (docs/CHANCE-DOCTRINE.md). No flat chance
// rolls remain: nights are DEALT from seeded bags (roster,
// routes, windows, weather, sweep) and resolve DETERMINISTICALLY
// from digger movement + exposure accumulation against the
// spot's physical properties. Acceptance: same seed → identical
// night report; across 100 dealt nights rough sleeping loses
// several times more than the best spot on average; every dig
// names its cause; the locker is never touched.
// Run: node tools/sleep_test.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import {
  createAccount, createCharacter, lockerDeposit,
} from '../client/js/stain.js';
import {
  SLEEP_DIALS, SPOT_TIERS, tierRank, createSpot, createSpotRegistry,
  placementFor, createSleeperStore, beginSleep, simulateNight, dealNight,
  drawSleeper, DIGGERS, NIGHT_WEATHER, ROUTES, physicsForTier, spotVisibility,
  SWEEP_START_FRACTIONS,
} from '../client/js/sleep.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// ---------- the offence is gone ----------
console.log('WO-009 chance doctrine: the flat rolls are deleted');
ok(SLEEP_DIALS.digChanceByTier === undefined, 'digChanceByTier is DELETED');
ok(SLEEP_DIALS.prowlChancePerHour === undefined, 'prowlChancePerHour is DELETED');
ok(SLEEP_DIALS.hazardChancePerHour === undefined, 'hazardChancePerHour is DELETED');
ok(DIGGERS.every((d) => d.findBonus === undefined && d.perception > 0 && d.barrierBudgetMin > 0),
  'diggers carry perception + barrier budget (time stats), not find bonuses');

// ---------- the ladder is physics now (§3.6) ----------
console.log('WO-009 sleep ladder: quality is physical, not a percentage');
ok(SPOT_TIERS.join(',') === 'street,doorway,squat,shelter,couch,lockup',
  'ladder order: street < doorway < squat < shelter < couch < lockup');
let visOk = true; let barrierOk = true;
for (let i = 1; i < SPOT_TIERS.length; i += 1) {
  const prev = physicsForTier(SPOT_TIERS[i - 1]); const cur = physicsForTier(SPOT_TIERS[i]);
  if (!(spotVisibility(cur) < spotVisibility(prev))) visOk = false;
  if (!(cur.barrierMin > prev.barrierMin)) barrierOk = false;
}
ok(visOk, 'composed visibility strictly decreases up the ladder (concealment/light/noise)');
ok(barrierOk, 'barrier time-cost strictly increases up the ladder');
ok(tierRank('lockup') === 5 && tierRank('street') === 0, 'tier ranks match the ladder');

// ---------- placement: chosen spot vs where they lie ----------
const registry = createSpotRegistry([
  createSpot({ id: 'spot-shelter-bed', zone: 'core', x: 100, y: 50, tier: 'shelter', label: 'Shelter bed' }),
  createSpot({ id: 'spot-trike-cab', zone: 'core', x: 140, y: 120, tier: 'lockup', label: 'Trike cab' }),
  createSpot({ id: 'spot-couch', zone: 'core', x: 500, y: 46, tier: 'couch', label: 'Couch' }),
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

// ---------- the dealt night: scoutable, finite, replayable ----------
console.log('WO-009 the dealt night: input randomness only, from finite bags');
{
  const n1 = dealNight(42); const n2 = dealNight(42);
  ok(JSON.stringify(n1) === JSON.stringify(n2), 'same seed deals the identical night');
  ok(JSON.stringify(dealNight(42)) !== JSON.stringify(dealNight(43)), 'a different seed deals a different night');
  ok(n1.roster.length <= SLEEP_DIALS.rosterDraws, 'roster size is bounded by the bag draw');
  ok(new Set(n1.roster.map((r) => r.diggerId)).size === n1.roster.length,
    'roster drawn without replacement — no digger twice');
  ok(new Set(n1.roster.map((r) => r.routeId)).size === n1.roster.length,
    'routes drawn without replacement — no route shared');
  ok(n1.roster.every((r) => ROUTES.some((rt) => rt.id === r.routeId)
    && r.windowStart >= DIGGERS.find((d) => d.id === r.diggerId).hours[0]
    && r.windowEnd <= DIGGERS.find((d) => d.id === r.diggerId).hours[1]),
  'every dealt window sits inside the digger\'s span, on a real route');
  ok(Object.values(NIGHT_WEATHER).some((w) => w.id === n1.weather.id), 'weather is a bag card, shown as-is');
  ok(n1.bag.rosterCards === DIGGERS.length + SLEEP_DIALS.rosterBlankCards
    && n1.bag.weatherCards === 7 && n1.bag.sweepCards === 4,
  'the bag composition itself is public knowledge (scoutable)');
  let rosterVaries = false; let weatherVaries = false;
  const seenR = new Set(); const seenW = new Set();
  for (let s = 0; s < 60; s += 1) {
    const n = dealNight(2000 + s);
    seenR.add(n.roster.map((r) => r.diggerId).join(','));
    seenW.add(n.weather.id);
  }
  rosterVaries = seenR.size > 10; weatherVaries = seenW.size >= 3;
  ok(rosterVaries && weatherVaries, 'across 60 seeds the deal genuinely varies (rosters and weather)');
}

// ---------- determinism: same dealt night + same spot = same outcome ----------
console.log('WO-009 determinism: replaying a seed replays the night');
function runOnce(seed, spotId) {
  const account = createAccount(0);
  account.rep = 500;
  lockerDeposit(account, { item: 'spare-key', qty: 1 });
  const character = createCharacter('det');
  character.cash = 1000; character.zone = 'core'; character.x = 33; character.y = 44;
  if (spotId) character.sleepSpotId = spotId;
  return simulateNight({ account, character, placement: placementFor(character, registry), seed });
}
{
  const a = runOnce(42, null); const b = runOnce(42, null);
  ok(JSON.stringify(a) === JSON.stringify(b),
    'same seed + same spot → byte-identical night report (digs, exposures, cash)');
  const c = runOnce(42, 'spot-shelter-bed'); const d = runOnce(42, 'spot-shelter-bed');
  ok(JSON.stringify(c) === JSON.stringify(d), 'determinism holds at a chosen spot too');
  const night = dealNight(777);
  const e = simulateNight({
    account: createAccount(0), character: Object.assign(createCharacter('pre'), { cash: 1000, zone: 'core', x: 33, y: 44 }),
    placement: pLying, night,
  });
  const f = simulateNight({
    account: createAccount(0), character: Object.assign(createCharacter('pre'), { cash: 1000, zone: 'core', x: 33, y: 44 }),
    placement: pLying, night,
  });
  ok(JSON.stringify(e) === JSON.stringify(f), 'a pre-dealt night object replays identically (scout, then sleep)');
}

// ---------- named cause: a hand-dealt night, traced end to end ----------
console.log('WO-009 traceability: every dig names digger, route, hour, exposure');
{
  const shovelNight = {
    seed: 1, weather: NIGHT_WEATHER.clear, sweep: null,
    roster: [{
      diggerId: 'digger-shovel', name: 'Shovel', routeId: 'route-hastings',
      windowStart: 0, windowEnd: 7, perception: 1.3, barrierBudgetMin: 120,
      searchRadiusPx: 95, speedPxPerHour: 230,
    }],
    bag: { rosterCards: 5, rosterDraws: 3, weatherCards: 7, sweepCards: 4 },
  };
  const account = createAccount(0);
  const character = createCharacter('trace');
  character.cash = 1000; character.zone = 'core'; character.x = 33; character.y = 44;
  const report = simulateNight({ account, character, placement: pLying, night: shovelNight });
  ok(report.dug && report.digs.length >= 1, 'Shovel on the Hastings crawl finds the street sleeper');
  const dig = report.digs[0];
  ok(dig.diggerId === 'digger-shovel' && dig.routeId === 'route-hastings'
    && typeof dig.hour === 'number' && dig.exposure >= SLEEP_DIALS.detectionThreshold,
  'the dig names its cause: digger, route, hour, exposure at/over threshold');
  ok(dig.cause.includes('Shovel') && dig.cause.includes('route-hastings'),
    'the cause string reads as the receipt for the loss (doctrine rule 5)');
  ok(dig.fraction >= 0.10 && dig.fraction <= 0.90, 'what a dig DOES is unchanged: 10–90% of cash on hand');
  const exp = report.exposures.find((x) => x.diggerId === 'digger-shovel');
  ok(exp && exp.exposure === dig.exposure && exp.dug === true, 'the exposure ledger matches the dig');
}

// ---------- the sweep: dealt, and it only moves on rough sleepers ----------
{
  const sweepNight = {
    seed: 2, weather: NIGHT_WEATHER.clear,
    sweep: { routeId: 'route-hastings', hour: 0 }, roster: [],
    bag: { rosterCards: 5, rosterDraws: 3, weatherCards: 7, sweepCards: 4 },
  };
  const a1 = createAccount(0);
  const c1 = createCharacter('swept');
  c1.cash = 1000; c1.zone = 'core'; c1.x = 33; c1.y = 44;
  const rough = simulateNight({ account: a1, character: c1, placement: pLying, night: sweepNight });
  ok(rough.movedOn && rough.movedOn.routeId === 'route-hastings' && rough.movedOn.hour === 0,
    'the dealt sweep reaches a street sleeper and moves them on — route and hour named');
  ok(rough.totalStolen === 0 && rough.cashAfter === 1000, 'moved on is not dug: cash untouched');
  const a2 = createAccount(0);
  const c2 = createCharacter('sheltered');
  c2.cash = 1000; c2.zone = 'core'; c2.sleepSpotId = 'spot-shelter-bed';
  const sheltered = simulateNight({
    account: a2, character: c2, placement: placementFor(c2, registry), night: sweepNight,
  });
  ok(sheltered.movedOn === null, 'the same sweep passes a shelter bed by (rough tiers only)');
}

// ---------- Wave-3: the move-on repair (Session Two F1's second half) ----------
// Session Two measured move-ons at 0 across 7,200+ dealt
// nights while digs dealt 607/3,600. The probe
// (skidz-wave3-scratch/probe_moveon.mjs) found TWO defects,
// not rarity: (1) REACH — the sweep always entered its
// route at position 0 and covered ≤350px in its hour, while
// the loop's projected placements sit hundreds of px along
// their routes: over 600 dealt nights the sweep never once
// came within its 110px radius (best approach 184px).
// (2) THRESHOLD — at sweepDetectionPerHour 3.2 a doorway
// sleeper dead-centre under the lamp peaked at 0.718
// exposure (clear) / 0.854 (storm), under the 1.0 threshold
// on ANY pass: the doorway tier could never be moved on.
// The repair: the sweep's start is DEALT from a finite bag
// of route-length fractions (face-up on the night card as
// startPx), and the rate is recalibrated to 5.6 — the
// tiers part by ticks-in-radius (street crosses at 2,
// doorway at 3; a one-tick glance stays under for both).
console.log('Wave-3 move-on repair: the sweep starts where the route needs it');
{
  // The dealt start is on the face of the card, from the bag.
  const lengthOf = (route) => route.waypoints.reduce((L, w, i) => (i === 0 ? 0
    : L + Math.hypot(w[0] - route.waypoints[i - 1][0], w[1] - route.waypoints[i - 1][1])), 0);
  const seenStarts = new Set();
  let startsOk = true; let swept = 0;
  for (let s = 0; s < 240; s += 1) {
    const n = dealNight(31000 + s);
    if (!n.sweep) continue;
    swept += 1;
    const L = lengthOf(ROUTES.find((r) => r.id === n.sweep.routeId));
    const legal = SWEEP_START_FRACTIONS.map((f) => Math.round(f * L));
    if (!legal.includes(n.sweep.startPx)) startsOk = false;
    seenStarts.add(n.sweep.startPx);
  }
  ok(swept > 30 && startsOk, `every dealt sweep carries a startPx from the fraction bag (${swept} sweeps in 240 nights)`);
  ok(seenStarts.size >= 3, `the start bag genuinely varies (distinct starts: ${[...seenStarts].sort((a, b) => a - b).join(', ')})`);

  // The doorway tier, dead-centre: impossible before, fires now.
  const doorNight = {
    seed: 9, weather: NIGHT_WEATHER.clear, roster: [],
    sweep: { routeId: 'route-hastings', hour: 0, startPx: 400 },
    bag: { rosterCards: 5, rosterDraws: 3, weatherCards: 7, sweepCards: 4 },
  };
  const da = createAccount(0);
  const dc = createCharacter('doored');
  dc.cash = 1000; dc.zone = 'core';
  const door = simulateNight({
    account: da, character: dc, night: doorNight,
    placement: { zone: 'core', x: 500, y: 40, tier: 'doorway', spotId: null, kind: 'in-place' },
  });
  ok(door.movedOn && door.movedOn.routeId === 'route-hastings' && door.movedOn.startPx === 400,
    'a doorway sleeper dead-centre on the sweep’s path IS moved on — the record names route, hour and the dealt start');

  // The distribution at the loop's own projected placements
  // (S6b seam: spawn0 street (58.4, 262.8), spawn1 doorway
  // (324.9, 262.8) in route frame): move-ons now OCCUR, with
  // records; the shelter control at the same ground stays 0
  // (the rough-tiers law is untouched).
  const countMoveOns = (placement) => {
    let n = 0;
    for (let s = 0; s < 600; s += 1) {
      const acc = createAccount(0);
      const ch = createCharacter('dist');
      ch.cash = 1000; ch.zone = 'core';
      const r = simulateNight({ account: acc, character: ch, placement, seed: `wave3:${s}` });
      if (r.movedOn) n += 1;
    }
    return n;
  };
  const streetCount = countMoveOns({ zone: 'core', x: 58.4, y: 262.8, tier: 'street', spotId: null, kind: 'in-place' });
  const doorwayCount = countMoveOns({ zone: 'core', x: 324.9, y: 262.8, tier: 'doorway', spotId: null, kind: 'in-place' });
  const shelterCount = countMoveOns({ zone: 'core', x: 58.4, y: 262.8, tier: 'shelter', spotId: null, kind: 'in-place' });
  ok(streetCount >= 1, `move-ons OCCUR at the loop's street placement across 600 dealt nights (count: ${streetCount}; was 0 in 7,200+)`);
  ok(doorwayCount >= 1, `move-ons OCCUR at the loop's doorway placement across 600 dealt nights (count: ${doorwayCount}; the tier was unreachable at any placement)`);
  ok(shelterCount === 0, 'the shelter control at the same ground: still 0 — the sweep only moves on rough sleepers');
}

// ---------- Kid Gloves: nerve as a barrier-budget rule ----------
console.log('WO-009 Kid Gloves: he will not spend what a shelter bed costs');
{
  const kgNight = {
    seed: 3, weather: NIGHT_WEATHER.clear, sweep: null,
    roster: [{
      diggerId: 'digger-kidgloves', name: 'Kid Gloves', routeId: 'route-hastings',
      windowStart: 0, windowEnd: 3, perception: 0.85, barrierBudgetMin: 10,
      searchRadiusPx: 80, speedPxPerHour: 240,
    }],
    bag: { rosterCards: 5, rosterDraws: 3, weatherCards: 7, sweepCards: 4 },
  };
  const account = createAccount(0);
  const character = createCharacter('nerve');
  character.cash = 1000; character.zone = 'core'; character.sleepSpotId = 'spot-shelter-bed';
  const report = simulateNight({
    account, character, placement: placementFor(character, registry), night: kgNight,
  });
  const exp = report.exposures.find((x) => x.diggerId === 'digger-kidgloves');
  ok(report.digs.length === 0 && exp && exp.gaveUp === true,
    'Kid Gloves engages the shelter bed, spends his whole barrier budget, and walks on — no dig');
  ok(exp.barrierPaidMin === 10, 'he spent exactly his budget (10 min) against the shelter\'s 20 min barrier');
  let kgDigs = 0;
  for (let s = 0; s < 200; s += 1) {
    const acc = createAccount(0);
    const ch = createCharacter('nerve');
    ch.cash = 1000; ch.zone = 'core'; ch.sleepSpotId = 'spot-shelter-bed';
    const r = simulateNight({ account: acc, character: ch, placement: placementFor(ch, registry), seed: 5000 + s });
    kgDigs += r.digs.filter((dg) => dg.diggerId === 'digger-kidgloves').length;
  }
  ok(kgDigs === 0, 'across 200 dealt nights Kid Gloves never digs a shelter bed');
}

// ---------- the 100-dealt-night acceptance ----------
console.log('WO-009 acceptance: 100 dealt nights (varied seeds), rough vs the ladder');
function runArm(spotId, seeds) {
  const account = createAccount(0);
  account.rep = 500;
  lockerDeposit(account, { item: 'spare-key', qty: 1 });
  lockerDeposit(account, { item: 'mums-photo', qty: 1 });
  const lockerBefore = JSON.stringify(account.locker);
  let totalLossFrac = 0; let dugNights = 0; let bankedNights = 0; let causeOk = true;
  for (const seed of seeds) {
    const character = createCharacter('sim');
    character.cash = 1000;
    character.zone = 'core'; character.x = 33; character.y = 44;
    if (spotId) character.sleepSpotId = spotId;
    const report = simulateNight({
      account, character, placement: placementFor(character, registry), seed,
    });
    totalLossFrac += report.totalStolen / 1000;
    if (report.dug) dugNights += 1;
    if (report.cashBankedTowardStatus > 0) bankedNights += 1;
    for (const d of report.digs) {
      if (!(d.fraction >= 0.10 && d.fraction <= 0.90)) causeOk = false;
      if (!d.diggerId || !d.routeId || typeof d.hour !== 'number'
        || !(d.exposure >= SLEEP_DIALS.detectionThreshold) || !d.cause) causeOk = false;
    }
    if (JSON.stringify(account.locker) !== lockerBefore) {
      ok(false, `LOCKER UNTOUCHED — violated on seed ${seed} (${spotId || 'street'})`);
      break;
    }
    if (account.rep !== 500) { ok(false, 'digging never touches rep'); break; }
  }
  ok(JSON.stringify(account.locker) === lockerBefore, `LOCKER UNTOUCHED across 100 dealt nights (${spotId || 'street'})`);
  ok(account.rep === 500, `rep untouched by 100 dealt nights (${spotId || 'street'})`);
  return { avgLoss: totalLossFrac / seeds.length, dugNights, bankedNights, causeOk, dreamStains: account.dreamStains.length };
}

const seeds = Array.from({ length: 100 }, (_, i) => 1000 + i);
const rough = runArm(null, seeds);
const shelter = runArm('spot-shelter-bed', seeds);
const couch = runArm('spot-couch', seeds);
const best = runArm('spot-trike-cab', seeds);
console.log(`  rough   (street): avg loss ${(rough.avgLoss * 100).toFixed(1)}%, dug ${rough.dugNights}/100 nights`);
console.log(`  shelter (bed):    avg loss ${(shelter.avgLoss * 100).toFixed(1)}%, dug ${shelter.dugNights}/100 nights`);
console.log(`  couch:            avg loss ${(couch.avgLoss * 100).toFixed(1)}%, dug ${couch.dugNights}/100 nights`);
console.log(`  best    (lockup): avg loss ${(best.avgLoss * 100).toFixed(1)}%, dug ${best.dugNights}/100 nights`);
ok(rough.avgLoss > shelter.avgLoss && shelter.avgLoss > couch.avgLoss && couch.avgLoss > best.avgLoss,
  'ACCEPTANCE: the ladder orders by physics across 100 dealt nights (street > shelter > couch > lockup loss)');
ok(rough.avgLoss > 3 * best.avgLoss,
  'ACCEPTANCE: rough sleeping loses several times more than the best spot on average');
ok(rough.avgLoss > 0.20, 'rough sleeping is genuinely dangerous (>20% average loss)');
ok(best.avgLoss < 0.25, 'the best spot genuinely defends (<25% average loss)');
ok(rough.causeOk && shelter.causeOk && couch.causeOk && best.causeOk,
  'EVERY dig in 400 dealt nights names digger, route, hour and exposure; fractions stay 10–90%');
ok(rough.dreamStains > 0, 'dug sleepers wake to dream stains on the owner');
ok(best.bankedNights > 50, 'un-dug nights bank cash toward status (§3.6 sleep is the save)');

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
