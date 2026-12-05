// Headless acceptance test — WO-107 NPC COGNITION v1
// (Lane B, Wave 7, Unit 2). Harness: node driving the
// Worker's real fetch handler against FakeD1, with the
// REAL client modules — the cognition client, the
// Phase 0 npc-exchange it wraps, the governor + WO-102
// sync client.
//
// Proves (dev plan WO-107 acceptance + spec 6.5 +
// RFC-002 D2/D4):
//  - named NPCs think through ref-model-call: the line
//    arrives with a cognition receipt binding the EXACT
//    model, provider, and tokenizer; the charge is the
//    provider tokenizer's count, not the Phase 0 word
//    count (the swap point);
//  - the server folds its own chain: a forged state
//    claim in the envelope is ignored — the served line
//    follows the server's fold before AND after the
//    caller syncs the transitions it claimed;
//  - the per-NPC token budget is a dial folded from
//    cognition receipts: at zero, the settled verdict
//    is mode 'fallback' and the client serves scripted,
//    labelled with the reason;
//  - kill the exchange mid-session: with the provider
//    bound to a stub exchange that dies, NPCs degrade
//    to scripted behaviour, labelled, the world does
//    not stall (60 degraded serves inside the frame
//    budget), no stream position is consumed by the
//    outage, and the same position settles when the
//    exchange returns;
//  - offline and timeout degrade the same way, labelled;
//  - an unknown NPC is refused at the service.
// Run: node tools/wo107_cognition_test.mjs
import { createServer } from 'node:http';
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { COGNITION_DEFAULTS, providerTokenCount } from '../backend/src/cognition.js';
import { createMemoryStorage } from '../client/js/replay.js';
import { createGovernor } from '../client/js/systems/governor.js';
import {
  generateIdentity, createSyncClient, createNoterSigner,
} from '../client/js/systems/sync.js';
import {
  createNpcExchange, tokenCount, NPC_EXCHANGE_DIALS,
} from '../client/js/npc-exchange.js';
import {
  COGNITION_DIALS, createCognitionClient,
} from '../client/js/systems/cognition.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const T0 = 1700000000000;

