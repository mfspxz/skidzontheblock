// WO-301 — ZONE DO NETCODE, server side (spec 2.4 /
// 6.6, dev plan WO-301). One Durable Object per zone;
// the Worker routes /v1/zones/<zone>/connect (WebSocket
// upgrade) and /v1/zones/<zone>/state (a snapshot read —
// a player-event read, never a poll; G2) to the instance
// named by the zone id.
//
// HIBERNATION API ONLY: sockets are accepted with
// ctx.acceptWebSocket and never touched with the
// non-hibernation accept(); the socket's attachment
// ({accountId}) is the hibernation-proof binding between
// a socket and its player, and presence is rebuilt from
// attachments + the persisted snapshot whenever the
// object wakes cold. The 10 Hz broadcast runs on the
// DO's own alarm, armed only while at least one socket
// is connected — no timers, no D1 anywhere in this file.
//
// STATE IN DO STORAGE (spec 6.6: DO SQLite): one record,
// 'zone-state', rewritten once per tick (and on join /
// resume-issue / last-leave): the last broadcast
// snapshot (resume anchors) + the resume-token table
// (hashes only) + lifetime counters. One write per tick
// is the whole persistence cost of presence.
//
// EVENT BUDGET (plan acceptance: <= 500 events/s/DO
// sustained): an event is one inbound message processed
// or one tick. Fan-out — one state frame delivered per
// socket per tick — is counted separately as sends and
// reported in stats, never folded into the budget
// number. stats() exposes both, plus the rolling
// one-second processed rate the load test asserts on.
//
// RESUME ACROSS DRAINS: join issues a resume token
// (dial TTL); the token's hash is persisted. A fresh
// socket presenting it rebinds to the same player at
// the anchor position — the last broadcast snapshot's
// position, at most one tick stale — and the token
// rotates. A drained DO (storage kept, sockets gone)
// serves exactly this path; a hibernated DO (sockets
// kept) never needs it.

import { ZONE_DIALS } from '../../client/js/systems/zone-net.js';

const STATE_KEY = 'zone-state';

function sealFor(text) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

function newToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
  });
}

export class ZoneRoom {
  constructor(state, env) {
    this.ctx = state;
    this.env = env;
    this.dials = ZONE_DIALS;
    this.tickMs = Math.round(1000 / this.dials.tickHz);
    this.zoneName = (state.id && state.id.name) || 'zone';
    // Live presence cache: accountId -> {x,y,vx,vy}. Cold
    // after a wake; rebuilt from attachments + anchors
    // before first use (see ensureWarm).
    this.live = new Map();
    this.warm = false;
    // Persisted record, loaded at wake:
    // { tick, at, anchors: {id: {x,y,vx,vy}},
    //   resumes: {id: {hash, expiresAt}},
    //   counters: {joins, resumes, refused, movesIn, ticks, sends} }
    this.record = null;
    this.eventStamps = []; // processed-event times (rolling rate)
    this.ctx.blockConcurrencyWhile(async () => {
      const stored = await this.ctx.storage.get(STATE_KEY);
      this.record = stored && typeof stored === 'object' ? stored : {
        tick: 0, at: 0, anchors: {}, resumes: {},
        counters: { joins: 0, resumes: 0, refused: 0, movesIn: 0, ticks: 0, sends: 0 },
        parties: [],
      };
      // WO-302: the party schedules this zone carries
      // ({ id, startsAt, endsAt }, soonest first). Records
      // persisted before parties existed carry none.
      if (!Array.isArray(this.record.parties)) this.record.parties = [];
    });
  }

  // -- presence reconstruction --------------------------------
  // The sockets the runtime still holds, with the player
  // each is bound to (its attachment). This is the ONLY
  // source of "who is here" — a socket with no bound
  // player is a handshake in progress, not a presence.
  boundSockets() {
    const out = [];
    for (const ws of this.ctx.getWebSockets()) {
      const att = ws.deserializeAttachment();
      if (att && att.accountId) out.push({ ws, accountId: att.accountId });
    }
    return out;
  }

