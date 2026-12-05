// Headless acceptance test — FULL-LIFE LIVE HARNESS
// (Lane D, Wave 9, Unit 2). Lane B's WO-011 harness
// (tools/full_life_test.mjs, 46/46) composed one scripted
// life from the REAL modules against a LOCAL governor:
// errands -> promotion -> dealt night -> collapse -> death
// -> haunt -> telemetry closure. This harness runs the
// SAME life with every governor move routed through the
// REAL WO-102 sync client (the DAWN-LIVE composition:
// propose = the sync client's propose, so each move
// applies provisionally to the local governor and queues
// in the persisted outbox in the same call), and proves
// at EVERY stage that the server fold == the local fold,
// as whole totals objects:
//
//   earn (rep-grant + faction-action + errand payouts)
//   climb (promotion T0 -> T1, verified from receipts)
//   the body + the dealt night (no governor moves — the
//     outbox must stay empty and the folds unmoved)
//   death: stain.js's own tithe (STAIN_DIALS.deathTithe)
//     lands as its governor transition (coordinator
//     ruling GAP-4: the governor account chain is
//     canonical for rep; the tithe is a negative
//     rep-grant in the exact amount stain.js's floor
//     arithmetic takes), then start-life rides the queue
//   dawn settlement of the death night (its one governor
//     move, the buff-longevity rep-grant) — exactly once
//   a SECOND client with the same identity and an empty
//     local governor pulls the same totals + archived
//     life count from the server
//
// The life runs twice: against the WO-102 harness service
// (real Worker fetch handler + FakeD1), and as a LIVE
// SMOKE against production
// (skidz-governor.cutecity.workers.dev) with a fresh
// smoke identity. All composed modules are read-only.
// Run: node tools/full_life_live_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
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
  stainPlayback, lockerDeposit, STAIN_DIALS,
} from '../client/js/stain.js';
import { createSurvival, updateSurvival, applyEat } from '../client/js/survival.js';
import { createWeatherClient, survivalEffects } from '../client/js/weather.js';
import { createRecorder, createReplayStore, createMemoryStorage } from '../client/js/replay.js';
import { createTelemetryLog } from '../client/js/systems/telemetry.js';
import {
  generateIdentity, createSyncClient, fetchTransport, SYNC_DIALS,
} from '../client/js/systems/sync.js';
import { transitionFromReceipt } from '../client/js/systems/adapter.js';
import { createDepotLedger } from '../client/js/depot.js';
import { createDawnLedger, settlementHeadline } from '../client/js/dawn.js';
import {
  BUFF_DIALS, createPieceStore, createBuffCrewStore, runDawnBuff,
} from '../client/js/buff.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
const HOUR = 3600000;
const STROKES = [{
  color: '#e927a9',
  points: [[10, 10], [30, 12], [50, 10], [70, 14], [90, 10], [110, 12]],
}];

