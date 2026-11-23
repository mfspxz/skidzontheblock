// Headless acceptance test — WO-101 GOVERNOR ONLINE (Lane B,
// Wave 4, Unit 2). Harness choice: node, driving the Worker's
// real fetch handler against FakeD1 (backend/test/fake-d1.mjs)
// — no wrangler/miniflare in the loop; the deployed smoke test
// is a separate step recorded in the receipt.
//
// Proves:
//  - a valid signed envelope is accepted, and the totals the
//    server folds are IDENTICAL to the local governor's for
//    the same receipts — receipt seals compared per step, not
//    just totals;
//  - a tampered envelope is rejected (seal mismatch), and a
//    replayed envelope is rejected (stale head);
//  - governor rejections travel the wire with their codes;
//  - start-life over the wire archives identically to local;
//  - the per-account rate limit trips at the configured bound.
// Run: node tools/wo101_governor_test.mjs
import worker from '../backend/src/worker.js';
import { envelopeSeal, GENESIS } from '../backend/src/core.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createGovernor } from '../client/js/systems/governor.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function call(env, method, path, body) {
  const init = { method, headers: { 'content-type': 'application/json' } };
  if (body !== undefined) init.body = JSON.stringify(body);
  const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
  return { status: res.status, body: await res.json() };
}

// A client-side envelope chain for one account.
function makeClient(accountId) {
  let head = GENESIS;
  return {
    envelope(transition) {
      const env = { accountId, transition, prevSeal: head, seal: envelopeSeal(accountId, transition, head) };
      return env;
    },
    accept(env) { head = env.seal; },
    get head() { return head; },
  };
}

