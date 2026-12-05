// Headless acceptance test — WO-302 BLOCK PARTY MODE
// (Lane B, Wave 11, Unit 1; spec 4.4, dev plan WO-302).
//
// Harness: node driving the Worker's real fetch handler
// against FakeD1, the real party + zone-net clients, and
// the wo301 rig for the zone Durable Object. Time is
// virtual (Date.now scripted) so the night is exact.
//
// Proves the plan acceptance — a 4-player party completes
// a night and the winner is provable from receipts alone:
//  - the window is the Vancouver night of the dials
//    (21:00 -> 07:00, the dawn settleHour mirrored);
//  - create: one party per zone per window, idempotent
//    for its host, the zone DO badged at creation;
//  - entry anchors at the canonical chain head —
//    receipts BEFORE entry never count, re-entry never
//    moves the anchor, entry outside the window refuses;
//  - the night folds by the governor's own cash
//    semantics (in minus spend), provisional standings
//    labelled while open;
//  - the close (first read at/after 7am) fixes every end
//    anchor in one pass; the recorded result never moves
//    again, whatever anyone earns afterwards;
//  - a third party re-proves the result from the public
//    chains alone (verifyPartyResult): tampered scores,
//    tampered receipts, truncated chains, and fake
//    winners each refuse with their own code;
//  - the zone badge flips phantom -> party -> phantom
//    across the window on welcome/state frames;
//  - the forgery battery: unregistered author,
//    version-vector gap, wrong kind.
// Run: node tools/wo302_party_test.mjs
import worker from '../backend/src/worker.js';
import { ZoneRoom } from '../backend/src/zone.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { envelopeSeal, GENESIS } from '../backend/src/core.js';
import { createMemoryStorage } from '../client/js/replay.js';
import { generateIdentity, createNoterSigner } from '../client/js/systems/sync.js';
import {
  PARTY_DIALS, partyWindow, nightKeyFor, foldPartyWindow,
  verifyPartyResult, createPartyClient,
} from '../client/js/systems/party.js';
import { createZoneNetClient } from '../client/js/systems/zone-net.js';
import { DAWN_DIALS } from '../client/js/dawn.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const clone = (v) => JSON.parse(JSON.stringify(v));

// --- virtual clock -------------------------------------------
const NIGHT = '2026-11-23';
const WIN = partyWindow(NIGHT);
let nowMs = WIN.startsAt - 3600e3; // one hour before doors
const realNow = Date.now;
Date.now = () => nowMs;
const flush = async () => {
  for (let i = 0; i < 6; i += 1) await new Promise(r => setImmediate(r));
};

// --- the wo301 rig (fake sockets + fake DO state) -------------
class FakeSocket {
  constructor() {
    this.listeners = { message: [], close: [] };
    this.attachment = undefined;
    this.closed = false;
    this.peer = null;
    this.received = [];
  }

  addEventListener(type, fn) { this.listeners[type].push(fn); }

  send(data) {
    if (this.closed) throw new Error('send on closed socket');
    const peer = this.peer;
    queueMicrotask(() => { if (peer) peer._deliver(data); });
  }

  _deliver(data) {
    this.received.push(data);
    for (const fn of this.listeners.message) fn({ data });
  }

  close(code = 1000, reason = '') {
    if (this.closed) return;
    this.closed = true;
    const peer = this.peer;
    queueMicrotask(() => {
      for (const fn of this.listeners.close) fn({ code, reason });
      if (peer && !peer.closed) {
        peer.closed = true;
        for (const fn of peer.listeners.close) fn({ code, reason });
      }
    });
  }

  serializeAttachment(value) {
    this.attachment = value === undefined ? value : JSON.parse(JSON.stringify(value));
  }

  deserializeAttachment() {
    return this.attachment === undefined ? null : JSON.parse(JSON.stringify(this.attachment));
  }
}

