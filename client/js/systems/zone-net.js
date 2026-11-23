// WO-301 — ZONE NETCODE, client + protocol (spec 2.4 /
// 6.6, dev plan WO-301). One Durable Object per zone
// (backend/src/zone.js); this module is the shared
// protocol + dials (the backend imports ZONE_DIALS from
// here — one semantics, both sides of the wire, the
// WO-101 pattern) and the client the game loop drives.
//
// The shape, per the plan:
//   - WebSocket, Hibernation API only (server side).
//   - State at 10 Hz from the DO; the client renders
//     remote players by INTERPOLATION between snapshots
//     (render time trails the newest snapshot by the
//     interp dial), with velocity dead-reckoning past
//     the newest snapshot, capped by dial.
//   - Reconnect/resume across runtime drains: the DO
//     issues a resume token at join; a fresh socket that
//     presents it rebinds to the same player at the last
//     broadcast position (the DO persists one snapshot
//     per tick — resume is session + anchor, never a
//     fabricated mid-stride state).
//   - The event budget is a dial and the DO accounts
//     it: processed events = inbound messages + ticks.
//     Fan-out (one state frame per socket per tick) is
//     counted separately and reported, never hidden
//     inside the budget number.
//
// Offline (C3): there is no offline zone. A zone socket
// that cannot connect leaves the world single-player —
// the print run is complete without it — and status()
// says 'offline' plainly. Nothing here queues presence
// for later; presence is only ever now.

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';

export const ZONE_DIALS = Object.freeze({
  tickHz: 10,               // state broadcast rate (plan)
  moveSendHz: 4,            // client presence updates/s
  eventBudgetPerS: 500,     // plan acceptance: <= 500 events/s/DO
  designConcurrent: 100,    // plan design point: 50-100 per zone
  interpDelayMs: 200,       // render trails snapshots by this
  deadReckonCapMs: 250,     // extrapolation past newest snapshot
  resumeTtlS: 300,          // a resume token's life
  frameBufferMs: 1500,      // snapshot history kept for interp
});

const ZONE_STATE_KEY = 'skidz.zone-net.v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// --- the client ----------------------------------------------
// socketFactory(url) must return a WebSocket-shaped
// object (addEventListener, send, close). In the game it
// is the platform WebSocket; in tests it is the rig's
// fake. The client never constructs a global WebSocket
// itself, so the transport is always injectable.

