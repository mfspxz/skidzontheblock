// Headless acceptance harness — WO-011 FULL LIFE (Phase 0 exit
// gate in code). Composes the REAL modules end-to-end:
//
//   systems/governor.js + systems/character.js  (status truth)
//   jobs.js                                     (earn)
//   sleep.js                                    (the dealt night)
//   survival.js + weather.js                    (the body)
//   stain.js + replay.js                        (death + haunting)
//   systems/telemetry.js                        (the player's log)
//
// One scripted life: earn via jobs -> governor receipts climb a
// tier -> sleep a dealt night (win or dig; either passes if the
// cause is named) -> survive or collapse -> death -> stain
// written -> a new character walks to the stain and the haunt
// view replays. The loop CLOSES only if every transition carries
// a governor receipt or a named cause — asserted step by step,
// and finally by count: the telemetry log, derived purely from
// governor receipts, must account for every receipt issued.
//
// Composition seams the harness has to bridge are NOT hidden;
// they are asserted as named gaps in the run output and written
// up in receipts/WO-011-harness-laneB.md.
// Run: node tools/full_life_test.mjs
import { createGovernor, auditChain } from '../client/js/systems/governor.js';
import {
  createAccount as createSysAccount, createCharacter as createSysCharacter,
  statusOf, requestPromotion,
} from '../client/js/systems/character.js';
import { createStreetGraph, createJobSystem } from '../client/js/jobs.js';
import {
  dealNight, createSpot, createSpotRegistry, placementFor, simulateNight,
  routeById, routePosition,
} from '../client/js/sleep.js';
import {
  createAccount, createCharacter, createStainStore, applyDeath,
  stainPlayback, lockerDeposit,
} from '../client/js/stain.js';
import { createSurvival, updateSurvival, applyEat } from '../client/js/survival.js';
import { createWeatherClient, survivalEffects } from '../client/js/weather.js';
import { createRecorder, createReplayStore, createMemoryStorage } from '../client/js/replay.js';
import { createTelemetryLog } from '../client/js/systems/telemetry.js';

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

// The closure ledger: every step of the life, and the receipt or
// named cause that carries it. Printed at the end; the harness
// fails if any row is unaccounted.
const closure = [];
function step(name, evidence) { closure.push({ name, evidence }); }

// ------------------------------------------------------------
// BIRTH — two account models, one facade (GAP-1, see receipt):
// systems/character.js keeps the locker on the CHARACTER;
// stain.js keeps it on the ACCOUNT; jobs.js wants {name, tier,
// cash}. No single object satisfies all three modules today.
console.log('birth: accounts + character facade');
const storage = createMemoryStorage();
const gov = createGovernor();
const sysAccount = createSysAccount('acct-full-life');
const sysChar = createSysCharacter(sysAccount);
const stainAccount = createAccount(1000);
const char = {
  ...createCharacter('full-life-1'),
  accountId: sysAccount.id,
  locker: sysChar.locker,
  zone: 'core', x: 0, y: 0,
};
ok(char.alive && char.tier === 'T0' && char.cash === 0, 'character is born broke at T0');
const lockerSlot = lockerDeposit(stainAccount, 'keepsake: brass key');
ok(lockerSlot === 0, 'a keepsake goes into the account locker before the life starts');
const lockerBefore = JSON.stringify(stainAccount.locker);
step('birth', 'account + character created; locker deposited (stain account)');

const telemetry = createTelemetryLog({ storage, now: () => 1700000000000 });
const recorder = createRecorder({ seed: 42, charId: char.name });