const ACCT = 'acct-equivalence';
const env = { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60' };
const client = makeClient(ACCT);
const local = createGovernor();

console.log('equivalence: local governor vs server, lockstep');
const script = [
  { type: 'rep-grant', amount: 30, source: 'errand-pay' },
  { type: 'cash-handled', amount: 488, source: 'errand-pay' },
  { type: 'faction-action', action: 'dealing' },
  { type: 'promotion', toTier: 'T1' },
  { type: 'burn', faction: 'DEALERS' },
  { type: 'cash-handled', amount: 210, source: 'depot-payout' },
];
for (const transition of script) {
  const localResult = local.propose(transition);
  ok(localResult.ok, `local accepts ${transition.type}`);
  const envelope = client.envelope(transition);
  const res = await call(env, 'POST', '/v1/propose', envelope);
  ok(res.status === 200 && res.body.ok, `server accepts sealed ${transition.type}`);
  if (res.body.ok) client.accept(envelope);
  ok(deepEq(res.body.receipts.map(r => r.seal), localResult.receipts.map(r => r.seal)),
    `receipt seals identical for ${transition.type}`);
  ok(deepEq(res.body.totals, local.totals()), `totals identical after ${transition.type}`);
}
{
  const res = await call(env, 'GET', `/v1/totals?account=${ACCT}`);
  ok(res.status === 200 && deepEq(res.body.totals, local.totals()), 'GET /v1/totals folds identically');
  ok(res.body.receipts.account === local.receipts('account').length
    && res.body.receipts.life === local.receipts('life').length, 'stored chain lengths match local');
  const storedSeals = env.DB.receipts.filter(r => r.account_id === ACCT).map(r => r.seal).sort();
  const localSeals = [...local.receipts('account'), ...local.receipts('life')].map(r => r.seal).sort();
  ok(deepEq(storedSeals, localSeals), 'every stored seal in D1 matches a local seal');
}

console.log('tamper + replay');
{
  const before = await call(env, 'GET', `/v1/totals?account=${ACCT}`);
  const envelope = client.envelope({ type: 'cash-handled', amount: 100, source: 'errand-pay' });
  const tampered = { ...envelope, transition: { ...envelope.transition, amount: 999 } };
  const res = await call(env, 'POST', '/v1/propose', tampered);
  ok(res.status === 401 && res.body.code === 'envelope-seal-mismatch', 'tampered amount rejected: seal mismatch');
  // Replay: a correctly sealed envelope chained to an OLD
  // head (GENESIS) is a replay of the chain's start — refused.
  const stale = { accountId: ACCT, transition: { type: 'rep-grant', amount: 1, source: 'x' }, prevSeal: GENESIS, seal: '' };
  stale.seal = envelopeSeal(ACCT, stale.transition, GENESIS);
  const res2 = await call(env, 'POST', '/v1/propose', stale);
  ok(res2.status === 401 && res2.body.code === 'envelope-stale-head', 'envelope chained to an old head rejected: stale head');
  const after = await call(env, 'GET', `/v1/totals?account=${ACCT}`);
  ok(deepEq(after.body.totals, before.body.totals), 'totals untouched by rejected envelopes');
}

console.log('governor rejections over the wire');
{
  const c2 = makeClient('acct-reject');
  const env2 = { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60' };
  const e1 = c2.envelope({ type: 'promotion', toTier: 'T1' });
  const r1 = await call(env2, 'POST', '/v1/propose', e1);
  ok(r1.status === 422 && r1.body.code === 'threshold-not-met', 'unearned promotion rejected with the governor code');
  const e2 = c2.envelope({ type: 'nope' });
  const r2 = await call(env2, 'POST', '/v1/propose', e2);
  ok(r2.status === 422 && r2.body.code === 'unknown-transition', 'unknown transition rejected with the governor code');
  const r3 = await call(env2, 'GET', '/v1/totals?account=acct-reject');
  ok(r3.status === 404, 'rejected envelopes create no account state');
}

console.log('start-life over the wire');
{
  const envelope = client.envelope({ type: 'start-life' });
  const res = await call(env, 'POST', '/v1/propose', envelope);
  ok(res.status === 200 && res.body.ok && res.body.archivedLives === 1, 'start-life accepted, one life archived');
  if (res.body.ok) client.accept(envelope);
  local.startLife();
  ok(deepEq(res.body.totals, local.totals()), 'post-start-life totals identical to local');
  ok(local.totals().rep === 20 && res.body.totals.rep === 20, 'rep persists across the wire death (30 − 10 burn)');
  const archivedRows = env.DB.archived.filter(r => r.account_id === ACCT);
  ok(deepEq(archivedRows.map(r => r.seal), local.archivedLife(0).map(r => r.seal)),
    'archived D1 rows are the local archived life, seal for seal');
  const t = await call(env, 'GET', `/v1/totals?account=${ACCT}`);
  ok(t.body.archivedLives === 1 && t.body.receipts.life === 0, 'totals read shows the archive and the fresh life');
}

console.log('rate limit (configured bound)');
{
  const envR = { DB: new FakeD1(), RATE_LIMIT_MAX: '5', RATE_LIMIT_WINDOW_S: '60' };
  const cR = makeClient('acct-rate');
  let accepted = 0;
  let limited = null;
  for (let i = 0; i < 7; i += 1) {
    const e = cR.envelope({ type: 'rep-grant', amount: 1, source: 'rate-probe' });
    const r = await call(envR, 'POST', '/v1/propose', e);
    if (r.status === 200) { accepted += 1; cR.accept(e); }
    else if (r.status === 429) { limited = r; break; }
  }
  ok(accepted === 5, `exactly the configured 5 submissions pass (got ${accepted})`);
  ok(limited && limited.body.code === 'rate-limited', 'the next submission trips the configured limit (429)');
  const other = makeClient('acct-rate-other');
  const eO = other.envelope({ type: 'rep-grant', amount: 1, source: 'rate-probe' });
  const rO = await call(envR, 'POST', '/v1/propose', eO);
  ok(rO.status === 200, 'the limit is per-account: another account is unaffected');
}

console.log('health + routing');
{
  const h = await call(env, 'GET', '/health');
  ok(h.status === 200 && h.body.service === 'skidz-governor', 'health answers');
  const nf = await call(env, 'GET', '/nope');
  ok(nf.status === 404 && nf.body.code === 'no-route', 'unknown route 404s cleanly');
}

console.log(`WO-101 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-101: FAILURES PRESENT');