class FakeDOState {
  constructor(name, shared) {
    this.id = { name };
    this.shared = shared || { data: new Map() };
    this.sockets = new Set();
    this.alarmAt = null;
    this.room = null;
    const store = this.shared.data;
    this.storage = {
      get: async (k) => (store.has(k) ? JSON.parse(JSON.stringify(store.get(k))) : undefined),
      put: async (k, v) => { store.set(k, JSON.parse(JSON.stringify(v))); },
      delete: async (k) => { store.delete(k); },
      getAlarm: async () => this.alarmAt,
      setAlarm: async (t) => { this.alarmAt = t; },
      deleteAlarm: async () => { this.alarmAt = null; },
    };
  }

  acceptWebSocket(ws) { this.sockets.add(ws); }

  getWebSockets() { return [...this.sockets].filter(ws => !ws.closed); }

  blockConcurrencyWhile(fn) { this.ready = fn(); return this.ready; }

  async fireDue() {
    let fired = false;
    while (this.alarmAt !== null && this.alarmAt <= nowMs) {
      this.alarmAt = null;
      await this.room.alarm();
      fired = true;
    }
    return fired;
  }
}

function makeRig(zoneName) {
  const rig = { zoneName };
  rig.state = new FakeDOState(zoneName);
  rig.room = new ZoneRoom(rig.state, {});
  rig.state.room = rig.room;
  rig.ready = rig.state.ready;
  rig.socketFactory = () => {
    const clientEnd = new FakeSocket();
    const serverEnd = new FakeSocket();
    clientEnd.peer = serverEnd;
    serverEnd.peer = clientEnd;
    let closeHandled = false;
    serverEnd.addEventListener('message', (ev) => {
      rig.room.webSocketMessage(serverEnd, ev.data);
    });
    serverEnd.addEventListener('close', (ev) => {
      if (closeHandled) return;
      closeHandled = true;
      rig.room.webSocketClose(serverEnd, ev.code, ev.reason);
    });
    rig.state.acceptWebSocket(serverEnd);
    rig.room.handleSession(serverEnd);
    return clientEnd;
  };
  return rig;
}

const rigs = new Map();
function rigFor(name) {
  if (!rigs.has(name)) rigs.set(name, makeRig(name));
  return rigs.get(name);
}

const env = {
  DB: new FakeD1(),
  RATE_LIMIT_MAX: '1000',
  RATE_LIMIT_WINDOW_S: '60',
  ZONE: {
    idFromName: (name) => name,
    get: (name) => ({ fetch: (req) => rigFor(name).room.fetch(req) }),
  },
};

function workerTransport() {
  return async (path, { method = 'GET', body } = {}) => {
    const init = { method, headers: { 'content-type': 'application/json' } };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
    return { status: res.status, body: await res.json() };
  };
}
const transport = workerTransport();
async function raw(method, path, body) { return transport(path, { method, body }); }

async function register(identity) {
  const res = await raw('POST', '/v1/register', {
    accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey,
  });
  if (!(res.status === 200 && res.body.ok)) throw new Error(`register failed: ${JSON.stringify(res)}`);
}

function partyClient(identity) {
  return createPartyClient({
    identity, transport, storage: createMemoryStorage(), now: () => nowMs,
  });
}

// A governor envelope chain for one account (wo101 pattern).
function governorClient(accountId) {
  let head = GENESIS;
  return {
    async propose(transition) {
      const envelope = {
        accountId, transition, prevSeal: head,
        seal: envelopeSeal(accountId, transition, head),
      };
      const res = await raw('POST', '/v1/propose', envelope);
      if (res.status === 200 && res.body.ok) head = envelope.seal;
      return res;
    },
    get head() { return head; },
  };
}

async function zoneState(zone) {
  const res = await rigFor(zone).room.fetch(
    new Request(`https://gov.test/v1/zones/${zone}/state`));
  return res.json();
}