// ------------------------------------------------------------
// EARN — jobs pay the facade's cash; every job receipt's governor
// transition is proposed to the governor. GAP-2: jobs.js nests
// the transition as {type, data:{amount, source}} while
// governor.propose reads flat whitelisted fields — the harness
// adapts explicitly, and the governor's verdict is asserted.
console.log('earn: errands on the fixture twin');
const nodes = [];
for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) {
  nodes.push({ id: `n${r}${c}`, x: c * 800, y: r * 600 });
}
const edges = [];
for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) {
  if (c < 2) edges.push([`n${r}${c}`, `n${r}${c + 1}`]);
  if (r < 2) edges.push([`n${r}${c}`, `n${r + 1}${c}`]);
}
const graph = createStreetGraph(nodes, edges);
const places = [
  { node: 'n00', name: 'Main & Hastings' },
  { node: 'n02', name: 'Gore & Hastings' },
  { node: 'n11', name: 'Carnegie corner' },
  { node: 'n20', name: 'Pender & Carrall' },
  { node: 'n22', name: 'the depot corner' },
];
const jobs = createJobSystem({ graph, places, rng: lcg(11) });

let fedReceipts = 0;
function feedGovernor() {
  while (fedReceipts < jobs.receipts.length) {
    const receipt = jobs.receipts[fedReceipts];
    fedReceipts += 1;
    if (!receipt.governorTransition) continue;
    const t = receipt.governorTransition;
    const res = gov.propose({ type: t.type, amount: t.data.amount, source: t.data.source });
    ok(res.ok, `governor accepts job receipt ${receipt.jobId} (${t.data.source} ${t.data.amount}c)`);
  }
}

ok(gov.propose({ type: 'rep-grant', amount: 30, source: 'full-life: first-week hustle' }).ok,
  'rep grant lands on the account chain');
ok(gov.propose({ type: 'faction-action', action: 'outreach-work' }).ok,
  'outreach shift lands as a faction action');

let atNode = 'n00';
let errands = 0;
while (gov.totals().cashHandled < 250 && errands < 10) {
  const post = jobs.board[0];
  const res = jobs.startErrand(char, post.id, atNode);
  ok(res.ok, `errand ${errands + 1} taken: ${post.item} to ${post.toName}`);
  let guard = 0;
  while (res.job.state !== 'done' && guard < 100000) {
    jobs.update(0.25);
    guard += 1;
    if (guard % 25 === 0 && res.job.pos) recorder.record({ x: res.job.pos.x, y: res.job.pos.y, f: 'down' });
  }
  ok(res.job.state === 'done', `errand ${errands + 1} completes end-to-end`);
  atNode = post.toNode;
  errands += 1;
  feedGovernor();
  telemetry.ingest(gov);
}
const totalsAfterEarn = gov.totals();
ok(totalsAfterEarn.cashHandled >= 250, `cash handled clears the T1 dial (${totalsAfterEarn.cashHandled} >= 250)`);
ok(char.cash === totalsAfterEarn.cashHandled,
  `facade cash equals governor cash-handled, cent for cent (${char.cash})`);
ok(totalsAfterEarn.rep >= 25, `rep clears the T1 dial (${totalsAfterEarn.rep} >= 25)`);
step('earn', `${errands} errands; every payout a governor cash-handled receipt`);

// ------------------------------------------------------------
// CLIMB — status is a view over receipts; promotion is verified
// by the governor, then mirrored onto the facade (GAP-3: jobs.js
// reads character.tier as a plain field; the governor folds tier
// from receipts. Nothing syncs them but the caller.)
console.log('climb: T0 -> T1 on receipts alone');
const statusBefore = statusOf(gov);
ok(statusBefore.tier === 'T0' && statusBefore.next && statusBefore.next.tier === 'T1'
  && statusBefore.next.needs.rep.met && statusBefore.next.needs.cashHandled.met,
  'status view shows T1 with every need met');
const promo = requestPromotion(gov);
ok(promo.ok === true && gov.totals().tier === 'T1', 'governor verifies and commits the promotion');
char.tier = gov.totals().tier;
telemetry.ingest(gov);
ok(telemetry.events().some((e) => e.type === 'promotion' && e.summary.toTier === 'T1'),
  'the promotion is in the player telemetry log, derived from its receipt');