function makeEnv(extra = {}) {
  return { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60', ...extra };
}
function transportFor(env, link = { up: true }) {
  return async (path, { method = 'GET', body } = {}) => {
    if (!link.up) throw new Error('link down');
    const init = { method, headers: { 'content-type': 'application/json' } };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
    return { status: res.status, body: await res.json() };
  };
}
async function makeAccount(env, link, cognitionDials = {}) {
  const made = await generateIdentity();
  const identity = made.identity;
  const t = transportFor(env);
  await t('/v1/register', {
    method: 'POST',
    body: { accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey },
  });
  const storage = createMemoryStorage();
  const transport = transportFor(env, link);
  const governor = createGovernor();
  const sync = createSyncClient({ identity, governor, transport, storage, now: () => T0 });
  const exchange = createNpcExchange({ governor });
  const cognition = createCognitionClient({
    identity, transport, exchange, storage, now: () => T0, dials: cognitionDials,
  });
  return { identity, storage, transport, governor, sync, exchange, cognition };
}

console.log('WO-107 bindings:');
ok(COGNITION_DIALS.model === COGNITION_DEFAULTS.model
  && COGNITION_DIALS.provider === COGNITION_DEFAULTS.provider,
  'client/server exact-model binding agrees (and says what it is: a local deterministic provider)');
ok(COGNITION_DEFAULTS.budget === NPC_EXCHANGE_DIALS.defaultTokenBudget,
  'the budget dial is the exchange layer\'s per-NPC token budget dial');

console.log('WO-107 ref-model-call:');
const env = makeEnv();
const A = await makeAccount(env, { up: true });
const vic1 = await A.cognition.serve('vic', { kind: 'offer', hour: 12 });
ok(vic1 && vic1.servedBy === 'cognition' && vic1.degraded === false && vic1.mode === 'cognition',
  'Vic thinks through the service, not the script');
ok(vic1.lineId === 'vic-standard' && vic1.state.rep === 0 && vic1.state.tier === 'T0',
  'the line follows the server\'s fold of a fresh account');
ok(vic1.receipt && vic1.receipt.model === 'skidz-local-deterministic-1'
  && vic1.receipt.provider === 'local-deterministic'
  && vic1.receipt.tokenizer === 'word-plus-punct-1' && !!vic1.receipt.seal,
  'the cognition receipt binds the exact model, provider, and tokenizer');
ok(vic1.cost === providerTokenCount(vic1.text) && vic1.cost !== tokenCount(vic1.text),
  'the charge is the provider tokenizer\'s count — the Phase 0 word count is swapped out');
ok(vic1.budgetAfter === COGNITION_DEFAULTS.budget - vic1.cost,
  'the budget is charged by exactly the served cost');
const callRows = env.DB.cognitionCalls.filter(c => c.account_id === A.identity.accountId);
ok(callRows.length === 1 && callRows[0].model === 'skidz-local-deterministic-1'
  && callRows[0].mode === 'cognition' && callRows[0].cost === vic1.cost,
  'the receipt log on the server carries the same binding');

console.log('WO-107 forged state is ignored:');
// A builds a fat local state but does NOT sync it, and
// claims even more in the envelope. The server folds
// its own (empty) chain: the claim buys nothing.
A.sync.propose({ type: 'rep-grant', amount: 200, source: 'test-local' });
for (let i = 0; i < 5; i += 1) A.sync.propose({ type: 'faction-action', action: 'dealing' });
const forged = await A.cognition.serve('vic', {
  kind: 'offer', hour: 12,
  claimedTotals: { rep: 9999, tier: 'T4', meters: { DEALERS: 100, OUTREACH: 0, SECURITY: 0, LAW: 0 } },
});
ok(forged.lineId === 'vic-standard' && forged.state.rep === 0 && forged.state.meters.DEALERS === 0,
  'a forged state claim is ignored — the served line follows the server\'s fold, not the claim');
// Now settle the real transitions; the fold moves, and
// the same NPC serves the state line the fold earns.
const settled = await A.sync.sync();
ok(settled.ok && settled.totals.meters.DEALERS === 50, 'the real transitions settle (dealing x5)');
const vic2 = await A.cognition.serve('vic', { kind: 'offer', hour: 12 });
ok(vic2.lineId !== 'vic-standard' && vic2.state.meters.DEALERS === 50 && vic2.reasons.length > 0,
  'after sync, Vic serves the line the earned state selects, reasons named');

console.log('WO-107 the budget is a dial, folded from receipts:');
const envBudget = makeEnv({ COGNITION_TOKEN_BUDGET: '12' });
const B = await makeAccount(envBudget, { up: true });
const b1 = await B.cognition.serve('vic', { kind: 'offer', hour: 12 });
ok(b1.servedBy === 'cognition' && b1.cost === 11 && b1.budgetAfter === 1,
  'a 12-token budget buys exactly one standard line (provider count 11)');
const b2 = await B.cognition.serve('vic', { kind: 'offer', hour: 12 });
ok(b2.servedBy === 'scripted' && b2.degraded === true
  && b2.degradeReason === 'token budget exhausted — scripted fallback',
  'at zero the verdict is scripted fallback, labelled with the reason');
const spentRows = envBudget.DB.cognitionCalls.filter(c => c.account_id === B.identity.accountId);
ok(spentRows.length === 2 && spentRows[1].mode === 'fallback' && spentRows[1].cost === 0,
  'the fallback verdict is itself a settled, zero-cost cognition receipt');

console.log('WO-107 kill the exchange mid-session:');
// A stub exchange on localhost: the provider swap
// point, exercised for real. It dies mid-session.
let stubHits = 0;
const stub = createServer((req, res) => {
  stubHits += 1;
  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    const call = JSON.parse(body || '{}');
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({
      text: `The exchange hums for ${call.npc ? call.npc.name : 'someone'}.`,
      lineId: 'stub-line-1',
      usage: { output_tokens: 7 },
    }));
  });
});
await new Promise(resolve => stub.listen(0, '127.0.0.1', resolve));
const stubPort = stub.address().port;
const stubUrl = `http://127.0.0.1:${stubPort}/model-call`;
const envX = makeEnv({
  COGNITION_PROVIDER: 'exchange',
  COGNITION_EXCHANGE_URL: stubUrl,
  COGNITION_MODEL: 'stub-model-x',
});
const C = await makeAccount(envX, { up: true });
const x1 = await C.cognition.serve('ana', { kind: 'offer', hour: 12 });
ok(x1.servedBy === 'cognition' && x1.text === 'The exchange hums for Ana.'
  && x1.cost === 7 && x1.receipt.model === 'stub-model-x' && stubHits === 1,
  'the exchange provider serves through the swap point, exact-model bound to the configured model');