// ----------------------------------------------------------------
console.log('the window: a Vancouver night, doors 21:00, scoring closes at dawn');
{
  ok(PARTY_DIALS.endHour === DAWN_DIALS.settleHour,
    "the party's end hour IS the dawn settle hour (the mirror holds)");
  ok(WIN.endsAt - WIN.startsAt === 10 * 3600e3, 'the night spans exactly 10 hours');
  ok(nightKeyFor(WIN.startsAt + 1) === NIGHT && nightKeyFor(WIN.endsAt - 1) === NIGHT,
    'the window belongs to its night key at both ends');
  ok(nightKeyFor(WIN.startsAt - 3600e3) === null, 'an hour before doors is no night');
  const chain = [
    { seq: 1, type: 'cash-handled', data: { amount: 500 } },
    { seq: 2, type: 'cash-handled', data: { amount: 300 } },
    { seq: 3, type: 'spend', data: { amount: 50 } },
    { seq: 4, type: 'rep-grant', data: { amount: 9 } },
  ];
  const folded = foldPartyWindow(chain, 1, 4);
  ok(folded.score === 250 && folded.cashIn === 300 && folded.spent === 50 && folded.receipts === 3,
    'the window fold is the governor cash fold: in minus spend; other types move no cash (all 3 window receipts counted as covered)');
  ok(foldPartyWindow(chain, 0, 1).score === 500, 'the fold honours the entry anchor exactly');
}

// ----------------------------------------------------------------
console.log('setup: a host, four players, and money earned BEFORE the party');
const host = (await generateIdentity()).identity;
const idA = (await generateIdentity()).identity;
const idB = (await generateIdentity()).identity;
const idC = (await generateIdentity()).identity;
const idD = (await generateIdentity()).identity;
for (const id of [host, idA, idB, idC, idD]) await register(id);
const govA = governorClient(idA.accountId);
const govB = governorClient(idB.accountId);
const govC = governorClient(idC.accountId);
const govD = governorClient(idD.accountId);
let aFirstSeal;
{
  const earned = await govA.propose({ type: 'cash-handled', amount: 500, source: 'pre-party-shift' });
  ok(earned.status === 200 && earned.body.ok, "A's pre-party earnings land on A's chain");
  aFirstSeal = earned.body.receipts.find(r => r.scope === 'life').seal;
}

// ----------------------------------------------------------------
console.log('create: one party per zone per window, the zone badged at creation');
const hostParty = partyClient(host);
let partyId;
let tomorrowId;
{
  const created = await hostParty.create({ zone: 'party-zone', night: NIGHT });
  ok(created.ok && created.already === false, 'the host creates the party');
  partyId = created.party.partyId;
  ok(created.party.startsAt === WIN.startsAt && created.party.endsAt === WIN.endsAt,
    'the window is frozen into the record from the dials');
  ok(created.zoneNotified === true, "the zone's Durable Object was told its schedule");
  const state = await zoneState('party-zone');
  ok(state.stats.scheduledParty && state.stats.scheduledParty.id === partyId
    && state.stats.mode === 'phantom' && state.stats.party === null,
  'the zone carries the schedule, still phantom before doors');

  const again = await hostParty.create({ zone: 'party-zone', night: NIGHT });
  ok(again.ok && again.already === true && again.party.partyId === partyId,
    're-creating your own party returns it (idempotent)');

  const rival = await partyClient(idA).create({ zone: 'party-zone', night: NIGHT });
  ok(!rival.ok && rival.code === 'party-already-scheduled',
    "a second party over the same zone window conflicts, whoever hosts it");

  const tomorrow = await hostParty.create({ zone: 'party-zone', night: '2026-11-24' });
  ok(tomorrow.ok && tomorrow.party.partyId !== partyId, 'the next night is a different party');
  tomorrowId = tomorrow.party.partyId;
  const state2 = await zoneState('party-zone');
  ok(state2.stats.scheduledParty.id === partyId,
    "the zone holds BOTH nights' schedules; tonight's is the one it names before doors");

  const past = await hostParty.create({ zone: 'party-zone', night: '2020-01-01' });
  ok(!past.ok && past.code === 'party-window-past', 'a night already over refuses');
  const bogus = await hostParty.create({ zone: 'party-zone', night: 'not-a-night' });
  ok(!bogus.ok && bogus.code === 'invalid-night', 'a malformed night key refuses');
}

