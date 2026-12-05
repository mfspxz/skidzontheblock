// Live smoke — WO-302 BLOCK PARTY MODE against
// production (skidz-governor.cutecity.workers.dev).
// Fresh smoke identities (left in production as
// artifacts, per the established pattern) prove, over
// the real network:
//  - a party is created for the current-or-next
//    Vancouver night on a fresh smoke zone, and the
//    Worker badges the zone's Durable Object with the
//    schedule (zoneNotified, and the public state read
//    names the party);
//  - the party reads back with its window frozen from
//    the dials;
//  - entry behaves honestly for the actual clock: if
//    the smoke runs inside the window, a second player
//    enters and anchors at GENESIS; if it runs outside,
//    entry refuses 'party-not-open' — the smoke asserts
//    whichever the clock makes true, never forces it.
// Run: node tools/wo302_live_smoke.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import { generateIdentity, fetchTransport } from '../client/js/systems/sync.js';
import {
  PARTY_DIALS, partyWindow, nightKeyFor, createPartyClient,
} from '../client/js/systems/party.js';

const BASE = 'https://skidz-governor.cutecity.workers.dev';
let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
async function raw(path) {
  const res = await fetch(`${BASE}${path}`);
  return { status: res.status, body: await res.json() };
}

const health = await raw('/health');
ok(health.body && health.body.ok === true, 'production health ok');

// Candidate night keys, soonest first. The SERVER's
// window is the authority (its tz reading is the real
// one); locally computed windows are only used to pick
// candidates, never asserted against the server's.
const now = Date.now();
const candidates = [];
for (const probe of [0, 6, 12, 18, 24, 30, 36, 42]) {
  const key = nightKeyFor(now + probe * 3600e3);
  if (key && !candidates.includes(key)) candidates.push(key);
}
ok(candidates.length > 0, `candidate night keys resolve (${candidates.join(', ')})`);

const host = (await generateIdentity()).identity;
console.log('smoke host:', host.accountId);
const reg = await fetch(`${BASE}/v1/register`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    accountId: host.accountId, keyId: host.keyId, publicKey: host.publicKey,
  }),
}).then(r => r.json());
ok(reg.ok === true, 'host registered on production');

const zone = `smoke-party-${new Date(now).toISOString().replace(/[^0-9]/g, '').slice(0, 14)}`;
const client = createPartyClient({
  identity: host, transport: fetchTransport(BASE), storage: createMemoryStorage(),
});
let created = null;
for (const night of candidates) {
  const attempt = await client.create({ zone, night });
  if (attempt.ok) { created = attempt; break; }
  if (attempt.code !== 'party-window-past') {
    ok(false, `create for ${night} refused unexpectedly: ${attempt.code}`);
    break;
  }
}
ok(!!created && created.already === false, 'the party is created on production');
ok(created.party.endsAt - created.party.startsAt === 10 * 3600e3,
  "the server's window spans exactly the dial night (21:00 -> 07:00 Vancouver)");
ok(created.zoneNotified === true, "the zone's Durable Object was badged by the Worker");
const win = { startsAt: created.party.startsAt, endsAt: created.party.endsAt };

const state = await raw(`/v1/zones/${zone}/state`);
ok(state.status === 200 && state.body.stats
  && state.body.stats.scheduledParty
  && state.body.stats.scheduledParty.id === created.party.partyId,
"the public zone state read names the scheduled party");

const view = await client.get(created.party.partyId);
const inWindow = now >= win.startsAt && now < win.endsAt;
ok(view.ok && view.party.partyId === created.party.partyId
  && view.state === (inWindow ? 'open' : 'scheduled'),
`the party reads back (${view.state})`);

const guest = (await generateIdentity()).identity;
await fetch(`${BASE}/v1/register`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    accountId: guest.accountId, keyId: guest.keyId, publicKey: guest.publicKey,
  }),
});
const guestClient = createPartyClient({
  identity: guest, transport: fetchTransport(BASE), storage: createMemoryStorage(),
});
const entry = await guestClient.enter(created.party.partyId);
if (inWindow) {
  ok(entry.ok && entry.entrant.entrySeq === 0 && entry.entrant.entrySeal === 'GENESIS',
    'inside the window the guest enters, anchored at GENESIS');
} else {
  ok(!entry.ok && entry.code === 'party-not-open',
    "outside the window entry refuses 'party-not-open' (the honest answer for this clock)");
}
console.log(`party dials live: start ${PARTY_DIALS.startHour}:00, end ${PARTY_DIALS.endHour}:00 ${PARTY_DIALS.tz}`);

console.log(`WO-302 LIVE SMOKE DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-302 LIVE SMOKE: FAILURES PRESENT');