const countBeforeOutage = C.cognition.status().cognitionCount;
await new Promise(resolve => stub.close(resolve));
const startedAt = Date.now();
let degradedCount = 0;
for (let i = 0; i < 60; i += 1) {
  const fallen = await C.cognition.serve('ana', { kind: 'offer', hour: 12 });
  if (fallen && fallen.servedBy === 'scripted' && fallen.degraded
    && fallen.degradeReason === 'exchange-unreachable') degradedCount += 1;
}
const outageMs = Date.now() - startedAt;
ok(degradedCount === 60, 'with the exchange dead, every serve degrades to scripted, labelled exchange-unreachable');
ok(outageMs < 5000, `the world does not stall: 60 degraded serves in ${outageMs}ms (frame budget)`);
ok(C.cognition.status().cognitionCount === countBeforeOutage,
  'the outage consumed no stream position — nothing was settled');
ok(envX.DB.cognitionCalls.filter(c => c.account_id === C.identity.accountId).length === 1,
  'and wrote no cognition receipts');
// The exchange returns; the same position settles.
const stub2 = createServer((req, res) => {
  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ text: 'Back online, and thinking.', lineId: 'stub-line-2', usage: { output_tokens: 5 } }));
  });
});
await new Promise(resolve => stub2.listen(stubPort, '127.0.0.1', resolve));
const x2 = await C.cognition.serve('ana', { kind: 'offer', hour: 12 });
ok(x2.servedBy === 'cognition' && x2.text === 'Back online, and thinking.',
  'when the exchange returns, cognition resumes at the same stream position');
await new Promise(resolve => stub2.close(resolve));

console.log('WO-107 offline + timeout + refusal:');
const linkD = { up: false };
const D = await makeAccount(env, linkD);
const dOff = await D.cognition.serve('doyle', { kind: 'bark', hour: 12 });
ok(dOff && dOff.servedBy === 'scripted' && dOff.degraded && dOff.degradeReason === 'offline',
  'offline degrades to scripted, labelled offline');
const hangingTransport = async () => new Promise(() => {});
const madeE = await generateIdentity();
await transportFor(env)('/v1/register', {
  method: 'POST',
  body: { accountId: madeE.identity.accountId, keyId: madeE.identity.keyId, publicKey: madeE.identity.publicKey },
});
const govE = createGovernor();
const cogE = createCognitionClient({
  identity: madeE.identity, transport: hangingTransport,
  exchange: createNpcExchange({ governor: govE }),
  storage: createMemoryStorage(), now: () => T0, dials: { timeoutMs: 50 },
});
const tStart = Date.now();
const eOut = await cogE.serve('park', { kind: 'bark', hour: 12 });
ok(eOut && eOut.servedBy === 'scripted' && eOut.degradeReason === 'cognition-timeout'
  && Date.now() - tStart < 1000,
  'a hung exchange hits the timeout dial and degrades — never a stall');
const signerA = createNoterSigner(A.identity);
const unknownEnv = await signerA.sign({
  kind: 'cognition-call', streamKey: `${A.identity.accountId}:cognition`,
  position: A.cognition.status().cognitionCount + 1,
  content: { npcId: 'nobody-real', kind: 'offer', hour: 12 }, now: T0,
});
const resUnknown = await A.transport('/v1/cognition', { method: 'POST', body: unknownEnv });
ok(resUnknown.status === 404 && resUnknown.body.code === 'unknown-npc',
  'an unknown NPC is refused at the service');

console.log(`WO-107 DONE: ${checks} checks`);