  ensureWarm() {
    if (this.warm) return;
    this.warm = true;
    this.live = new Map();
    for (const { accountId } of this.boundSockets()) {
      const anchor = this.record.anchors[accountId];
      this.live.set(accountId, anchor
        ? { x: anchor.x, y: anchor.y, vx: anchor.vx || 0, vy: anchor.vy || 0 }
        : { x: 0, y: 0, vx: 0, vy: 0 });
    }
  }

  snapshotPlayers() {
    this.ensureWarm();
    return [...this.live.entries()].map(([id, p]) => ({
      id, x: p.x, y: p.y, vx: p.vx, vy: p.vy,
    }));
  }

  async persist() {
    this.ensureWarm();
    const anchors = {};
    for (const [id, p] of this.live) {
      anchors[id] = { x: p.x, y: p.y, vx: p.vx, vy: p.vy };
    }
    // Anchors for socketless resumable players survive
    // in the record; live players overwrite their own.
    this.record.anchors = { ...this.record.anchors, ...anchors };
    await this.ctx.storage.put(STATE_KEY, this.record);
  }

  countEvent() {
    const at = Date.now();
    this.eventStamps.push(at);
    const floor = at - 1000;
    while (this.eventStamps.length && this.eventStamps[0] <= floor) {
      this.eventStamps.shift();
    }
  }

  eventsPerSecond() {
    const floor = Date.now() - 1000;
    return this.eventStamps.filter(t => t > floor).length;
  }

  // WO-302: the party badge. The schedules sit in the
  // record (a short list — a zone can hold tonight's
  // party and tomorrow's at once), written by the
  // governor worker when a party is created for this
  // zone. Whether a party is LIVE is a pure function
  // of the clock against its window — computed per
  // frame, never polled (G2). mode 'party' = full
  // co-presence (spec 4.4): the game loop renders these
  // players as bodies. 'phantom' is the default haunting.
  activeParty(nowMs = Date.now()) {
    const parties = this.record ? this.record.parties : [];
    return parties.find(p => nowMs >= p.startsAt && nowMs < p.endsAt) || null;
  }

  // The next schedule worth naming: the soonest one not
  // yet over, else the most recent one still on record.
  scheduledParty(nowMs = Date.now()) {
    const parties = this.record ? this.record.parties : [];
    return parties.find(p => p.endsAt > nowMs) || parties[parties.length - 1] || null;
  }

  partyBadge(nowMs = Date.now()) {
    const active = this.activeParty(nowMs);
    return { party: active, mode: active ? 'party' : 'phantom' };
  }

  stats() {
    const badge = this.partyBadge();
    return {
      zone: this.zoneName,
      tick: this.record ? this.record.tick : 0,
      connected: this.boundSockets().length,
      present: this.warm ? this.live.size : this.boundSockets().length,
      eventsPerSecond: this.eventsPerSecond(),
      eventBudgetPerS: this.dials.eventBudgetPerS,
      counters: this.record ? { ...this.record.counters } : null,
      dials: { ...this.dials },
      party: badge.party,
      scheduledParty: this.scheduledParty(),
      mode: badge.mode,
    };
  }