// ----------------------------------------------------------------
// One full life, every governor move through the sync client.
// `rawTotals()` reads the server's raw /v1/totals body for the
// run's identity (envelope counts live there, not in the fold).
async function runLife({ identity, governor, client, rawTotals, nightKey, label }) {
  const storage = createMemoryStorage();
  // The facade governor the composed modules talk to: reads
  // hit the real local governor; every propose routes
  // through the sync client (provisional + queued).
  const syncGovernor = {
    propose: (t) => client.propose(t),
    totals: () => governor.totals(),
    receipts: (scope) => governor.receipts(scope),
    startLife: () => client.startLife(),
  };

  async function settle(stage) {
    const queued = client.status().pending;
    const res = await client.sync();
    ok(res.ok === true && res.diverged === false && res.pending === 0,
      `${label}/${stage}: sync settles the stage (${res.synced} envelopes, no divergence)`);
    ok(res.synced === queued, `${label}/${stage}: everything queued settled, nothing extra`);
    const pulled = await client.pullTotals();
    ok(pulled.ok === true && deepEq(pulled.totals, governor.totals()),
      `${label}/${stage}: server fold == local fold, whole totals object `
      + `(rep ${governor.totals().rep}, cash ${governor.totals().cashHandled}c, tier ${governor.totals().tier})`);
    return pulled;
  }

  // ---- BIRTH (Lane B's facade, GAP-1: three character
  // shapes, one merged object; locker on the account).
  console.log(`${label}: birth — accounts + character facade`);
  const sysAccount = createSysAccount(identity.accountId);
  const sysChar = createSysCharacter(sysAccount);
  const stainAccount = createAccount(1000);
  const char = {
    ...createCharacter('full-life-1'),
    accountId: sysAccount.id,
    locker: sysChar.locker,
    zone: 'core', x: 0, y: 0,
  };
  ok(char.alive && char.tier === 'T0' && char.cash === 0, `${label}: character is born broke at T0`);
  ok(lockerDeposit(stainAccount, 'keepsake: brass key') === 0, `${label}: a keepsake goes into the account locker`);
  const lockerBefore = JSON.stringify(stainAccount.locker);
  const telemetry = createTelemetryLog({ storage, now: () => 1700000000000 });
  const recorder = createRecorder({ seed: 42, charId: char.name });

  // ---- EARN — the two opening moves + errands on Lane B's
  // fixture twin (same graph, places, rng: deterministic
  // 238c + 250c = 488c), every payout through the adapter
  // into the sync client (GAP-2: the flat shape is
  // canonical; transitionFromReceipt finds it).
  console.log(`${label}: earn — errands, every payout over the wire`);
  ok(client.propose({ type: 'rep-grant', amount: 30, source: 'full-life: first-week hustle' }).ok,
    `${label}: rep grant proposed (provisional + queued)`);
  ok(client.propose({ type: 'faction-action', action: 'outreach-work' }).ok,
    `${label}: outreach shift proposed as a faction action`);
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
      const t = transitionFromReceipt(receipt);
      if (!t) continue;
      const res = client.propose(t);
      ok(res.ok, `${label}: governor accepts job receipt ${receipt.jobId} over the wire (${t.source} ${t.amount}c)`);
    }
  }
  let atNode = 'n00';
  let errands = 0;
  while (governor.totals().cashHandled < 250 && errands < 10) {
    const post = jobs.board[0];
    const res = jobs.startErrand(char, post.id, atNode);
    ok(res.ok, `${label}: errand ${errands + 1} taken: ${post.item} to ${post.toName}`);
    let guard = 0;
    while (res.job.state !== 'done' && guard < 100000) {
      jobs.update(0.25);
      guard += 1;
      if (guard % 25 === 0 && res.job.pos) recorder.record({ x: res.job.pos.x, y: res.job.pos.y, f: 'down' });
    }
    ok(res.job.state === 'done', `${label}: errand ${errands + 1} completes end-to-end`);
    atNode = post.toNode;
    errands += 1;
    feedGovernor();
  }
  const totalsAfterEarn = governor.totals();
  ok(totalsAfterEarn.cashHandled >= 250 && char.cash === totalsAfterEarn.cashHandled,
    `${label}: facade cash == governor cash-handled, cent for cent (${char.cash}c)`);
  ok(totalsAfterEarn.rep >= 25, `${label}: rep clears the T1 dial (${totalsAfterEarn.rep} >= 25)`);
  ok(client.status().pending === 4, `${label}: outbox holds the 4 earn moves (grant, action, 2 payouts)`);
  await settle('earn');

  // ---- CLIMB — promotion proposed through the facade, so
  // it rides the queue like everything else (GAP-3: tier
  // truth is the governor's fold; the facade mirrors it).
  console.log(`${label}: climb — T0 -> T1 on receipts alone`);
  const statusBefore = statusOf(governor);
  ok(statusBefore.tier === 'T0' && statusBefore.next && statusBefore.next.tier === 'T1'
    && statusBefore.next.needs.rep.met && statusBefore.next.needs.cashHandled.met,
    `${label}: status view shows T1 with every need met`);
  const promo = requestPromotion(syncGovernor);
  ok(promo.ok === true && governor.totals().tier === 'T1', `${label}: promotion verified and committed locally`);
  char.tier = governor.totals().tier;
  const pulledClimb = await settle('climb');
  ok(pulledClimb.totals.tier === 'T1', `${label}: the server fold carries the promotion (tier T1)`);

  // ---- THE BODY — real weather into survival. No governor
  // moves: the outbox must stay empty, the folds unmoved.
  console.log(`${label}: the body — weather in, survival out (no governor moves)`);
  const wx = createWeatherClient();
  Object.assign(wx, {
    mode: 'LIVE', temperature: -12, precipitation: 8, rain: 8,
    weatherCode: 95, wind: 40, observedAt: '2026-11-23T03:00:00',
  });
  const storm = survivalEffects(wx);
  ok(storm.wetRate === 1 && storm.coldRate > 1, `${label}: storm effects are real survivalEffects output`);
  const sv = createSurvival();
  for (let i = 0; i < 10; i += 1) {
    updateSurvival(sv, 5, { hourFloat: 12 + i * 0.4, effects: { wetRate: 0, coldRate: 0 }, sheltered: true });
  }
  const hungerBeforeEat = sv.hunger;
  const eatEvent = applyEat(sv);
  ok(eatEvent.amount > 0 && sv.hunger > hungerBeforeEat, `${label}: eating restores hunger, as an event`);
  ok(client.status().pending === 0, `${label}: the body made no governor moves (outbox empty)`);

  // ---- THE NIGHT — dealt, not diced (Lane B's seed scan,
  // verbatim): the same dealt night on the real character
  // reproduces the dig outcome-for-outcome.
  console.log(`${label}: the night — dealt from the bag, resolved by exposure`);
  let winner = null;
  for (let seed = 1; seed <= 400 && !winner; seed += 1) {
    const night = dealNight(seed);
    if (!night.roster.length) continue;
    const entry = night.roster[0];
    const route = routeById(entry.routeId);
    const pos = routePosition(route, 0);
    const placement = { kind: 'spot', spotId: 'scan-street', tier: 'street', zone: 'core', x: pos.x, y: pos.y, physics: null };
    const cloneChar = { ...char, cash: 500 };
    const report = simulateNight({ account: createAccount(0), character: cloneChar, placement, night, seed });
    if (report.dug) winner = { seed, night, placement, report };
  }
  ok(winner !== null, `${label}: the seed scan finds a dealt night that digs a street sleeper`);
  const streetSpot = createSpot({
    id: 'scan-street', zone: 'core', x: winner.placement.x, y: winner.placement.y, tier: 'street', label: 'Open street',
  });
  const registry = createSpotRegistry([streetSpot]);
  char.sleepSpotId = 'scan-street';
  const placement = placementFor(char, registry);
  const cashBeforeNight = char.cash;
  const nightReport = simulateNight({
    account: stainAccount, character: char, placement, night: winner.night, seed: winner.seed,
  });
  ok(nightReport.dug === true
    && nightReport.digs[0].diggerId === winner.report.digs[0].diggerId
    && nightReport.digs[0].fraction === winner.report.digs[0].fraction
    && char.cash === cashBeforeNight - nightReport.totalStolen,
    `${label}: same dealt night + same spot = same outcome (dug by ${nightReport.digs[0].diggerName}, `
    + `${nightReport.totalStolen}c of ${cashBeforeNight}c)`);
  ok(nightReport.digs.every((d) => typeof d.cause === 'string' && d.cause.includes(d.diggerName)),
    `${label}: every dig names its cause`);
  ok(client.status().pending === 0, `${label}: the night made no governor moves (outbox empty)`);

  // ---- COLLAPSE — the storm at the 3 AM peak.
  console.log(`${label}: survive or collapse — the storm at 3 AM`);
  let totalDamage = 0;
  let ticks = 0;
  while (!sv.collapsed && ticks < 200) {
    const out = updateSurvival(sv, 5, {
      hourFloat: (3 + ticks * 0.4) % 24, effects: storm, sleeping: false, sheltered: false,
    });
    totalDamage += out.damage;
    ticks += 1;
  }
  const topCause = Object.entries(sv.damageByCause).sort((a, b) => b[1] - a[1])[0];
  ok(sv.collapsed || (topCause && topCause[1] > 0), `${label}: the body gives out with a cause (collapsed=${sv.collapsed})`);
  const deathCause = sv.collapsed ? 'collapse' : topCause[0];

  // ---- DEATH — stain first (stain.js), then the tithe as
  // its governor transition (GAP-4), then start-life rides
  // the queue behind it.
  console.log(`${label}: death — stain, tithe, archive`);
  for (let i = 0; i <= 120; i += 1) {
    const t = i / 120;
    recorder.record({ x: placement.x * t, y: placement.y * t, f: 'down', ev: i === 120 ? 'death' : '' });
  }
  const stainStore = createStainStore(storage);
  const replayStore = createReplayStore(storage);
  const repBeforeDeath = governor.totals().rep;
  // Bring stain.js's bare rep ledger to the governor's
  // number so its own tithe arithmetic is exercised on the
  // real figure (Lane B's harness kept it at 0, where the
  // tithe is invisible; GAP-4 is the divergence this fixes).
  stainAccount.rep = repBeforeDeath;
  const stain = applyDeath({
    account: stainAccount, character: char, stainStore, replayStore,
    replayLog: recorder.log(), zone: 'core', x: placement.x, y: placement.y,
    at: 2000, cause: deathCause,
  });
  ok(stain && stain.cause === deathCause && char.alive === false && char.cash === 0,
    `${label}: the stain is written with the named cause; the character is cleared`);
  ok(JSON.stringify(stainAccount.locker) === lockerBefore, `${label}: the locker is untouched by death`);
  const tithe = repBeforeDeath - Math.floor(repBeforeDeath * (1 - STAIN_DIALS.deathTithe));
  ok(stainAccount.rep === repBeforeDeath - tithe,
    `${label}: stain.js tithed its own ledger (${repBeforeDeath} -> ${stainAccount.rep}, tithe ${tithe})`);
  const titheRes = client.propose({ type: 'rep-grant', amount: -tithe, source: 'death-tithe' });
  ok(titheRes.ok === true && governor.totals().rep === stainAccount.rep,
    `${label}: the tithe lands as a governor transition — both rep ledgers read ${governor.totals().rep} (GAP-4 reconciled)`);
  const start = client.startLife();
  ok(start.ok && start.archivedLives === 1, `${label}: start-life archives the life locally and queues behind the tithe`);
  ok(governor.totals().tier === 'T0' && governor.totals().cashHandled === 0
    && governor.totals().rep === repBeforeDeath - tithe,
    `${label}: the new life opens at T0/0 with the tithed rep persisting`);
  const pulledDeath = await settle('death');
  ok(pulledDeath.archivedLives === 1, `${label}: the server counts the archived life (1)`);

  // ---- THE HAUNT — local only, as in Lane B's harness.
  console.log(`${label}: the haunt — walk to your own stain`);
  const char2 = { ...createCharacter('full-life-2'), accountId: sysAccount.id, zone: 'core', x: 0, y: 0 };
  for (let i = 1; i <= 60; i += 1) {
    const t = i / 60;
    char2.x = stain.x * t;
    char2.y = stain.y * t;
  }
  const touched = stainStore.touch(stain.id);
  ok(touched && touched.views === 1, `${label}: touching the stain marks it viewed`);
  const player = stainPlayback(stain, replayStore);
  ok(player && player.valid && player.frameCount > 0, `${label}: the haunt view replays a valid sealed log`);
  while (!player.ended) player.step(0.25);
  const finalState = player.stateAt(player.durationSec);
  ok(finalState && finalState.ev === 'death'
    && finalState.x === Math.round(placement.x) && finalState.y === Math.round(placement.y),
    `${label}: the replay ends on the death frame, where the character fell`);

  // ---- DAWN — the death night settles. Composed from the
  // night's own artifacts: the death stain, the dealt dig
  // report, an empty (real) depot book, and a real dawn
  // buff pass. Settlement's one governor move rides the
  // queue; a second settle refuses before anything moves.
  console.log(`${label}: dawn — the death night settles, exactly once`);
  const buffStorage = createMemoryStorage();
  const pieces = createPieceStore(buffStorage);
  const crew = createBuffCrewStore(buffStorage);
  pieces.register({ surfaceId: 'wall-fulllife', strokes: STROKES, authorId: 'author-1', at: 0, precipMm: 0 });
  const buffResult = runDawnBuff({
    pieceStore: pieces, crewStore: crew, accountsById: { 'author-1': createAccount(0) },
    at: 72 * HOUR, rng: lcg(5),
  });
  const repAwarded = buffResult.buffed.reduce((sum, b) => sum + (b.repAwarded || 0), 0);
  ok(buffResult.buffed.length === 1 && repAwarded === BUFF_DIALS.longevityRepCap,
    `${label}: the dawn crew buffs 1 piece, longevity rep at the cap (${repAwarded})`);
  const dawn = createDawnLedger();
  const settledDawn = dawn.settleDawn({
    night: nightKey, at: 7, stains: [stain], digReports: [nightReport],
    buffResult, depotLedger: createDepotLedger(), governor: syncGovernor,
  });
  ok(settledDawn.ok === true, `${label}: the rite settles the death night`);
  const dd = settledDawn.settlement.data;
  ok(dd.stains.count === 1 && dd.stains.ids[0] === stain.id
    && dd.digs.count === nightReport.digs.length && dd.digs.totalStolen === nightReport.totalStolen
    && dd.depot.runs.length === 0 && dd.buffs.repAwarded === repAwarded,
    `${label}: the settlement folds the night's own artifacts (stain, digs ${dd.digs.totalStolen}c, buff ${repAwarded} rep)`);
  ok(governor.receipts().account[dd.governorRepReceipt - 1].data.source === 'buff-longevity',
    `${label}: the settlement names the governor receipt it made`);
  const headline = settlementHeadline(settledDawn.settlement);
  ok(headline.includes('1 stain laid') && headline.includes(`earned the block ${repAwarded} rep`),
    `${label}: headline reads off the settled receipt: ${headline}`);
  ok(governor.totals().rep === repBeforeDeath - tithe + repAwarded,
    `${label}: local fold post-dawn: rep ${governor.totals().rep} (tithed ${repBeforeDeath - tithe} + dawn ${repAwarded})`);
  await settle('dawn');
  const rawBefore = await rawTotals();
  const again = dawn.settleDawn({ night: nightKey, governor: syncGovernor });
  ok(again.ok === false && again.code === 'already-settled' && client.status().pending === 0,
    `${label}: second settle of the night refuses already-settled, queues nothing`);
  const resynced = await client.sync();
  const rawAfter = await rawTotals();
  ok(resynced.synced === 0 && rawAfter.envelopeCount === rawBefore.envelopeCount,
    `${label}: re-sync settles nothing new — the dawn grant exists exactly once on the wire (${rawAfter.envelopeCount} envelopes)`);

  // ---- CLOSURE (local) — telemetry, derived from receipts
  // alone, accounts for every receipt across both lives,
  // the tithe and the dawn grant included.
  console.log(`${label}: closure — telemetry accounts for every receipt`);
  telemetry.ingest(governor);
  telemetry.ingestArchived(governor, 0);
  const everyReceipt = [
    ...governor.receipts().account, ...governor.receipts().life, ...governor.archivedLife(0),
  ];
  const telemetrySeals = new Set(telemetry.events().map((e) => e.seal));
  ok(telemetry.length === everyReceipt.length && everyReceipt.every((r) => telemetrySeals.has(r.seal)),
    `${label}: telemetry accounts for every governor receipt (${telemetry.length}/${everyReceipt.length}), seal for seal`);
  ok(governor.verifyChain().ok && auditChain(governor.archivedLife(0)).ok,
    `${label}: live + archived chains verify at the end of the life`);

  return { stain, deathCause, repFinal: governor.totals().rep };
}