// ----------------------------------------------------------------
console.log('entry: doors, anchors, and the baseline that never moves');
const clientA = partyClient(idA);
const clientB = partyClient(idB);
const clientC = partyClient(idC);
const clientD = partyClient(idD);
{
  const early = await clientA.enter(partyId);
  ok(!early.ok && early.code === 'party-not-open', 'entry before doors refuses');

  nowMs = WIN.startsAt + 30 * 60e3; // 21:30: the night is on

  const watcher = createZoneNetClient({
    identity: { accountId: 'acct-watcher' },
    socketFactory: rigFor('party-zone').socketFactory,
    storage: createMemoryStorage(),
    now: () => nowMs,
  });
  watcher.connect('party-zone', 'wss://rig/party-zone');
  await flush();
  ok(watcher.status().mode === 'party' && watcher.status().party
    && watcher.status().party.id === partyId,
  "inside the window the zone's frames badge party mode: full co-presence");

  const eA = await clientA.enter(partyId);
  ok(eA.ok && eA.entrant.entrySeq === 1 && eA.entrant.entrySeal === aFirstSeal,
    "A's anchor is the seal of A's first receipt — the pre-party 500 sits AT the anchor, never inside the window");
  const eB = await clientB.enter(partyId);
  const eC = await clientC.enter(partyId);
  const eD = await clientD.enter(partyId);
  ok(eB.ok && eB.entrant.entrySeq === 0 && eB.entrant.entrySeal === 'GENESIS'
    && eC.ok && eD.ok, 'the other three anchor at GENESIS (empty chains)');
  const eB2 = await clientB.enter(partyId);
  ok(eB2.ok && eB2.already === true && eB2.entrant.entrySeq === 0,
    're-entry returns the ORIGINAL anchor');
  const ghost = await clientB.enter('pty_doesnotexist');
  ok(!ghost.ok && ghost.code === 'unknown-party', 'entering a party that does not exist refuses');
}

// ----------------------------------------------------------------
console.log("the night's play: the fold is cash in minus spend, inside the anchors");
{
  await govA.propose({ type: 'cash-handled', amount: 300, source: 'party-shift' });
  await govA.propose({ type: 'spend', amount: 50, purpose: 'merch' });
  await govB.propose({ type: 'cash-handled', amount: 900, source: 'party-shift' });
  await govC.propose({ type: 'cash-handled', amount: 900, source: 'party-shift' });
  await govD.propose({ type: 'cash-handled', amount: 100, source: 'party-shift' });
  await govD.propose({ type: 'spend', amount: 100, purpose: 'merch' });

  const view = await hostParty.get(partyId);
  ok(view.ok && view.state === 'open' && view.provisional === true && view.verification === null,
    'mid-night the standings are PROVISIONAL and no verification record exists yet');
  const byId = Object.fromEntries(view.standings.map(s => [s.accountId, s]));
  ok(byId[idA.accountId].score === 250, "A's provisional score is 300 in − 50 spent = 250 (the pre-party 500 excluded)");
  ok(byId[idB.accountId].score === 900 && byId[idC.accountId].score === 900,
    'B and C are tied at 900');
  ok(byId[idD.accountId].score === 0, "D earned and spent the same 100: score 0");
}

