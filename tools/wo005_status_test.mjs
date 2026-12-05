// WO-005 acceptance test: character + status ladder.
//
// Proves, against the shipped dial values:
//   1. A scripted life climbs T0 -> T1 -> T2 on receipts
//      alone (cash-handled + rep grants + faction actions,
//      all committed through the governor).
//   2. Client-side threshold forgery fails verification:
//      claimed totals in a promotion payload are ignored,
//      a tampered receipt breaks the chain and blocks
//      promotion, and ladder steps cannot be skipped.
//   3. Thresholds are dials: raising a dial makes the same
//      receipts insufficient; restoring it re-opens the step.
//   4. A new life resets tier/meters/cash-handled but keeps
//      account rep and burn knowledge (spec 3.1).

import { Dials } from '../client/js/systems/dials.js';
import { createGovernor, auditChain } from '../client/js/systems/governor.js';
import { createAccount, createCharacter, statusOf, requestPromotion, isUnlocked } from '../client/js/systems/character.js';
import { Trust } from '../client/js/systems/trust.js';

let failures = 0;
function check(name, condition, detail = '') {
  if (condition) console.log(`  ok  ${name}`);
  else { failures += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`); }
}
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

Dials.reset();
const governor = createGovernor();
const account = createAccount('acct-scripted-life');
const character = createCharacter(account);

check('account model shape (spec 3.1)', eq(Object.keys(account).sort(), ['cosmetics', 'id', 'papersPublished', 'paintHistory'].sort()));
check('locker has the dial slot count', character.locker.length === Dials.get().character.lockerSlots, `locker=${character.locker.length}`);
check('fresh life starts at T0', statusOf(governor).tier === 'T0');
check('T0 unlocks errands + depot only', eq(statusOf(governor).unlocks, ['errands', 'depot']));

// --- The scripted life ------------------------------------
// One clean street sale, as the game loop would report it:
// $20 handled, +2 rep, and the dealing faction pair.
function cleanSale() {
  governor.propose({ type: 'cash-handled', amount: 20, source: 'sale' });
  governor.propose({ type: 'rep-grant', amount: 2, source: 'clean-sale' });
  governor.propose({ type: 'faction-action', action: 'dealing' });
}

let sales = 0;
while (statusOf(governor).tier === 'T0' && sales < 500) {
  cleanSale();
  sales += 1;
  const attempt = requestPromotion(governor);
  if (statusOf(governor).tier === 'T0') {
    check(`no early T1 (after ${sales} sales)`, !attempt.ok && attempt.code === 'threshold-not-met', attempt.code);
    break;
  }
}
while (statusOf(governor).tier === 'T0' && sales < 500) { cleanSale(); sales += 1; requestPromotion(governor); }
check('scripted life reached T1 on receipts', statusOf(governor).tier === 'T1', `tier=${statusOf(governor).tier} after ${sales} sales`);
check('T1 unlocks trike shifts', isUnlocked(governor, 'trike-shifts'));
check('dealing still locked at T1', !isUnlocked(governor, 'dealing'));

while (statusOf(governor).tier === 'T1' && sales < 1000) { cleanSale(); sales += 1; requestPromotion(governor); }
const atT2 = statusOf(governor);
check('scripted life reached T2 on receipts', atT2.tier === 'T2', `tier=${atT2.tier} after ${sales} sales`);
check('T2 unlocks dealing', isUnlocked(governor, 'dealing'));
check('T2 evidence meets all three dial conditions',
  atT2.rep >= Dials.get().status.tiers.T2.rep
  && atT2.cashHandled >= Dials.get().status.tiers.T2.cashHandled
  && Math.max(...Object.values(atT2.meters)) >= Dials.get().status.tiers.T2.factionMin,
  JSON.stringify({ rep: atT2.rep, cashHandled: atT2.cashHandled, meters: atT2.meters }));
check('receipt chain verifies end to end', governor.verifyChain().ok);
const lifeReceipts = governor.receipts('life');
check('promotions are on the chain', lifeReceipts.filter(r => r.type === 'promotion').length === 2);
check('promotion receipt carries its checked dials', lifeReceipts.find(r => r.type === 'promotion').data.checkedAgainst.rep === Dials.get().status.tiers.T1.rep);

// --- Forgery suite -----------------------------------------
const forger = createGovernor();
createCharacter(createAccount('acct-forger'));
const forgedClaim = forger.propose({ type: 'promotion', toTier: 'T1', rep: 999999, cashHandled: 999999, meters: { DEALERS: 100 } });
check('claimed totals in payload are ignored -> rejected', !forgedClaim.ok && forgedClaim.code === 'threshold-not-met', forgedClaim.code);
check('forger is still T0', forger.totals().tier === 'T0');

const skipper = createGovernor();
for (let i = 0; i < 200; i += 1) {
  skipper.propose({ type: 'cash-handled', amount: 100 });
  skipper.propose({ type: 'rep-grant', amount: 100 });
}
const skip = skipper.propose({ type: 'promotion', toTier: 'T2' });
check('ladder cannot be skipped (T0 -> T2 rejected)', !skip.ok && skip.code === 'not-next-tier', skip.code);
check('the honest step (T0 -> T1) verifies', skipper.propose({ type: 'promotion', toTier: 'T1' }).ok);

const tamperer = createGovernor();
for (let i = 0; i < 60; i += 1) {
  tamperer.propose({ type: 'cash-handled', amount: 20 });
  tamperer.propose({ type: 'rep-grant', amount: 2 });
  tamperer.propose({ type: 'faction-action', action: 'dealing' });
}
check('honest chain promotes', tamperer.propose({ type: 'promotion', toTier: 'T1' }).ok);
const copy = tamperer.receipts('life');
copy[0].data.amount = 999999;
check('tampered receipt copy fails audit', !auditChain(copy).ok && auditChain(copy).code === 'seal-mismatch', auditChain(copy).code);
tamperer.liveChain('life')[0].data.amount = 999999;
check('tampered live chain fails verification', !tamperer.verifyChain().ok);
const blocked = tamperer.propose({ type: 'promotion', toTier: 'T2' });
check('promotion refuses on a broken chain', !blocked.ok && blocked.code === 'chain-broken', blocked.code);

// --- Dials are config, not constants ------------------------
const dialTest = createGovernor();
for (let i = 0; i < 50; i += 1) {
  dialTest.propose({ type: 'cash-handled', amount: 20 });
  dialTest.propose({ type: 'rep-grant', amount: 2 });
  dialTest.propose({ type: 'faction-action', action: 'dealing' });
}
Dials.set({ status: { tiers: { T1: { rep: 100000 } } } });
const raised = dialTest.propose({ type: 'promotion', toTier: 'T1' });
check('raising the rep dial blocks the same receipts', !raised.ok && raised.code === 'threshold-not-met', raised.code);
Dials.reset();
check('restoring shipped dials re-opens the step', dialTest.propose({ type: 'promotion', toTier: 'T1' }).ok);

// --- Death and the next life (spec 3.1) ----------------------
const repBefore = Trust.rep(governor);
Trust.burn(governor, 'DEALERS');
check('burn knowledge recorded on the account', Trust.knowsBurn(governor, 'DEALERS'));
governor.startLife();
const newLife = statusOf(governor);
check('new life resets tier to T0', newLife.tier === 'T0');
check('new life resets meters and cash-handled', newLife.cashHandled === 0 && Object.values(newLife.meters).every(v => v === 0));
check('account rep survives death (minus the burn hit)', newLife.rep === Math.max(0, repBefore + Dials.get().factions.burn.repDelta), `rep=${newLife.rep}`);
check('burn knowledge survives death', Trust.knowsBurn(governor, 'DEALERS'));
check('archived life chain still audits clean', auditChain(governor.archivedLife(0)).ok);

console.log(failures === 0 ? '\nWO-005 TEST PASS' : `\nWO-005 TEST FAIL: ${failures} check(s) failed`);
process.exitCode = failures === 0 ? 0 : 1;
