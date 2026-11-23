// Live smoke — WAVE 8 against production
// (skidz-governor.cutecity.workers.dev). A fresh smoke
// identity (left in production as an artifact, per the
// established pattern) proves, over the real network:
//  - earn + spend settle through the real sync client,
//    and the server fold carries the debit;
//  - GET /v1/chains serves chains identical to the local
//    governor's, receipt for receipt;
//  - resolveDivergence() on a clean client is a no-op;
//  - a papers publish wired to the sync client debits
//    the print cost on the SERVER fold (the WO-105 gap,
//    closed live).
// Run: node tools/wave8_live_smoke.mjs
import { createGovernor } from '../client/js/systems/governor.js';
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, createSyncClient, fetchTransport,
} from '../client/js/systems/sync.js';
import { createPapersClient, buildManifest } from '../client/js/systems/papers.js';

const BASE = 'https://skidz-governor.cutecity.workers.dev';
let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
async function raw(path) {
  const res = await fetch(`${BASE}${path}`);
  return { status: res.status, body: await res.json() };
}

const health = await raw('/health');
ok(health.body && health.body.ok === true, 'production health ok');

const identity = (await generateIdentity()).identity;
const acct = identity.accountId;
console.log('smoke account:', acct);
const governor = createGovernor();
const client = createSyncClient({
  identity, governor, transport: fetchTransport(BASE), storage: createMemoryStorage(),
});
ok((await client.register()).ok, 'registered on production');

for (const t of [
  { type: 'rep-grant', amount: 30, source: 'errand-pay' },
  { type: 'cash-handled', amount: 488, source: 'errand-pay' },
  { type: 'faction-action', action: 'dealing' },
]) client.propose(t);
{
  const s = await client.sync();
  ok(s.ok && s.synced === 3 && !s.diverged, 'earn settles live (3 envelopes)');
}
client.propose({ type: 'spend', amount: 9, purpose: 'print' });
{
  const s = await client.sync();
  ok(s.ok && s.synced === 1, 'the spend settles live');
  const totals = await raw(`/v1/totals?account=${acct}`);
  ok(totals.body.totals.cashHandled === 479 && totals.body.totals.rep === 30,
    'the server fold carries the debit (488 - 9 = 479, rep untouched)');
}
{
  const chains = await raw(`/v1/chains?account=${acct}`);
  ok(chains.status === 200 && chains.body.ok, 'GET /v1/chains answers live');
  ok(deepEq(governor.receipts('account'), chains.body.chains.account)
    && deepEq(governor.receipts('life'), chains.body.chains.life)
    && deepEq(governor.archivedLives(), chains.body.chains.archived),
  'the served chains equal the local chains, receipt for receipt');
  const res = await client.resolveDivergence();
  ok(res.ok && res.noop === true, 'resolveDivergence on a clean live client is a no-op');
}
{
  const papers = createPapersClient({
    identity, transport: fetchTransport(BASE), storage: createMemoryStorage(),
    syncClient: client,
  });
  const manifest = buildManifest(identity, {
    masthead: 'WAVE 8 SMOKE PRESS', issueNo: 1,
    pages: [
      { heading: 'LEDGER', body: 'The print bill is a governor spend now.' },
      { heading: 'PROOF', body: 'The server fold carries the debit.' },
    ],
    zoneDistribution: [], publishedAt: Date.now(),
  });
  const pub = await papers.publish(manifest, { homeZone: 'gastown' });
  ok(pub.ok && pub.published && pub.payment && pub.payment.ok === true
    && pub.payment.via === 'governor-spend',
  'papers publish charges through the governor spend, live');
  const settled = await client.sync();
  ok(settled.ok && settled.synced === 1, 'the print spend settles live');
  const totals = await raw(`/v1/totals?account=${acct}`);
  ok(totals.body.totals.cashHandled === 479 - pub.printCost && totals.body.paperCount === 1,
    `the print debit is on the server fold (479 - ${pub.printCost} = ${479 - pub.printCost})`);
  const box = await raw('/v1/boxes?zone=gastown');
  ok(box.body.papers.some(p => p.masthead === 'WAVE 8 SMOKE PRESS'),
    'the gastown box stocks the smoke issue');
}

console.log(`WAVE8 LIVE SMOKE DONE: ${checks} checks`);
if (process.exitCode) console.error('WAVE8 LIVE SMOKE: FAILURES PRESENT');
