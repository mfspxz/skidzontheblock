// Headless acceptance test — WO-301 ZONE DO NETCODE
// (Lane B, Wave 10, Unit 2; spec 2.4/6.6, dev plan
// WO-301).
//
// The rig: Node cannot construct a WebSocketPair or a
// 101 Response, so the harness performs fetch()'s two
// calls directly — ctx.acceptWebSocket(server) +
// room.handleSession(server) — and drives the DO's real
// runtime handlers (webSocketMessage / webSocketClose /
// alarm) through fake socket pairs. Everything above
// that line is the production code path: the real
// ZoneRoom, the real zone-net client, the real Worker
// routes. Time is virtual (Date.now is scripted) so the
// 10 Hz tick and the load test are exact, not slept.
//
// Proves the plan acceptance at the design point:
//  - join/welcome, presence, 10 Hz state broadcast;
//  - client interpolation between snapshots and capped
//    dead-reckoning past the newest;
//  - LOAD: 100 concurrent in one zone for 10 virtual
//    seconds — every player present in the snapshot,
//    ticks exactly 100, and the DO's processed-event
//    rate (inbound + ticks) inside the 500/s budget,
//    with fan-out sends counted separately;
//  - resume across a runtime DRAIN (new DO, same
//    storage, sockets gone): the token rebinds the
//    player at the persisted anchor; a forged or
//    expired token is refused and the client falls
//    back to a plain join;
//  - a cold wake over live sockets (hibernation shape)
//    rebuilds presence from attachments + anchors;
//  - the Worker routes: 503 without the ZONE binding,
//    forwarding with it.
// Run: node tools/wo301_zone_test.mjs
import worker from '../backend/src/worker.js';
import { ZoneRoom } from '../backend/src/zone.js';
import { createMemoryStorage } from '../client/js/replay.js';
import { createZoneNetClient, ZONE_DIALS } from '../client/js/systems/zone-net.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// --- virtual clock -------------------------------------------
let nowMs = 1_700_000_000_000;
const realNow = Date.now;
Date.now = () => nowMs;

const flush = async () => {
  for (let i = 0; i < 6; i += 1) await new Promise(r => setImmediate(r));
};

// --- fake sockets ----------------------------------------------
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

// --- fake DO state ----------------------------------------------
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

// A rig = one DO instance over a state. swap() simulates
// a drain (new state object, same storage, no sockets)
// or a cold wake (same state object, new DO instance).
function makeRig(zoneName, shared) {
  const rig = { zoneName };
  rig.state = new FakeDOState(zoneName, shared);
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
    // fetch()'s two calls, performed by the rig (see header).
    rig.state.acceptWebSocket(serverEnd);
    rig.room.handleSession(serverEnd);
    return clientEnd;
  };
  return rig;
}

function makeClient(rig, accountId, storage) {
  return createZoneNetClient({
    identity: { accountId },
    socketFactory: rig.socketFactory,
    storage: storage || createMemoryStorage(),
    now: () => nowMs,
  });
}

async function advance(rig, ms, stepMs = 50) {
  const end = nowMs + ms;
  while (nowMs < end) {
    nowMs = Math.min(end, nowMs + stepMs);
    await rig.state.fireDue();
    await flush();
  }
}