export function createZoneNetClient({
  identity,
  socketFactory,
  storage = defaultStorage(),
  dials = ZONE_DIALS,
  now = Date.now,
}) {
  const accountId = identity.accountId;
  let state = (() => {
    const loaded = loadSlot(storage, ZONE_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? loaded.data : { resumes: {} };
  })();
  if (!state.resumes || typeof state.resumes !== 'object') state.resumes = {};
  function persist() { saveSlot(storage, ZONE_STATE_KEY, state); }

  let socket = null;
  let zoneId = null;
  let playerId = null;
  let connected = false;
  let resumed = false;
  let lastError = null;
  // WO-302: the zone's block-party badge, carried on the
  // DO's welcome/state frames. mode 'party' = full
  // co-presence — the game loop renders remote players
  // as solid bodies (collision, trade, a sleeper dug out
  // together); 'phantom' is the default haunting, where
  // sampleRemote feeds ghosts. This client only reports
  // the mode; rendering is the loop's call.
  let party = null;
  let mode = 'phantom';
  let frames = [];           // [{at, players: Map(id -> {x,y,vx,vy})}]
  let pendingMove = null;
  let lastMoveSentAt = -Infinity;
  const moveIntervalMs = 1000 / dials.moveSendHz;

  function pushFrame(msg) {
    const players = new Map();
    for (const p of msg.players || []) {
      players.set(p.id, { x: p.x, y: p.y, vx: p.vx || 0, vy: p.vy || 0 });
    }
    frames.push({ at: msg.at, tick: msg.tick, players });
    const floor = msg.at - dials.frameBufferMs;
    frames = frames.filter(f => f.at >= floor);
  }

  function handleMessage(data) {
    let msg;
    try { msg = JSON.parse(data); } catch { return; }
    if (!msg || typeof msg.t !== 'string') return;
    if ((msg.t === 'welcome' || msg.t === 'resumed' || msg.t === 'state')
      && 'party' in msg) {
      party = msg.party || null;
      mode = msg.mode === 'party' ? 'party' : 'phantom';
    }
    if (msg.t === 'welcome' || msg.t === 'resumed') {
      playerId = msg.playerId;
      resumed = msg.t === 'resumed';
      connected = true;
      if (msg.resumeToken) {
        state.resumes[zoneId] = {
          token: msg.resumeToken, accountId, savedAt: now(),
        };
        persist();
      }
      if (msg.you) pendingMove = { ...msg.you };
      pushFrame({ at: msg.at, tick: msg.tick, players: msg.players });
    } else if (msg.t === 'state') {
      pushFrame(msg);
    } else if (msg.t === 'error') {
      lastError = msg.code || 'zone-error';
      if (msg.code === 'resume-refused' && socket) {
        // The token is dead (expired, rotated, or the DO
        // drained past it): fall back to a plain join.
        delete state.resumes[zoneId];
        persist();
        socket.send(JSON.stringify({ t: 'join', accountId }));
      }
    }
  }

  function connect(nextZoneId, url) {
    disconnect();
    zoneId = nextZoneId;
    frames = [];
    resumed = false;
    lastError = null;
    party = null;
    mode = 'phantom';
    socket = socketFactory(url);
    socket.addEventListener('message', (ev) => handleMessage(ev.data));
    socket.addEventListener('close', () => { connected = false; });
    const saved = state.resumes[zoneId];
    const hello = saved && saved.accountId === accountId
      && now() - saved.savedAt < dials.resumeTtlS * 1000
      ? JSON.stringify({ t: 'resume', accountId, resumeToken: saved.token })
      : JSON.stringify({ t: 'join', accountId });
    // A real WebSocket throws on send() while CONNECTING;
    // the hello waits for 'open'. A transport with no
    // readyState (the test rig's fakes are born open)
    // takes the immediate path.
    let helloSent = false;
    const sendHello = () => {
      if (helloSent) return;
      helloSent = true;
      socket.send(hello);
    };
    if (socket.readyState === undefined || socket.readyState === 1) sendHello();
    else socket.addEventListener('open', sendHello);
    return { ok: true, zone: zoneId };
  }

  function disconnect() {
    if (socket) {
      try { socket.close(); } catch { /* already gone */ }
      socket = null;
    }
    connected = false;
    playerId = null;
  }

  // Presence out: the loop calls this whenever the local
  // player moves; the dial throttles the wire rate.
  // flush() is the loop's per-frame call; sendMove() with
  // force sends immediately (join placement, tests).
  function sendMove(move, { force = false } = {}) {
    pendingMove = { x: move.x, y: move.y, vx: move.vx || 0, vy: move.vy || 0 };
    return flush(force);
  }

  function flush(force = false) {
    if (!socket || !connected || !pendingMove) return { sent: false };
    const at = now();
    if (!force && at - lastMoveSentAt < moveIntervalMs) return { sent: false };
    socket.send(JSON.stringify({ t: 'move', ...pendingMove }));
    lastMoveSentAt = at;
    return { sent: true };
  }

  // Remote rendering: the interpolated position of one
  // remote player at render time (default: now - the
  // interp dial). Between snapshots, lerp; past the
  // newest, dead-reckon by velocity up to the cap; before
  // the oldest, the oldest is the answer. Unknown player
  // -> null (they are not in this zone's present).
  function sampleRemote(id, renderAt = null) {
    if (!frames.length) return null;
    const at = renderAt === null ? now() - dials.interpDelayMs : renderAt;
    let f1 = null;
    let f2 = null;
    for (const frame of frames) {
      if (frame.at <= at) f1 = frame;
      if (frame.at >= at && !f2) f2 = frame;
    }
    if (f1 && f2 && f1 !== f2) {
      const a = f1.players.get(id);
      const b = f2.players.get(id);
      if (!a || !b) return null;
      const span = f2.at - f1.at;
      const k = span > 0 ? (at - f1.at) / span : 0;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, how: 'interp' };
    }
    const newest = frames[frames.length - 1];
    const p = newest.players.get(id);
    if (!p) return null;
    if (at <= newest.at) return { x: p.x, y: p.y, how: 'snapshot' };
    const over = Math.min(at - newest.at, dials.deadReckonCapMs);
    return {
      x: p.x + p.vx * (over / 1000),
      y: p.y + p.vy * (over / 1000),
      how: 'dead-reckon',
    };
  }

  // The loop's draw list (Closure Lane D, Unit 3b): every
  // remote player the newest frame holds, sampled at
  // render time through the same interpolation as
  // sampleRemote. The local player is excluded — the DO
  // echoes everyone, and you are not your own ghost. A
  // player the newest frame no longer holds is gone.
  function remotePlayers(renderAt = null) {
    if (!frames.length) return [];
    const newest = frames[frames.length - 1];
    const out = [];
    for (const id of newest.players.keys()) {
      if (id === playerId) continue;
      const pos = sampleRemote(id, renderAt);
      if (pos) out.push({ id, ...pos });
    }
    return out;
  }

  function status() {
    return {
      accountId,
      zone: zoneId,
      playerId,
      connected,
      resumed,
      lastError,
      framesHeld: frames.length,
      party: party ? { ...party } : null,
      mode,
      dials: { ...dials },
    };
  }

  return { connect, disconnect, sendMove, flush, sampleRemote, remotePlayers, status };
}

export default createZoneNetClient;
