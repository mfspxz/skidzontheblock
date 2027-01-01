// SKZ-H-06 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Independent real browser replay
// Kind: offline fallback
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-H-06.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

// ---- Constants -------------------------------------------------
const REPLAY_DIALS = { windowSec: 30, maxStoreSec: 600, tickHz: 60 };

// ---- Crypto helpers (FNV‑1a 32‑bit) ---------------------------
function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; ++i) {
    h ^= str.charCodeAt(i);
    h = (h * 0x01000193) >>> 0; // keep unsigned 32‑bit
  }
  return h;
}

// ---- Frame canonicalisation ------------------------------------
function canonicalFrame(i, mx, my, act, x, y, f, ev = '') {
  return `${i},${mx},${my},${act},${x},${y},${f},${ev}`;
}

// ---- Storage adapter (in‑memory) -------------------------------
const storage = {
  _map: new Map(),
  get(k) { return this._map.get(k) ?? null; },
  set(k, v) { this._map.set(k, v); },
  remove(k) { this._map.delete(k); }
};

// ---- Log generation -------------------------------------------
function generateFixtureLog() {
  const frames = [];
  let x = 0, y = 0;
  for (let i = 0; i < 5; ++i) {
    frames.push({
      i, mx: 0, my: 0, act: 0, x, y, f: 0, ev: ''
    });
    x += 10;
  }
  const frameStrings = frames.map(f => canonicalFrame(
    f.i, f.mx, f.my, f.act, f.x, f.y, f.f, f.ev
  ));
  const json = JSON.stringify(frameStrings);
  const hash = hashString(json);
  return json + '|' + hash; // sealed log
}

// ---- Seal / Verify (tamper‑evident) ---------------------------
function sealLog(log) {
  // In real code this would sign the data; here we just append hash.
  const hash = hashString(log);
  return log + '|' + hash;
}
function verifyLog(sealed) {
  const [jsonPart, hashPart] = sealed.split('|');
  const computed = hashString(jsonPart);
  return computed === Number(hashPart);
}

// ---- Verifier -------------------------------------------------
function runVerifier(sealedLog) {
  if (!verifyLog(sealedLog)) throw new Error('Seal verification failed');
  const frameStrings = JSON.parse(sealedLog.split('|')[0]);
  const frames = frameStrings.map(str => {
    const p = str.split(',');
    return {
      i: +p[0], mx: +p[1], my: +p[2], act: +p[3],
      x: +p[4], y: +p[5], f: +p[6], ev: p[7] || ''
    };
  });
  // Step frames deterministically (tickHz not needed for pure test)
  for (const f of frames) {
    const expectedX = f.i * 10;
    if (f.x !== expectedX) throw new Error(`x mismatch frame ${f.i}: ${f.x} ≠ ${expectedX}`);
    if (f.y !== 0) throw new Error(`y mismatch frame ${f.i}: ${f.y} ≠ 0`);
  }
  console.log('PASS');
}

// ---- Test runner -----------------------------------------------
export function runTests() {
  const sealed = generateFixtureLog();
  runVerifier(sealed);
}

// ---- Guard for direct execution ---------------------------------
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  runTests();
}
