// Headless acceptance test — ACCOUNT SURVIVAL (Closure Lane F,
// Unit 1). The audit's worst shell finding: the identity was
// real but the player had no path — export/import existed and
// only a test file called them, so a cleared browser meant an
// account keyed to a key nobody holds, forever.
//
// This suite proves the player path's machinery end to end
// against the REAL governor Worker (FakeD1) and the REAL sync
// module: an identity earns standing, the recovery code is
// taken from the export payload, the "browser" is wiped
// (a fresh storage — new device, cleared data, same thing),
// the code is pasted into the fresh boot, and the restored
// client reads the SAME account's totals off the server fold.
// Refusals are proven too: a non-code is not a code, and a
// record whose key no longer binds its key id is refused by
// importIdentity, the judge.
// Run: node tools/identity_recovery_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createGovernor } from '../client/js/systems/governor.js';
import { createMemoryStorage } from '../client/js/replay.js';
import {
  loadOrCreateIdentity, loadIdentity, exportIdentity, importIdentity,
  encodeRecoveryCode, decodeRecoveryCode, createSyncClient,
  RECOVERY_CODE_PREFIX,
} from '../client/js/systems/sync.js';

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.log(`FAIL: ${label}`); }
  else console.log(`  ok ${label}`);
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const env = { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60' };
const transport = async (path, { method = 'GET', body } = {}) => {
  const init = { method, headers: { 'content-type': 'application/json' } };
  if (body !== undefined) init.body = JSON.stringify(body);
  const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
  return { status: res.status, body: await res.json() };
};

// ---------- the first browser: an account is born and earns ----------
console.log('first boot');
const storageA = createMemoryStorage();
const madeA = await loadOrCreateIdentity(storageA);
ok(madeA.ok && madeA.created === true, 'first boot creates the identity, silently as ever');
const identityA = madeA.identity;
const accountId = identityA.accountId;

const governorA = createGovernor();
const clientA = createSyncClient({
  identity: identityA, governor: governorA, transport, storage: storageA,
});
ok(clientA.propose({ type: 'rep-grant', amount: 30, source: 'errand' }).ok, 'rep earned locally');
ok(clientA.propose({ type: 'cash-handled', amount: 488, source: 'errand' }).ok, 'cash handled locally');
const syncA = await clientA.sync();
ok(syncA.ok, 'the first client settles against the server');
const totalsOnServer = await clientA.pullTotals();
ok(totalsOnServer.ok && totalsOnServer.totals.rep === 30, 'server fold carries the rep');
ok(totalsOnServer.totals.cashHandled === 488, 'server fold carries the cash handled');
const localBefore = clientA.localTotals();
ok(localBefore.rep === 30 && localBefore.cashHandled === 488, 'local fold agrees before the wipe');

// ---------- the code: the export payload, copyable ----------
console.log('recovery code');
const code = encodeRecoveryCode(identityA);
ok(code.startsWith(RECOVERY_CODE_PREFIX), 'the code carries its version prefix');
ok(!/\s/.test(code), 'the code is one unbroken string — copyable whole');
const roundTrip = decodeRecoveryCode(code);
ok(roundTrip.ok, 'the code decodes');
ok(deepEq(roundTrip.record, exportIdentity(identityA)),
  'the decoded record IS the exportIdentity payload, byte for byte');
const pasted = decodeRecoveryCode(`  ${code}\n`);
ok(pasted.ok, 'a pasted code (stray whitespace and all) still decodes');
ok(decodeRecoveryCode('SKIDZ-KEY-1:').code === 'not-a-code', 'an empty code is refused');
ok(decodeRecoveryCode('hello, I am definitely a key').code === 'not-a-code',
  'plain words are refused as not-a-code');
ok(decodeRecoveryCode(code.slice(0, -6)).code === 'not-a-code'
  || decodeRecoveryCode(code.slice(0, -6)).ok === false,
  'a truncated code never decodes into a record');

// ---------- the wipe: a fresh browser holds nothing ----------
console.log('the wipe');
const storageB = createMemoryStorage();
ok(loadIdentity(storageB) === null, 'the fresh browser has no identity — the old boot path ended here');
const peekB = await loadOrCreateIdentity(storageB);
ok(peekB.created === true && peekB.identity.accountId !== accountId,
  'without the code, a fresh boot would mint a STRANGER (the audit finding, proven)');

// ---------- the restore: paste the code, be yourself again ----------
console.log('restore');
const storageC = createMemoryStorage();
const decoded = decodeRecoveryCode(code);
ok(decoded.ok, 'the code decodes on the new device');
const imported = importIdentity(storageC, decoded.record);
ok(imported.ok, 'importIdentity accepts the decoded record');
ok(imported.identity.accountId === accountId, 'the restored identity names the SAME account');
const madeC = await loadOrCreateIdentity(storageC);
ok(madeC.ok && madeC.created === false, 'the restored boot finds its identity — no stranger minted');
ok(madeC.identity.accountId === accountId, 'loadOrCreate returns the restored account id');

const governorC = createGovernor();
const clientC = createSyncClient({
  identity: madeC.identity, governor: governorC, transport, storage: storageC,
});
const resolved = await clientC.resolveDivergence();
ok(resolved.ok, 'the restored client resolves against the canonical chains');
const totalsAfter = clientC.localTotals();
ok(totalsAfter.rep === totalsOnServer.totals.rep,
  `totals read after restore: rep ${totalsAfter.rep} == ${totalsOnServer.totals.rep}`);
ok(totalsAfter.cashHandled === totalsOnServer.totals.cashHandled,
  `totals read after restore: cashHandled ${totalsAfter.cashHandled} == ${totalsOnServer.totals.cashHandled}`);
ok(totalsAfter.tier === totalsOnServer.totals.tier, 'the tier survives the move too');

// A restored key still SIGNS as the account: a fresh proposal
// settles under the same pinned key, no conflict.
ok(clientC.propose({ type: 'rep-grant', amount: 1, source: 'errand' }).ok, 'restored client proposes');
const syncC = await clientC.sync();
ok(syncC.ok, 'restored client settles under the pinned key — no identity-key-conflict');
const totalsFinal = await clientC.pullTotals();
ok(totalsFinal.totals.rep === 31, 'the account kept earning after the move (rep 31)');

// ---------- refusals: the judge is importIdentity ----------
console.log('refusals');
const forged = decodeRecoveryCode(code).record;
forged.keyId = 'forgedkeyid00000';
const storageD = createMemoryStorage();
const refused = importIdentity(storageD, forged);
ok(!refused.ok && refused.code === 'invalid-identity-record',
  'a record whose key does not bind its key id is refused');
ok(loadIdentity(storageD) === null, 'a refused import writes nothing');
const swapped = decodeRecoveryCode(code).record;
swapped.publicKey = peekB.identity.publicKey; // a stranger's key under my key id
const refused2 = importIdentity(createMemoryStorage(), swapped);
ok(!refused2.ok && refused2.code === 'invalid-identity-record',
  'a stranger key wearing my key id is refused');

console.log(`\nIDENTITY RECOVERY TEST DONE: ${checks} checks, ${failures} failures`);
if (failures) process.exit(1);
console.log('IDENTITY RECOVERY OK');