  // -- connection ----------------------------------------------
  // fetch is the thin production adapter: upgrade ->
  // WebSocketPair + acceptWebSocket (hibernation) ->
  // handleSession. Anything else is the snapshot read.
  async fetch(request) {
    // WO-302: the governor worker's party-schedule call.
    // Internal only by construction: the public routes
    // match GET connect|state, so this path is reachable
    // solely through the worker's own stub fetch.
    if (request.method === 'POST'
      && new URL(request.url).pathname.endsWith('/__party')) {
      let body = null;
      try { body = await request.json(); } catch { body = null; }
      const party = body && body.t === 'party-schedule' ? body.party : null;
      if (!party || typeof party.id !== 'string'
        || !Number.isSafeInteger(party.startsAt) || !Number.isSafeInteger(party.endsAt)) {
        return json(400, { ok: false, code: 'invalid-party-schedule' });
      }
      // Upsert into the schedule list: the same party
      // re-notified replaces itself, nights already over
      // fall off, and the list stays soonest-first and
      // short (a zone's future is a handful of nights).
      const nowMs = Date.now();
      const kept = this.record.parties
        .filter(p => p.id !== party.id && p.endsAt > nowMs);
      kept.push({ id: party.id, startsAt: party.startsAt, endsAt: party.endsAt });
      kept.sort((a, b) => a.startsAt - b.startsAt);
      this.record.parties = kept.slice(0, 8);
      await this.ctx.storage.put(STATE_KEY, this.record);
      return json(200, {
        ok: true, zone: this.zoneName,
        party: this.record.parties.find(p => p.id === party.id) || null,
      });
    }
    const upgrade = request.headers.get('Upgrade');
    if (!upgrade || upgrade.toLowerCase() !== 'websocket') {
      this.ensureWarm();
      return json(200, {
        ok: true, zone: this.zoneName,
        tick: this.record.tick, at: this.record.at,
        players: this.snapshotPlayers(), stats: this.stats(),
      });
    }
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.ctx.acceptWebSocket(server);
    this.handleSession(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  // A fresh socket, not yet bound to a player. The first
  // message must be join or resume; anything else is
  // refused and the socket closed.
  handleSession(ws) {
    try { ws.serializeAttachment({ accountId: null }); } catch { /* rigs vary */ }
  }

  bindSocket(ws, accountId) {
    // One live socket per player: a second binding
    // replaces the first (the old socket is told why).
    for (const other of this.boundSockets()) {
      if (other.accountId === accountId && other.ws !== ws) {
        try {
          other.ws.send(JSON.stringify({ t: 'error', code: 'session-replaced' }));
          other.ws.close(4000, 'session replaced');
        } catch { /* already gone */ }
      }
    }
    ws.serializeAttachment({ accountId });
  }

  async issueResume(accountId) {
    const token = newToken();
    this.record.resumes[accountId] = {
      hash: sealFor(token),
      expiresAt: Date.now() + this.dials.resumeTtlS * 1000,
    };
    return token;
  }

  async armAlarm() {
    if (this.boundSockets().length === 0) return;
    const current = await this.ctx.storage.getAlarm();
    if (current === null || current === undefined) {
      await this.ctx.storage.setAlarm(Date.now() + this.tickMs);
    }
  }

  async joinPlayer(ws, accountId, { resumed = false } = {}) {
    this.ensureWarm();
    const anchor = this.record.anchors[accountId];
    const start = resumed && anchor
      ? { x: anchor.x, y: anchor.y, vx: anchor.vx || 0, vy: anchor.vy || 0 }
      : { x: 0, y: 0, vx: 0, vy: 0 };
    this.live.set(accountId, { ...start });
    this.bindSocket(ws, accountId);
    const token = await this.issueResume(accountId);
    if (resumed) this.record.counters.resumes += 1;
    else this.record.counters.joins += 1;
    await this.persist();
    await this.armAlarm();
    const badge = this.partyBadge();
    ws.send(JSON.stringify({
      t: resumed ? 'resumed' : 'welcome',
      playerId: accountId,
      zone: this.zoneName,
      tick: this.record.tick,
      at: this.record.at || Date.now(),
      resumeToken: token,
      you: { ...start },
      players: this.snapshotPlayers(),
      dials: { tickHz: this.dials.tickHz },
      party: badge.party,
      mode: badge.mode,
    }));
    this.fanout({ t: 'event', kind: resumed ? 'back' : 'joined', playerId: accountId }, ws);
  }

  fanout(msg, except = null) {
    const data = JSON.stringify(msg);
    for (const { ws } of this.boundSockets()) {
      if (ws === except) continue;
      try {
        ws.send(data);
        if (this.record) this.record.counters.sends += 1;
      } catch { /* a dead socket is the close handler's business */ }
    }
  }

  // -- runtime handlers -----------------------------------------

  async webSocketMessage(ws, raw) {
    this.countEvent();
    let msg;
    try { msg = JSON.parse(typeof raw === 'string' ? raw : new TextDecoder().decode(raw)); }
    catch {
      try { ws.send(JSON.stringify({ t: 'error', code: 'invalid-json' })); } catch { /* gone */ }
      return;
    }
    const att = ws.deserializeAttachment() || {};
    if (msg.t === 'join') {
      if (att.accountId) {
        ws.send(JSON.stringify({ t: 'error', code: 'already-joined' }));
        return;
      }
      if (typeof msg.accountId !== 'string' || !msg.accountId) {
        ws.send(JSON.stringify({ t: 'error', code: 'invalid-join' }));
        return;
      }
      await this.joinPlayer(ws, msg.accountId);
      return;
    }
    if (msg.t === 'resume') {
      if (att.accountId) {
        ws.send(JSON.stringify({ t: 'error', code: 'already-joined' }));
        return;
      }
      const entry = this.record.resumes[msg.accountId];
      const valid = entry
        && typeof msg.resumeToken === 'string'
        && entry.hash === sealFor(msg.resumeToken)
        && entry.expiresAt > Date.now();
      if (!valid) {
        this.record.counters.refused += 1;
        ws.send(JSON.stringify({ t: 'error', code: 'resume-refused' }));
        return;
      }
      await this.joinPlayer(ws, msg.accountId, { resumed: true });
      return;
    }
    if (!att.accountId) {
      ws.send(JSON.stringify({ t: 'error', code: 'not-joined' }));
      return;
    }
    if (msg.t === 'move') {
      this.ensureWarm();
      const nums = [msg.x, msg.y, msg.vx || 0, msg.vy || 0];
      if (!nums.every(n => typeof n === 'number' && Number.isFinite(n))) {
        ws.send(JSON.stringify({ t: 'error', code: 'invalid-move' }));
        return;
      }
      this.live.set(att.accountId, { x: msg.x, y: msg.y, vx: msg.vx || 0, vy: msg.vy || 0 });
      this.record.counters.movesIn += 1;
      return;
    }
    ws.send(JSON.stringify({ t: 'error', code: 'unknown-message' }));
  }

  async webSocketClose(ws) {
    const att = ws.deserializeAttachment() || {};
    if (att.accountId) {
      this.ensureWarm();
      // Only the player's CURRENT socket takes them out
      // of the present; a replaced socket closing late
      // must not erase its replacement.
      const current = this.boundSockets()
        .some(b => b.accountId === att.accountId && b.ws !== ws);
      if (!current) {
        this.live.delete(att.accountId);
        this.fanout({ t: 'event', kind: 'left', playerId: att.accountId }, ws);
      }
    }
    // The closing socket may still be listed by the
    // runtime during its own close handler; count the
    // OTHERS to decide whether the zone just emptied.
    const remaining = this.boundSockets().filter(b => b.ws !== ws).length;
    if (remaining === 0) {
      await this.ctx.storage.deleteAlarm();
      await this.persist();
    }
  }

  async webSocketError(ws) {
    await this.webSocketClose(ws);
  }

  // The 10 Hz heartbeat of the zone: one tick, one
  // snapshot, fanned out. Re-arms itself only while the
  // zone is occupied; an empty zone hibernates.
  async alarm() {
    if (this.boundSockets().length === 0) return;
    this.countEvent();
    this.ensureWarm();
    this.record.tick += 1;
    this.record.at = Date.now();
    this.record.counters.ticks += 1;
    const players = this.snapshotPlayers();
    const badge = this.partyBadge(this.record.at);
    this.fanout({
      t: 'state', tick: this.record.tick, at: this.record.at, players,
      party: badge.party, mode: badge.mode,
    });
    await this.persist();
    await this.ctx.storage.setAlarm(Date.now() + this.tickMs);
  }
}

export default ZoneRoom;
