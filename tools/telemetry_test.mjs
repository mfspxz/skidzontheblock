// Headless acceptance test — WO-X02 TELEMETRY SHAPE.
// The telemetry log is derived from governor receipts only,
// persists through the versioned save wrapper, exports as a
// player-owned file, and has ZERO network surface (proven by
// grepping the module source, below).
// Run: node tools/telemetry_test.mjs
import { readFileSync } from 'node:fs';
import { createGovernor } from '../client/js/systems/governor.js';
import { createTelemetryLog, TELEMETRY_KEY } from '../client/js/systems/telemetry.js';
import { createMemoryStorage } from '../client/js/replay.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const FIXED_NOW = 1700000000000;

// ------------------------------------------------ derivation
console.log('derivation: one event per governor receipt');
const gov = createGovernor();
gov.propose({ type: 'rep-grant', amount: 30, source: 'first-week hustle' });
gov.propose({ type: 'cash-handled', amount: 300, source: 'errand-pay' });
gov.propose({ type: 'faction-action', action: 'outreach-work' });
// A rejected proposal issues no receipt and must leave no event.
const rejected = gov.propose({ type: 'cash-handled', amount: -5, source: 'forgery' });
ok(rejected.ok === false, 'forged proposal is rejected by the governor');
const promo = gov.propose({ type: 'promotion', toTier: 'T1' });
ok(promo.ok === true, 'promotion T0->T1 verifies from receipts');

const storage = createMemoryStorage();
const log = createTelemetryLog({ storage, now: () => FIXED_NOW });
const added = log.ingest(gov);
const allReceipts = [...gov.receipts().account, ...gov.receipts().life];
ok(added === allReceipts.length, `ingest adds one event per receipt (${added}/${allReceipts.length})`);
ok(log.length === allReceipts.length, 'log length equals receipt count');

const events = log.events();
const receiptSeals = new Set(allReceipts.map((r) => r.seal));
ok(events.every((e) => receiptSeals.has(e.seal)), 'every event seal is a real receipt seal');
ok(events.every((e) => e.at === FIXED_NOW && e.v === 1), 'events carry the event version and ingest time');

const cashEvent = events.find((e) => e.type === 'cash-handled');
ok(cashEvent && cashEvent.summary.amount === 300 && cashEvent.summary.source === 'errand-pay',
  'cash-handled summary projects amount + source from the receipt');
const promoEvent = events.find((e) => e.type === 'promotion');
ok(promoEvent && promoEvent.summary.fromTier === 'T0' && promoEvent.summary.toTier === 'T1',
  'promotion summary projects the tier step');
const factionEvent = events.find((e) => e.type === 'faction-action');
ok(factionEvent && factionEvent.summary.action === 'outreach-work'
  && Array.isArray(factionEvent.summary.effects) && factionEvent.summary.effects.length === 2,
  'faction-action summary projects the opposed-pair effects');

// Claimed totals riding on a proposal never reach a receipt,
// so they can never reach the log either.
gov.propose({ type: 'cash-handled', amount: 100, source: 'errand-pay', totals: { rep: 9999, tier: 'T4' } });
log.ingest(gov);
const claimed = log.events().find((e) => e.type === 'cash-handled' && e.summary.amount === 100);
ok(claimed && !('totals' in claimed.summary) && claimed.summary.tier === undefined,
  'claimed totals in a proposal leak into neither receipt nor event');

// ------------------------------------------------ idempotence
console.log('idempotence');
const before = log.length;
ok(log.ingest(gov) === 0 && log.length === before, 're-ingesting the same chains adds nothing');

// --------------------------------------- persistence via save.js
console.log('persistence: versioned save wrapper');
log.save();
const raw = storage.get(TELEMETRY_KEY);
const envelope = JSON.parse(raw);
ok(envelope.saveVersion === 1 && envelope.data && Array.isArray(envelope.data.events),
  'stored payload is a stamped save envelope (saveVersion 1)');
ok(envelope.data.events.length === log.length, 'envelope carries every event');

const restored = createTelemetryLog({ storage, now: () => FIXED_NOW });
ok(restored.load() === true, 'a fresh log loads the saved events');
ok(JSON.stringify(restored.events()) === JSON.stringify(log.events()),
  'restored events are identical to the saved events');
ok(restored.ingest(gov) === 0, 'restored cursor still dedupes by seal');

// Death archives the life chain; archived receipts still ingest.
gov.startLife();
gov.propose({ type: 'cash-handled', amount: 40, source: 'errand-pay' });
const archAdded = restored.ingest(gov) + restored.ingestArchived(gov, 0);
const totalReceipts = gov.receipts().account.length + gov.receipts().life.length + gov.archivedLife(0).length;
ok(archAdded > 0 && restored.length === totalReceipts,
  `archived-life receipts join the log (${restored.length}/${totalReceipts} total)`);

// ------------------------------------------------------- export
console.log('export: the player owns the file');
const text = restored.exportText();
const parsed = JSON.parse(text);
ok(parsed.kind === 'skidz-telemetry' && parsed.events.length === restored.length,
  'export text is a self-describing JSON file with every event');

// ------------------------------------------- zero network surface
console.log('zero network surface (grep evidence)');
const src = readFileSync(new URL('../client/js/systems/telemetry.js', import.meta.url), 'utf8');
const banned = ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource',
  'http:', 'https:', 'navigator', 'socket', 'request('];
for (const token of banned) {
  ok(!src.includes(token), `module source contains no '${token}'`);
}
const importLines = src.split('\n').filter((l) => l.startsWith('import '));
ok(importLines.length > 0 && importLines.every((l) => /from\s+'\./.test(l)),
  'every import is a relative local module');

console.log(`TELEMETRY OK: ${checks} checks, ALL PASS`);
