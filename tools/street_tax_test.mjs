// Headless acceptance test — U-039 STREET TAX + CONFISCATION.
// Package test: "Sell $20 worth of merch to a dealer; City
// white trucks appear after 10 minutes (triggered by
// trust.js 'tax_owed' > $15). Verify 20% ($4) is confiscated,
// remaining $16 goes to dealer (not player), and a 'tax
// notice' appears in the v1-economy.js ledger (viewable via
// ':e' command)."
//
// The reconciliation this suite proves (named in
// receipts/U-039-laneC.md): the registry's 10% byZone rate
// (U-036 data) is the ACCRUAL rate — a sale on taxed ground
// settles in full and accrues tax owed at the rate, sealed
// into the sale's ledger entry. The package's U-039 text
// supplies the rest: the $15 trigger, the trucks in 10
// minutes, the 20% confiscation split, the tax notice. No
// RNG anywhere — accrual is arithmetic over the sale, the
// trigger is a fold over the ledger, the split is data.
// Run: node tools/street_tax_test.mjs

import { readFileSync } from 'node:fs';

const { Economy } = await import('../client/js/v1-economy.js');
const { Trust } = await import('../client/js/systems/trust.js');

const registry = JSON.parse(readFileSync(new URL('../client/data/merch-block.json', import.meta.url), 'utf8')).registry;
const streetTax = registry.streetTax;

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.error('FAIL:', label); }
  else console.log('  ok', label);
}

const T0 = 1000000;

// ---------- 1. the U-036 vector, on taxed ground ----------
console.log('U-036 vector with accrual (merch_block_south)');
{
  Economy.init();
  const buy = Economy.buy('green_label');
  ok(buy.ok && Economy.cash === 35, 'buy Green Label: cash 40 -> 35 (U-036 vector)');
  ok(!('tax' in buy.transaction), 'the buy carries no tax record — buys are not taxed');
  const accrual = Trust.accrualFor(streetTax, { zoneId: 'merch_block_south', gross: 7 });
  ok(accrual && accrual.kind === 'accrual' && accrual.rate === 0.1 && accrual.amount === 7 * 0.1,
    'accrualFor deals the registry rate: 10% of the $7 resale = $0.70 owed');
  const sell = Economy.sell('green_label', 1, { tax: accrual, at: T0 });
  ok(sell.ok && Economy.cash === 42, 'the sale settles in FULL: cash 35 -> 42 (the tax is a debt, not a skim)');
  ok(sell.transaction.cashDelta === 7 && sell.transaction.tax.zoneId === 'merch_block_south'
    && sell.transaction.tax.amount === 7 * 0.1,
    'the sale entry names its tax: rate, zone, amount, sealed in the book');
  const state = Trust.taxState(Economy.getHistory(), T0);
  ok(state.owed === 7 * 0.1, 'tax owed folds from the ledger: exactly the accrued $0.70');
  ok(state.trucksDueAt === null && !state.trucksPresent, 'no trucks under the trigger');
  ok(Economy.verifyHistory().ok, 'the taxed history verifies');
}

// ---------- 2. off taxed ground: byte-identical ----------
console.log('off taxed ground');
{
  Economy.init();
  Economy.buy('green_label');
  ok(Trust.accrualFor(streetTax, { zoneId: 'carnegie_sw', gross: 7 }) === null,
    'no rate for the zone, no accrual (carnegie_sw is untaxed)');
  ok(Trust.accrualFor(streetTax, { zoneId: 'merch_block_south', gross: 0 }) === null,
    'no sale, no accrual');
  const sell = Economy.sell('green_label', 1, { at: T0 });
  ok(sell.ok && Economy.cash === 42, 'the untaxed round trip foots to $42, as U-036 proved it');
  ok(!('tax' in sell.transaction), 'the untaxed sale entry carries no tax key — its seal computes exactly as U-036 wrote it');
  ok(Trust.taxState(Economy.getHistory(), T0).owed === 0, 'nothing owed off taxed ground');
  ok(Economy.verifyHistory().ok, 'the untaxed history verifies');
}