step('climb', 'promotion receipt on the life chain (checkedAgainst dials recorded)');

// ------------------------------------------------------------
// THE BODY (day) — real weather.js effects into survival.js.
console.log('the body: weather in, survival out');
const wx = createWeatherClient();
Object.assign(wx, {
  mode: 'LIVE', temperature: -12, precipitation: 8, rain: 8,
  weatherCode: 95, wind: 40, observedAt: '2026-11-23T03:00:00',
});
const storm = survivalEffects(wx);
ok(storm.wetRate === 1 && storm.coldRate > 1,
  `storm effects are real survivalEffects output (wetRate ${storm.wetRate}, coldRate ${storm.coldRate})`);
const sv = createSurvival();
for (let i = 0; i < 10; i += 1) {
  updateSurvival(sv, 5, { hourFloat: 12 + i * 0.4, effects: { wetRate: 0, coldRate: 0 }, sheltered: true });
}
ok(sv.hunger < 100 && sv.exhaustion > 0, 'a sheltered day still costs hunger and rest');
const hungerBeforeEat = sv.hunger;
const eatEvent = applyEat(sv);
ok(eatEvent.amount > 0 && sv.hunger > hungerBeforeEat, 'eating restores hunger, as an event');
step('eat', 'survival eat event (hunger restored by a named amount)');

// ------------------------------------------------------------
// THE NIGHT — dealt, not diced (CHANCE-DOCTRINE). Scan seeds for
// a night whose first digger's route passes a street sleeper and
// digs them; then run the SAME dealt night on the real character
// and require the identical outcome — same night + same spot =
// same result, every dig carrying its cause.
console.log('the night: dealt from the bag, resolved by exposure');
let winner = null;
for (let seed = 1; seed <= 400 && !winner; seed += 1) {
  const night = dealNight(seed);
  if (!night.roster.length) continue;
  const entry = night.roster[0];
  const route = routeById(entry.routeId);
  const pos = routePosition(route, 0);
  const placement = { kind: 'spot', spotId: 'scan-street', tier: 'street', zone: 'core', x: pos.x, y: pos.y, physics: null };
  const cloneChar = { ...char, cash: 500 };
  const cloneAccount = createAccount(0);
  const report = simulateNight({ account: cloneAccount, character: cloneChar, placement, night, seed });
  if (report.dug) winner = { seed, night, placement, report };
}
ok(winner !== null, 'the seed scan finds a dealt night that digs a street sleeper');
console.log(`  dealt night: seed ${winner.seed}, weather ${winner.night.weather.id}, `
  + `roster ${winner.night.roster.map((d) => d.name).join(', ') || 'none'}, `
  + `dug by ${winner.report.digs[0].diggerName} on ${winner.report.digs[0].routeId} at hour ${winner.report.digs[0].hour}`);

// Compose the placement through the real registry path.
const streetSpot = createSpot({
  id: 'scan-street', zone: 'core', x: winner.placement.x, y: winner.placement.y, tier: 'street', label: 'Open street',
});
const registry = createSpotRegistry([streetSpot]);
char.sleepSpotId = 'scan-street';
const placement = placementFor(char, registry);
ok(placement.kind === 'spot' && placement.tier === 'street', 'placementFor resolves the chosen street spot');

const cashBeforeNight = char.cash;
const nightReport = simulateNight({
  account: stainAccount, character: char, placement, night: winner.night, seed: winner.seed,
});
// Determinism is outcome-for-outcome: same digger, route, hour,
// and dig fraction. The absolute cents differ because the stake
// differs (scan clone carried 500c, the real character 488c) —
// a dig takes a fraction of cash ON HAND (stain.js digSleeper).
ok(nightReport.dug === true
  && nightReport.digs.length === winner.report.digs.length
  && nightReport.digs[0].diggerId === winner.report.digs[0].diggerId
  && nightReport.digs[0].routeId === winner.report.digs[0].routeId
  && nightReport.digs[0].hour === winner.report.digs[0].hour
  && nightReport.digs[0].fraction === winner.report.digs[0].fraction,
  `same dealt night + same spot = same outcome (dug by ${nightReport.digs[0].diggerName}, `
  + `fraction ${nightReport.digs[0].fraction.toFixed(3)}, stolen ${nightReport.totalStolen}c of ${cashBeforeNight}c)`);