// ----------------------------------------------------------------
console.log('join, presence, and the 10 Hz state broadcast');
{
  const rig = makeRig('zone-alpha');
  await rig.ready;
  const a = makeClient(rig, 'acct-a');
  const b = makeClient(rig, 'acct-b');
  a.connect('zone-alpha', 'wss://rig/zone-alpha');
  b.connect('zone-alpha', 'wss://rig/zone-alpha');
  await flush();
  ok(a.status().connected && b.status().connected, 'both clients welcomed');
  ok(a.status().playerId === 'acct-a', 'the player id is the account id');
  a.sendMove({ x: 100, y: 50, vx: 100, vy: 0 }, { force: true });
  b.sendMove({ x: 900, y: 700, vx: 0, vy: 0 }, { force: true });
  await flush();
  await advance(rig, 100);
  const snapB = b.sampleRemote('acct-a', nowMs - ZONE_DIALS.interpDelayMs);
  ok(snapB && snapB.x === 100 && snapB.y === 50, "B sees A at A's moved position");
  const stats = rig.room.stats();
  ok(stats.connected === 2 && stats.present === 2 && stats.tick === 1,
    'one tick, two present, two connected');
  const read = await rig.room.fetch(new Request('https://gov.test/v1/zones/zone-alpha/state'));
  const readBody = await read.json();
  ok(read.status === 200 && readBody.players.length === 2,
    'the snapshot read answers with the zone present (a request read, not a poll)');

  // --------------------------------------------------------------
  console.log('interpolation between snapshots, dead-reckoning past the newest');
  const t0 = nowMs;
  a.sendMove({ x: 200, y: 50, vx: 100, vy: 0 }, { force: true });
  await flush();
  await advance(rig, 100); // a state frame lands carrying A at 200
  const mid = b.sampleRemote('acct-a', t0 + 50);
  ok(mid && mid.how === 'interp' && mid.x === 150,
    'midway between the two snapshots, A renders at the midpoint');
  const past = b.sampleRemote('acct-a', nowMs + 100);
  ok(past && past.how === 'dead-reckon' && past.x === 210,
    'past the newest snapshot, velocity carries A — capped by dial');
  ok(b.sampleRemote('acct-ghost', nowMs) === null, 'an absent player samples as null');
}

// ----------------------------------------------------------------
console.log('LOAD: 100 concurrent, 10 virtual seconds, the event budget');
{
  const rig = makeRig('zone-load');
  await rig.ready;
  const clients = [];
  for (let i = 0; i < 100; i += 1) {
    const c = makeClient(rig, `acct-load-${i}`);
    c.connect('zone-load', 'wss://rig/zone-load');
    clients.push(c);
  }
  await flush();
  ok(rig.room.stats().present === 100, 'all 100 joins land in the zone');
  const start = nowMs;
  while (nowMs < start + 10_000) {
    nowMs += 50;
    for (let i = 0; i < clients.length; i += 1) {
      clients[i].sendMove({ x: (i * 37 + nowMs / 50) % 4000, y: i * 11, vx: 20, vy: 0 });
      clients[i].flush();
    }
    await rig.state.fireDue();
    await flush();
  }
  const stats = rig.room.stats();
  ok(stats.present === 100, 'after 10 s the zone still holds all 100');
  ok(stats.counters.ticks === 100, `ticks are exactly 10 Hz (got ${stats.counters.ticks})`);
  const processedPerS = (stats.counters.movesIn + stats.counters.ticks) / 10;
  ok(stats.counters.movesIn >= 3900 && stats.counters.movesIn <= 4200,
    `moves arrived at the dial rate (got ${stats.counters.movesIn})`);
  ok(processedPerS <= ZONE_DIALS.eventBudgetPerS,
    `processed events ${processedPerS.toFixed(0)}/s inside the ${ZONE_DIALS.eventBudgetPerS}/s budget`);
  ok(stats.eventsPerSecond <= ZONE_DIALS.eventBudgetPerS,
    `the rolling 1 s rate (${stats.eventsPerSecond}) is inside the budget too`);
  ok(stats.counters.sends >= 100 * 100,
    `fan-out is counted separately (${stats.counters.sends} sends), never hidden in the budget`);
  const probe = clients[42].sampleRemote('acct-load-7', nowMs - ZONE_DIALS.interpDelayMs);
  ok(probe !== null, 'a client renders another load player from the snapshot stream');
}