// ---------- 3-5. trigger, confiscation, re-trigger ----------
console.log('trigger, trucks, confiscation (the package vector)');
{
  Economy.init();
  const T1 = 2000000;
  Economy.addItem('phone', 20);
  const big = Economy.sell('phone', 20, {
    at: T1,
    tax: Trust.accrualFor(streetTax, { zoneId: 'merch_block_south', gross: 200 }),
  });
  ok(big.ok && Economy.cash === 240, 'sell $200 of phones on taxed ground: cash 40 -> 240, settled in full');
  let state = Trust.taxState(Economy.getHistory(), T1);
  ok(state.owed === 20, 'accrual at the registry rate: 10% of $200 = $20 owed');
  ok(state.owed > Trust.TAX_TRIGGER_OWED && state.trucksDueAt === T1 + Trust.TAX_TRUCK_DELAY_MS,
    'owed over the $15 trigger: trucks due 10 minutes after the crossing sale');
  ok(!Trust.taxState(Economy.getHistory(), T1 + Trust.TAX_TRUCK_DELAY_MS - 1).trucksPresent,
    'one millisecond early, no trucks');
  ok(Trust.taxState(Economy.getHistory(), T1 + Trust.TAX_TRUCK_DELAY_MS).trucksPresent,
    'at 10 minutes, the white trucks are present');

  // The package vector: a $20 sale under the trucks.
  const T2 = T1 + Trust.TAX_TRUCK_DELAY_MS;
  const owedBefore = Trust.taxState(Economy.getHistory(), T2).owed;
  const split = Trust.confiscationFor(20);
  ok(split.confiscated === 4 && split.dealerKept === 16 && split.rate === 0.20,
    'the package split: 20% of $20 = $4 confiscated, $16 to the dealer');
  Economy.addItem('phone', 2);
  const cashBefore = Economy.cash;
  const seized = Economy.sell('phone', 2, {
    price: 0,
    at: T2,
    tax: {
      kind: 'confiscation', zoneId: 'merch_block_south', gross: 20,
      rate: split.rate, confiscated: split.confiscated,
      dealerKept: split.dealerKept, discharged: split.confiscated,
    },
  });
  ok(seized.ok && seized.transaction.cashDelta === 0 && Economy.cash === cashBefore,
    'the confiscated sale pays the player NOTHING (cash unmoved)');
  ok(Economy.inventory.phone === 0, 'the merch is gone — the dealer has it');
  ok(seized.transaction.tax.confiscated === 4 && seized.transaction.tax.dealerKept === 16,
    'the sale entry names the whole split: gross, confiscated, dealer-kept');
  const notice = Economy.recordTaxNotice({
    at: T2, source: 'trust',
    tax: {
      zoneId: 'merch_block_south', gross: 20, confiscated: split.confiscated,
      dealerKept: split.dealerKept, owedBefore, owedAfter: owedBefore - split.confiscated,
    },
  });
  ok(notice.ok && notice.transaction.reason === 'tax-notice' && notice.transaction.cashDelta === 0,
    'a tax notice appears in the economy ledger, moving nothing');
  const notices = Trust.taxNotices(Economy.getHistory());
  ok(notices.length === 1 && notices[0].tax.confiscated === 4 && notices[0].tax.dealerKept === 16,
    'the notice reads back with the split intact');
  state = Trust.taxState(Economy.getHistory(), T2);
  ok(state.owed === owedBefore - 4, 'the confiscation discharges what the City took: owed $20 -> $16');
  ok(state.trucksDueAt === null && !state.trucksPresent && state.confiscations === 1 && state.notices === 1,
    'the trucks leave after the confiscation; the fold counts the event');
  ok(Economy.verifyHistory().ok, 'the whole taxed book — accrual, confiscation, notice — verifies');

  // The debt still stands over the trigger: the next taxed
  // sale calls the trucks again.
  const T3 = T2 + 3600000;
  Economy.addItem('phone', 20);
  Economy.sell('phone', 20, {
    at: T3,
    tax: Trust.accrualFor(streetTax, { zoneId: 'merch_block_south', gross: 200 }),
  });
  state = Trust.taxState(Economy.getHistory(), T3);
  ok(state.owed === 36 && state.trucksDueAt === T3 + Trust.TAX_TRUCK_DELAY_MS,
    'still over the trigger after another taxed sale: the trucks are called again');

  // ---------- 6. seal integrity over the taxed book ----------
  console.log('seal integrity');
  const book = Economy.getHistory();
  const tamperedTax = JSON.parse(JSON.stringify(book));
  const accrualEntry = tamperedTax.find((e) => e.tax?.kind === 'accrual');
  accrualEntry.tax.amount = 999;
  const v1 = Economy.verifyHistory(tamperedTax);
  ok(!v1.ok && v1.code === 'seal-mismatch' && v1.failId === accrualEntry.id,
    'a tampered tax amount breaks the seal AT that entry');
  const tamperedNotice = JSON.parse(JSON.stringify(book));
  const noticeEntry = tamperedNotice.find((e) => e.tax?.kind === 'notice');
  noticeEntry.tax.confiscated = 0;
  const v2 = Economy.verifyHistory(tamperedNotice);
  ok(!v2.ok && v2.code === 'seal-mismatch' && v2.failId === noticeEntry.id,
    'a tampered notice figure breaks the seal AT the notice');
  const stripped = JSON.parse(JSON.stringify(book));
  delete stripped[0].seal;
  const v3 = Economy.verifyHistory(stripped);
  ok(!v3.ok && v3.code === 'unsealed-entry' && v3.failId === stripped[0].id,
    'a seal-stripped entry is reported, never passed silently');
  ok(Economy.verifyHistory(book).ok, 'the untampered taxed book still verifies');
}

// ---------- 7. the registry tells the truth ----------
console.log('registry truth');
{
  ok(streetTax.applied === true && streetTax.appliedBy === 'U-039',
    'merch-block.json streetTax.applied is true, applied by U-039');
  ok(streetTax.byZone.merch_block_south === 0.1, 'the rate itself is unchanged data: 0.10 on merch_block_south');
}

console.log(`\nSTREET TAX ${failures ? 'FAILED' : 'OK'}: ${checks} checks, ${failures} failures`);
process.exitCode = failures ? 1 : 0;