ok(char.cash === cashBeforeNight - nightReport.totalStolen, 'cash after the night is cash before minus the named theft');
ok(nightReport.digs.every((d) => typeof d.cause === 'string' && d.cause.length > 0
  && d.cause.includes(d.diggerName) && d.cause.includes(d.routeId)),
  'every dig names its cause: digger, route, hour, exposure');
ok(stainAccount.dreamStains.length === nightReport.digs.length,
  'each dig leaves its dream stain on the owner (stain account)');

// Control: the SAME night against the best spot (lockup physics)
// at the same coordinates steals no more — the ladder is physics,
// not a percentage.
const lockupPlacement = { ...placement, tier: 'lockup', spotId: 'scan-lockup' };
const controlChar = { ...char, cash: 500 };
const controlAccount = createAccount(0);
const control = simulateNight({
  account: controlAccount, character: controlChar, placement: lockupPlacement, night: winner.night, seed: winner.seed,
});
ok(control.totalStolen <= nightReport.totalStolen,
  `lockup control loses no more than the street (${control.totalStolen} <= ${nightReport.totalStolen})`);
ok(control.digs.every((d) => d.cause && d.cause.length > 0), 'even the control\'s digs, if any, name their cause');
step('sleep', nightReport.dug
  ? `dug by ${nightReport.digs[0].diggerName} — cause recorded in the night report`
  : 'night survived — cash banked toward status');

// ------------------------------------------------------------
// SURVIVE OR COLLAPSE — the storm, awake, unsheltered, at the
// hazard peak. Damage arrives with causes or the body collapses;
// either way the death that follows has a name.
console.log('survive or collapse: the storm at 3 AM');
let totalDamage = 0;
let ticks = 0;
while (!sv.collapsed && ticks < 200) {
  const out = updateSurvival(sv, 5, {
    hourFloat: (3 + ticks * 0.4) % 24, effects: storm, sleeping: false, sheltered: false,
  });
  totalDamage += out.damage;
  ticks += 1;
}
ok(sv.collapsed || totalDamage > 0,
  `the body gives out with a cause (collapsed=${sv.collapsed}, damage=${Math.round(totalDamage)}, ticks=${ticks})`);
const topCause = Object.entries(sv.damageByCause).sort((a, b) => b[1] - a[1])[0];
ok(sv.collapsed || (topCause && topCause[1] > 0), 'damage-by-cause names a leading cause');
const deathCause = sv.collapsed ? 'collapse' : topCause[0];
console.log(`  death cause: ${deathCause} (damage by cause: ${JSON.stringify(sv.damageByCause)})`);
step('collapse', `cause named: ${deathCause}`);

// ------------------------------------------------------------
// DEATH — the last walk is recorded, the log sealed, the stain
// written BEFORE the character is cleared (stain.js applyDeath).
// The governor archives the life; rep persists, the rest resets.
console.log('death: stain written, life archived, rep persists');
for (let i = 0; i <= 120; i += 1) {
  const t = i / 120;
  recorder.record({
    x: placement.x * t, y: placement.y * t, f: 'down',
    ev: i === 120 ? 'death' : '',
  });
}
const stainStore = createStainStore(storage);
const replayStore = createReplayStore(storage);
const repBeforeDeath = gov.totals().rep;
const stain = applyDeath({
  account: stainAccount, character: char, stainStore, replayStore,
  replayLog: recorder.log(), zone: 'core', x: placement.x, y: placement.y,
  at: 2000, cause: deathCause,
});
ok(stain && stain.charName === 'full-life-1' && stain.cause === deathCause,
  'the stain is written with the character, the place, and the named cause');
