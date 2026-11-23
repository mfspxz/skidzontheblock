// Replay — hash-sealed input logs: record, seal, verify, play back.
// WO-010 local/offline half (spec §4.1): a life is stored as a compact
// input log + world seed, never video. Each frame carries the input
// sample and the resulting position, so playback needs no simulation
// and any tampering breaks the seal.
//
// SEAL: FNV-1a 32-bit, hash-chained frame by frame (ledger pattern).
// This is the local stand-in behind sealBytes(); the production seal
// is the ref-hash-seal organelle (WO-002 WASM path) — swap sealBytes
// and every log produced here still verifies through verifyLog's
// interface. Dials live in REPLAY_DIALS (G3: config, not constants).

export const REPLAY_DIALS = {
  windowSec: 30,     // bloodstain playback window (spec §4.1)
  maxStoreSec: 600,  // recorder ring capacity per life
  tickHz: 60,        // fixed-step rate, matches main.js FIXED_DT
};

const LOG_VERSION = 1;

// --- seal -------------------------------------------------------------

export function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function canonicalFrame(f) {
  return [f.i, f.mx, f.my, f.act, f.x, f.y, f.f, f.ev || ''].join(',');
}

export function sealLog(log) {
  let chain = hashString(
    `v${log.v}|${log.kind}|${log.seed}|${log.tickHz}|${log.charId || ''}`,
  );
  for (const f of log.frames) {
    chain = hashString(chain + '|' + canonicalFrame(f));
  }
  return chain;
}

export function verifyLog(log) {
  if (!log || log.v !== LOG_VERSION || !Array.isArray(log.frames)) return false;
  return sealLog(log) === log.seal;
}

// --- storage ----------------------------------------------------------
// Adapter shape: { get(key) -> string|null, set(key, string) }.

export function createMemoryStorage() {
  const m = new Map();
  return {
    get: (k) => (m.has(k) ? m.get(k) : null),
    set: (k, v) => { m.set(k, String(v)); },
    remove: (k) => { m.delete(k); },
  };
}

export function defaultStorage() {
  try {
    const ls = globalThis.localStorage;
    if (ls && typeof ls.getItem === 'function') {
      return {
        get: (k) => ls.getItem(k),
        set: (k, v) => ls.setItem(k, v),
        remove: (k) => ls.removeItem(k),
      };
    }
  } catch { /* storage unavailable (privacy mode, headless) */ }
  return createMemoryStorage();
}

function readJSON(storage, key, fallback) {
  try {
    const raw = storage.get(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function writeJSON(storage, key, value) {
  storage.set(key, JSON.stringify(value));
}

// --- recorder ---------------------------------------------------------
// One recorder per life. record() is called once per fixed tick with
// the input sample and the resulting world state.

export function createRecorder({ seed = 0, charId = '', kind = 'life' } = {}) {
  const tickHz = REPLAY_DIALS.tickHz;
  const cap = Math.floor(REPLAY_DIALS.maxStoreSec * tickHz);
  let frames = [];
  let tick = 0;

  function buildLog(list, meta = {}) {
    const log = {
      v: LOG_VERSION,
      kind: meta.kind || kind,
      seed,
      tickHz,
      charId,
      startedAt: meta.startedAt ?? null,
      frames: list,
    };
    log.seal = sealLog(log);
    return log;
  }

  return {
    record(sample) {
      frames.push({
        i: tick,
        mx: sample.mx || 0,
        my: sample.my || 0,
        act: sample.act || 0,
        x: Math.round(sample.x || 0),
        y: Math.round(sample.y || 0),
        f: sample.f || 'down',
        ev: sample.ev || '',
      });
      tick += 1;
      if (frames.length > cap) frames = frames.slice(frames.length - cap);
    },
    get length() { return frames.length; },
    get durationSec() { return frames.length / tickHz; },
    // Full sealed log of everything still in the ring.
    log(meta) { return buildLog(frames.slice(), meta); },
    // Sealed log of only the last `sec` seconds (bloodstain window).
    lastSeconds(sec = REPLAY_DIALS.windowSec, meta) {
      const n = Math.min(frames.length, Math.floor(sec * tickHz));
      return buildLog(frames.slice(frames.length - n), meta);
    },
    reset() { frames = []; tick = 0; },
  };
}

// Trim a sealed log to its last `sec` seconds and re-seal. The result
// keeps provenance via meta.trimmedFrom (the source log's seal).
export function trimLog(log, sec = REPLAY_DIALS.windowSec) {
  const n = Math.min(log.frames.length, Math.floor(sec * log.tickHz));
  const out = {
    ...log,
    frames: log.frames.slice(log.frames.length - n),
    trimmedFrom: log.seal,
  };
  out.seal = sealLog(out);
  return out;
}

// --- playback ---------------------------------------------------------
// Deterministic stepper over a sealed log. stateAt(t) is pure.

export function createPlayer(log) {
  const valid = verifyLog(log);
  const frames = valid ? log.frames : [];
  const tickHz = log ? log.tickHz : REPLAY_DIALS.tickHz;
  let clock = 0;

  function stateAt(tSec) {
    if (!frames.length) return null;
    const idx = Math.max(0, Math.min(frames.length - 1, Math.floor(tSec * tickHz)));
    const f = frames[idx];
    return { x: f.x, y: f.y, facing: f.f, mx: f.mx, my: f.my, ev: f.ev, frame: idx };
  }

  return {
    valid,
    log,
    durationSec: frames.length / tickHz,
    frameCount: frames.length,
    stateAt,
    step(dt) {
      clock = Math.min(clock + dt, frames.length / tickHz);
      return stateAt(clock);
    },
    get timeSec() { return clock; },
    get ended() { return clock >= frames.length / tickHz; },
    restart() { clock = 0; },
  };
}

// --- replay store -----------------------------------------------------
// ref -> sealed log, persisted through the storage adapter.

export function createReplayStore(storage = defaultStorage(), key = 'skidz.replays.v1') {
  function all() { return readJSON(storage, key, {}); }
  return {
    save(log) {
      if (!verifyLog(log)) throw new Error('refusing to store an unsealed replay log');
      const ref = 'r_' + log.seal;
      const map = all();
      map[ref] = log;
      writeJSON(storage, key, map);
      return ref;
    },
    load(ref) {
      const log = all()[ref] || null;
      return log && verifyLog(log) ? log : null;
    },
    has(ref) { return !!all()[ref]; },
    list() { return Object.keys(all()); },
    remove(ref) {
      const map = all();
      delete map[ref];
      writeJSON(storage, key, map);
    },
  };
}
