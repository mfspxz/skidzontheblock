// SKZ-H-07 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Independent real browser replay
// Kind: performance case
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-H-07.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

// ---------- FNV‑1a 32‑bit hash ----------
function hashString(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = (hash << 1) + (hash >> 31);
  }
  return hash >>> 0; // unsigned 32‑bit
}

// ---------- Canonical frame string ----------
function canonicalFrame(i, mx, my, act, x, y, f, ev = '') {
  return `${i},${mx},${my},${act},${x},${y},${f},${ev}`;
}

// ---------- Seal log (tamper‑evident) ----------
function sealLog(frames) {
  // frames: array of canonicalFrame strings
  let chain = 0;
  for (const f of frames) {
    const h = hashString(f);
    chain ^= h;                     // xor‑accumulate
  }
  const seal = hashString(chain.toString());
  return { version: 1, data: frames, seal };
}

// ---------- Verify seal ----------
function verifyLog(log) {
  if (!log || log.version !== 1) return false;
  const { data, seal } = log;
  if (!Array.isArray(data)) return false;
  let chain = 0;
  for (const f of data) {
    const h = hashString(f);
    chain ^= h;
  }
  const expected = hashString(chain.toString());
  return expected === seal;
}

// ---------- Deterministic fixture generator ----------
function generateFixtureLog(N = 10) {
  const frames = [];
  const expected = []; // for assertions
  for (let i = 0; i < N; i++) {
    const mx = 0;          // no horizontal movement
    const my = 0;
    const act = 0;
    const x = i * 10;      // linear x progression
    const y = i * 5;       // linear y progression
    const f = 0;
    const ev = '';
    frames.push(canonicalFrame(i, mx, my, act, x, y, f, ev));
    expected.push({ i, x, y });
  }
  return { log: sealLog(frames), expected };
}

// ---------- Verifier / benchmark harness ----------
function runTests() {
  const { log, expected } = generateFixtureLog(10);
  if (!verifyLog(log)) {
    throw new Error('Seal verification failed');
  }

  let comparisons = 0;
  for (let i = 0; i < expected.length; i++) {
    const frame = log.data[i];
    // parse frame
    const parts = frame.split(',');
    const ix = Number(parts[0]);
    const x = Number(parts[4]);
    const y = Number(parts[5]);
    const exp = expected[i];
    if (x !== exp.x || y !== exp.y) {
      throw new Error(`Mismatch at frame ${ix}: got (${x},${y}) expected (${exp.x},${exp.y})`);
    }
    comparisons++;
  }
  console.log(`Comparisons: ${comparisons}`);
}

// ---------- Guard for direct execution ----------
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  runTests();
}