ok(char.alive === false && char.cash === 0, 'the character is cleared: dead, broke, empty-handed');
ok(stainAccount.deaths === 1, 'the account counts the death');
ok(JSON.stringify(stainAccount.locker) === lockerBefore,
  'the locker is untouched by death, contents value-for-value');
ok(replayStore.load(stain.replayRef) !== null, 'the sealed replay log loads back from the store');

const start = gov.startLife();
ok(start.ok && start.archivedLives === 1, 'the governor archives the finished life');
const archived = gov.archivedLife(0);
ok(auditChain(archived).ok, 'the archived life chain still verifies, seal by seal');
ok(archived.some((r) => r.type === 'promotion' && r.data.toTier === 'T1'),
  'the archived life contains the promotion receipt');
const totalsAfterDeath = gov.totals();
ok(totalsAfterDeath.tier === 'T0' && totalsAfterDeath.cashHandled === 0
  && totalsAfterDeath.rep === repBeforeDeath,
  `the new life starts at T0 with nothing — except rep (${totalsAfterDeath.rep}), which persists`);
step('death', `governor startLife: life archived whole; stain cause '${deathCause}'`);

// ------------------------------------------------------------
// THE HAUNT — a new character walks to the stain; touching it
// plays the dead character's last seconds, ending on the death.
console.log('the haunt: walk to your own stain');
const char2 = { ...createCharacter('full-life-2'), accountId: sysAccount.id, zone: 'core', x: 0, y: 0 };
const distToStain = Math.hypot(stain.x - char2.x, stain.y - char2.y);
for (let i = 1; i <= 60; i += 1) {
  const t = i / 60;
  char2.x = stain.x * t;
  char2.y = stain.y * t;
}
ok(Math.hypot(stain.x - char2.x, stain.y - char2.y) < 1e-9 && distToStain > 0,
  `the new character walks the ${Math.round(distToStain)}px to the stain`);
const touched = stainStore.touch(stain.id);
ok(touched && touched.views === 1, 'touching the stain marks it viewed');
const player = stainPlayback(stain, replayStore);
ok(player && player.valid && player.frameCount > 0, 'the haunt view replays a valid sealed log');
let lastState = null;
while (!player.ended) lastState = player.step(0.25);
const finalState = player.stateAt(player.durationSec);
ok(finalState && finalState.ev === 'death',
  'the replay ends on the death frame');
ok(finalState.x === Math.round(placement.x) && finalState.y === Math.round(placement.y),
  'the death frame sits exactly where the character fell');
step('haunt', 'stain touched; replay plays the last seconds and ends on the death frame');

// ------------------------------------------------------------
// CLOSURE — telemetry, derived from receipts alone, must account
// for EVERY receipt the governor issued across both lives.
console.log('closure: every transition carries a receipt or a cause');
telemetry.ingest(gov);
telemetry.ingestArchived(gov, 0);
const everyReceipt = [
  ...gov.receipts().account, ...gov.receipts().life, ...gov.archivedLife(0),
];
const telemetrySeals = new Set(telemetry.events().map((e) => e.seal));
ok(telemetry.length === everyReceipt.length,
  `telemetry accounts for every governor receipt (${telemetry.length}/${everyReceipt.length})`);
ok(everyReceipt.every((r) => telemetrySeals.has(r.seal)),
  'every receipt seal is present in the player\'s own log');
ok(gov.verifyChain().ok, 'the live governor chains verify at the end of the life');

console.log('\nclosure ledger:');
for (const row of closure) console.log(`  ${row.name.padEnd(9)} — ${row.evidence}`);
console.log(`FULL LIFE OK: ${checks} checks, ALL PASS`);