// ----------------------------------------------------------------
// Harness run: real Worker + FakeD1, real sync client.
console.log('harness run — full life vs the WO-102 harness service');
const env = { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60' };
function workerTransport() {
  return async (path, { method = 'GET', body } = {}) => {
    const init = { method, headers: { 'content-type': 'application/json' } };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
    return { status: res.status, body: await res.json() };
  };
}
{
  const made = await generateIdentity();
  ok(made.ok, 'harness identity generated (Ed25519 via WebCrypto)');
  const identity = made.identity;
  const governor = createGovernor();
  const transport = workerTransport();
  const client = createSyncClient({
    identity, governor, transport, storage: createMemoryStorage(),
  });
  const rawTotals = async () => {
    const res = await transport(`/v1/totals?account=${encodeURIComponent(identity.accountId)}`, { method: 'GET' });
    return res.body;
  };
  const { repFinal } = await runLife({
    identity, governor, client, rawTotals, nightKey: 'fulllife-harness-1', label: 'harness',
  });
  const raw = await rawTotals();
  ok(raw.envelopeCount === 8 && raw.totals.rep === repFinal && raw.archivedLives === 1,
    `harness: raw /v1/totals — 8 envelopes, rep ${repFinal}, 1 archived life`);

  // ---- SECOND CLIENT — same identity, empty local
  // governor: it must read the server's truth, not its own.
  console.log('harness: second client — same identity, empty governor');
  const governor2 = createGovernor();
  ok(governor2.totals().rep === 0 && governor2.archivedLivesCount() === 0,
    'harness: the second client starts from an empty local fold');
  const client2 = createSyncClient({
    identity, governor: governor2, transport: workerTransport(), storage: createMemoryStorage(),
  });
  const pulled2 = await client2.pullTotals();
  ok(pulled2.ok === true && deepEq(pulled2.totals, governor.totals()),
    `harness: second client pulls the same totals (rep ${pulled2.totals.rep}, tier ${pulled2.totals.tier})`);
  ok(pulled2.archivedLives === 1, 'harness: second client reads the same archived life count (1)');
}

// ----------------------------------------------------------------
// Live smoke: production, this test's own smoke identity.
console.log('live smoke — production governor service');
try {
  const liveMade = await generateIdentity();
  ok(liveMade.ok, 'live identity generated');
  const liveIdentity = liveMade.identity;
  const liveGovernor = createGovernor();
  const liveClient = createSyncClient({
    identity: liveIdentity, governor: liveGovernor,
    transport: fetchTransport(), storage: createMemoryStorage(),
  });
  const liveRawTotals = async () => fetch(
    `${SYNC_DIALS.endpoint}/v1/totals?account=${encodeURIComponent(liveIdentity.accountId)}`,
  ).then((r) => r.json());
  const { repFinal } = await runLife({
    identity: liveIdentity, governor: liveGovernor, client: liveClient,
    rawTotals: liveRawTotals, nightKey: 'fulllife-live-1', label: 'live',
  });
  const governor2 = createGovernor();
  const client2 = createSyncClient({
    identity: liveIdentity, governor: governor2,
    transport: fetchTransport(), storage: createMemoryStorage(),
  });
  const pulled2 = await client2.pullTotals();
  ok(pulled2.ok === true && deepEq(pulled2.totals, liveGovernor.totals()) && pulled2.archivedLives === 1,
    `live: second client pulls the same totals + archived count (rep ${repFinal}, 1 life)`);
  console.log(`  live smoke account: ${liveIdentity.accountId} (remains as a smoke artifact, WO-101 pattern)`);
} catch (err) {
  ok(false, `live smoke threw: ${err && err.message ? err.message : err}`);
}

console.log(`FULL LIFE LIVE TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES PRESENT' : 'ALL PASS'}`);