// ----------------------------------------------------------------
console.log('the close: first read after 7am fixes every anchor; the result never moves');
let finalView;
{
  nowMs = WIN.endsAt + 60e3;
  const state = await zoneState('party-zone');
  ok(state.stats.mode === 'phantom' && state.stats.party === null
    && state.stats.scheduledParty.id === tomorrowId,
  "after 7am the zone is phantom again, and the schedule it names is tomorrow's party");

  finalView = await hostParty.get(partyId);
  ok(finalView.ok && finalView.state === 'closed' && finalView.provisional === false,
    'the first read after the window closes the party');
  ok(deepEq([...finalView.winner].sort(), [idB.accountId, idC.accountId].sort())
    && finalView.tie === true, 'B and C win, tied at 900');
  const byId = Object.fromEntries(finalView.standings.map(s => [s.accountId, s]));
  ok(byId[idA.accountId].entrySeq === 1 && byId[idA.accountId].endSeq === 3
    && byId[idA.accountId].score === 250, "A's final window is receipts 2..3, score 250");
  ok(byId[idB.accountId].endSeq === 1 && byId[idD.accountId].endSeq === 2,
    'the end anchors are the chain heads at the close');

  await govB.propose({ type: 'cash-handled', amount: 5000, source: 'after-party' });
  const reread = await hostParty.get(partyId);
  const bRow = reread.standings.find(s => s.accountId === idB.accountId);
  ok(bRow.score === 900 && bRow.endSeq === 1 && reread.party.closedAt === finalView.party.closedAt,
    "B's 5000 earned after the close moves NOTHING: the recorded result stands");

  const idE = (await generateIdentity()).identity;
  await register(idE);
  const late = await partyClient(idE).enter(partyId);
  ok(!late.ok && late.code === 'party-ended', 'entry after the close refuses');
}

// ----------------------------------------------------------------
console.log('the third-party proof: the winner from the receipts alone');
{
  const chainsByAccount = {};
  for (const id of [idA, idB, idC, idD]) {
    const res = await raw('GET', `/v1/chains?account=${encodeURIComponent(id.accountId)}`);
    chainsByAccount[id.accountId] = res.body.chains;
  }
  const proof = verifyPartyResult(finalView.verification, chainsByAccount);
  ok(proof.ok && deepEq(proof.winners, [...finalView.winner].sort()),
    'a stranger holding only the public chains re-proves the winners');

  const scoreLie = clone(finalView.verification);
  scoreLie.standings.find(s => s.accountId === idA.accountId).score = 251;
  ok(verifyPartyResult(scoreLie, chainsByAccount).code === 'score-mismatch',
    'an inflated score refuses: the fold disagrees');

  const receiptLie = clone(chainsByAccount);
  receiptLie[idB.accountId].life[0].data.amount = 901;
  ok(verifyPartyResult(finalView.verification, receiptLie).code === 'chain-audit-failed',
    'a tampered receipt breaks the chain audit');

  const truncated = clone(chainsByAccount);
  truncated[idC.accountId].life = [];
  ok(verifyPartyResult(finalView.verification, truncated).code === 'end-anchor-out-of-range',
    'a chain shorter than its end anchor refuses');

  const winnerLie = clone(finalView.verification);
  winnerLie.winner = [idA.accountId];
  winnerLie.tie = false;
  ok(verifyPartyResult(winnerLie, chainsByAccount).code === 'winner-mismatch',
    'a crowned loser refuses: the argmax disagrees');
}

// ----------------------------------------------------------------
console.log('the forgery battery on the party stream');
{
  const stranger = (await generateIdentity()).identity; // never registered
  const refused = await partyClient(stranger).create({ zone: 'party-zone', night: '2026-11-25' });
  ok(!refused.ok && refused.code === 'identity-unregistered',
    'an unregistered author is refused at the identity gate');

  const signer = createNoterSigner(host);
  const gap = await signer.sign({
    kind: 'party-create', streamKey: `${host.accountId}:party`,
    position: 99, content: { zone: 'party-zone', night: '2026-11-26' }, now: nowMs,
  });
  const gapRes = await raw('POST', '/v1/party/create', gap);
  ok(gapRes.status === 409 && gapRes.body.code === 'version-vector-gap',
    'a version-vector gap refuses');

  const wrongKind = await signer.sign({
    kind: 'party-enter', streamKey: `${host.accountId}:party`,
    position: hostParty.status().partyCount + 1, content: { partyId }, now: nowMs,
  });
  const wrongRes = await raw('POST', '/v1/party/create', wrongKind);
  ok(wrongRes.status === 400 && wrongRes.body.code === 'invalid-noter-envelope',
    'an enter envelope at the create route refuses');
}

Date.now = realNow;
console.log(`WO-302 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-302: FAILURES PRESENT');