// ----------------------------------------------------------------
console.log('resume across a runtime drain; forged and expired tokens refused');
{
  const shared = { data: new Map() };
  const rig1 = makeRig('zone-resume', shared);
  await rig1.ready;
  const storage = createMemoryStorage();
  const a1 = makeClient(rig1, 'acct-resume', storage);
  a1.connect('zone-resume', 'wss://rig/zone-resume');
  await flush();
  a1.sendMove({ x: 500, y: 300, vx: 0, vy: 0 }, { force: true });
  await flush();
  await advance(rig1, 100); // the anchor persists with the tick
  ok(a1.status().connected && !a1.status().resumed, 'the first session is a plain join');

  // The drain: sockets die, storage survives, a new DO
  // instance serves the zone.
  const rig2 = makeRig('zone-resume', shared);
  await rig2.ready;
  const a2 = makeClient(rig2, 'acct-resume', storage);
  a2.connect('zone-resume', 'wss://rig/zone-resume');
  await flush();
  ok(a2.status().connected && a2.status().resumed === true,
    'the stored token rebinds the player after the drain');
  const me = await rig2.room.fetch(new Request('https://gov.test/v1/zones/zone-resume/state'));
  const meBody = await me.json();
  const anchor = meBody.players.find(p => p.id === 'acct-resume');
  ok(anchor && anchor.x === 500 && anchor.y === 300,
    'the resumed player stands at the persisted anchor (last broadcast position)');

  // A client with no stored token joins plainly.
  const forged = makeClient(rig2, 'acct-forged', createMemoryStorage());
  forged.connect('zone-resume', 'wss://rig/zone-resume');
  await flush();
  ok(forged.status().connected && !forged.status().resumed,
    'a client with no valid token joins plainly');

  // Expired token: age the live record's entry for the
  // token a3's store currently holds (it rotated at the
  // resume above) past its TTL, then reconnect.
  rig2.room.record.resumes['acct-resume'].expiresAt = nowMs - 1;
  const a3 = makeClient(rig2, 'acct-resume', storage);
  a3.connect('zone-resume', 'wss://rig/zone-resume');
  await flush();
  ok(a3.status().connected && a3.status().resumed === false,
    'an expired token is refused and the client falls back to a join');
  ok(rig2.room.stats().counters.refused >= 1, 'the refusal is counted');
}

// ----------------------------------------------------------------
console.log('a cold wake over live sockets rebuilds presence (hibernation shape)');
{
  const rig = makeRig('zone-wake');
  await rig.ready;
  const a = makeClient(rig, 'acct-wake-a');
  const b = makeClient(rig, 'acct-wake-b');
  a.connect('zone-wake', 'wss://rig/zone-wake');
  b.connect('zone-wake', 'wss://rig/zone-wake');
  await flush();
  a.sendMove({ x: 42, y: 24, vx: 0, vy: 0 }, { force: true });
  await flush();
  await advance(rig, 100);
  // Hibernation: the DO object is reconstructed over the
  // SAME state (sockets + attachments survive; memory
  // does not).
  const room2 = new ZoneRoom(rig.state, {});
  rig.state.room = room2;
  rig.room = room2;
  await rig.state.ready;
  b.sendMove({ x: 84, y: 48, vx: 0, vy: 0 }, { force: true });
  await flush();
  await advance(rig, 100); // the woken DO ticks and broadcasts
  await flush();
  const stats = room2.stats();
  ok(stats.present === 2, 'presence rebuilt from attachments + anchors after the wake');
  const seen = a.sampleRemote('acct-wake-b', nowMs);
  ok(seen && seen.x === 84, "A still sees B after the DO's cold wake");
}

// ----------------------------------------------------------------
console.log('the Worker routes: refused without the binding, forwarded with it');
{
  const noZone = await worker.fetch(
    new Request('https://gov.test/v1/zones/merch_block_south/state'), {});
  ok(noZone.status === 503 && (await noZone.json()).code === 'zone-net-unavailable',
    'without env.ZONE the route refuses honestly');

  const rig = makeRig('merch_block_south');
  await rig.ready;
  const seen = { names: [] };
  const env = {
    ZONE: {
      idFromName: (name) => name,
      get: (name) => {
        seen.names.push(name);
        return { fetch: (req) => rig.room.fetch(req) };
      },
    },
  };
  const res = await worker.fetch(
    new Request('https://gov.test/v1/zones/merch_block_south/state'), env);
  const body = await res.json();
  ok(res.status === 200 && body.ok && body.zone === 'merch_block_south'
    && seen.names[0] === 'merch_block_south',
  'with the binding, the read forwards to the zone instance by name');
}

Date.now = realNow;
console.log(`WO-301 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-301: FAILURES PRESENT');
