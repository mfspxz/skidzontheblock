// wave4_census_determinism_test.mjs — THE CENSUS IS A DEAL,
// NOT A HISTORY. Pins the verdict of receipts/
// CENSUS-DETERMINISM.md.
//
// The CAST-TESTS-V13 receipt recorded a caveat: wave4 §C
// stages its guard scene from the live census's nearest
// grandmother–down pair, but a cold-boot probe (written
// 2026-11-24 09:33 UTC) measured that pair at 439 px and
// called it unstageable, while the suite's own census
// staged fine — "the suite's checks read the suite's live
// census, which is the dealt cast as the game itself
// presents it in sequence." That read as history-
// dependence. It was not. The probe was written BEFORE
// the dead-frame sweep (commit 1aa75a7, 10:14 UTC)
// restated WITNESS_DIALS.noiseRadiusPx.loud 180 -> 720;
// the suite's green runs (10:38 / 10:58 UTC) are after
// it. The census never differed — the earshot yardstick
// did. The dealt census is a pure function of the minute
// (npc.js deals: "same minute in -> same court out"; no
// Math.random anywhere in npc.js / v1-entities.js /
// v1-corners.js / density.js), and the loop census at
// 20:30 is byte-identical across histories.
//
// This suite proves it the hard way: it boots the shipped
// loop under THREE histories in child processes —
//   cold:   boot 23:50, jump the wall clock to next-day
//           20:30 (the wave4 suite's own travel, no play)
//   warm:   boot 23:50, replay wave4 §B (the court's
//           audience, the goof spoken on the blanket),
//           then the same jump
//   direct: boot straight at 20:30, no jump at all
// — reads Entities.populationBodies() from the benches
// centroid in each, and asserts the three censuses are
// IDENTICAL (full hash and dealt-layer hash), that the
// grandmother/down rows are exactly npc.js's pure deals
// at minute 1230, and that the §C staging property holds
// against the LIVE earshot (derived from WITNESS_DIALS,
// never a re-typed number): the nearest grandmother–down
// pair fits inside one earshot seat.
//
// If a future change makes the census depend on run
// history — a roll, a carried-over body, a stateful
// spawner — this suite fails loudly instead of the next
// lane writing another honest-but-wrong caveat.
//
// Run: node tools/wave4_census_determinism_test.mjs
// (Child mode, internal: --history=cold|warm|direct
// prints one CENSUS-JSON line and exits.)

import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { dirname as __dirname_of } from 'node:path';
import { sep as __sep, join as __join } from 'node:path';
import { fileURLToPath as __f2u, pathToFileURL as __pathToFileURL } from 'node:url';
const __dirname = __dirname_of(__f2u(import.meta.url));
// Repo-relative client root. This gate named the factory machine's
// checkout by hand, so it could not run anywhere else (2026-12-06).
const CLIENT_ROOT = (() => {
  const p = __join(__dirname, '..', 'client').split(__sep).join('/');
  return p + '/';
})();
const __HERE_URL = __pathToFileURL(__dirname + '/').href;


const historyArg = process.argv.find((a) => a.startsWith('--history='));

if (historyArg) {
  // ------------------------------------------------ child
  const mode = historyArg.split('=')[1];
  const B = __pathToFileURL(CLIENT_ROOT + 'js/').href;
  const { vancouverNow } = await import(`${B}weather.js`);
  const listeners = new Map();
  function addListener(type, fn) { if (!listeners.has(type)) listeners.set(type, []); listeners.get(type).push(fn); }
  const gradStub = { addColorStop() {} };
  const ctxStub = new Proxy({}, { get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    return typeof k === 'string' ? (() => {}) : undefined;
  }, set: () => true });
  const canvasStub = { width: 960, height: 540, getContext: () => ctxStub, addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }), setPointerCapture() {} };
  const elStub = () => ({ classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, style: {}, dataset: {}, children: [], textContent: '', innerHTML: '', addEventListener() {}, removeEventListener() {}, appendChild() {}, remove() {}, focus() {}, querySelector: () => elStub(), querySelectorAll: () => [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }), setAttribute() {}, getAttribute: () => null, setPointerCapture() {} });
  globalThis.document = { getElementById: (id) => (id === 'game' ? canvasStub : elStub()), querySelector: () => elStub(), querySelectorAll: () => [], createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()), addEventListener: addListener, removeEventListener() {}, body: elStub(), documentElement: elStub(), hidden: false };
  globalThis.window = globalThis;
  globalThis.addEventListener = addListener;
  globalThis.removeEventListener = () => {};
  const rafQueue = [];
  globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
  globalThis.cancelAnimationFrame = () => {};
  const storeMap = new Map();
  globalThis.localStorage = { getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null), setItem: (k, v) => storeMap.set(k, String(v)), removeItem: (k) => storeMap.delete(k) };
  globalThis.location = { href: 'http://localhost/', reload() {} };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'wave4-census-determinism', maxTouchPoints: 0 }, configurable: true });
  globalThis.fetch = async (url) => {
    const path = String(url).split('?')[0];
    let file = null;
    if (path.startsWith('file://')) file = decodeURIComponent(path.replace(/^file:\/\/(\/[A-Za-z]:)?/, '')); // file:///C:/x -> C:/x, file:///home/x -> /home/x
    else if (!path.startsWith('http')) file = `${CLIENT_ROOT}${path.replace(/^\//, '')}`;
    if (file) { try { const text = await readFile(file, 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text }; } catch { /* 404 */ } }
    return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
  };
  globalThis.AudioContext = undefined;
  globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
  globalThis.Audio = class { constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; } play() { return Promise.resolve(); } pause() {} load() {} addEventListener() {} removeEventListener() {} };

  const { Player } = await import(`${B}player.js`);
  const { Entities } = await import(`${B}v1-entities.js`);
  const corners = await import(`${B}v1-corners.js`);
  function msForVancouver(hour, minute, afterMs = 0) {
    const start = Math.max(Date.UTC(2026, 10, 23, 0, 0, 0), Math.floor(afterMs / 300000) * 300000);
    for (let t = start; t < start + 4 * 86400000; t += 300000) {
      const n = vancouverNow(t);
      if (n.hour === hour && n.minute === minute && t > afterMs) return t;
    }
    throw new Error('no slot');
  }
  let nowMs = mode === 'direct' ? msForVancouver(20, 30) : msForVancouver(23, 50);
  const realDateNow = Date.now;
  Date.now = () => nowMs;
  await import(`${B}main.js`);
  let clock = 0;
  async function pump(frames) { for (let i = 0; i < frames; i += 1) { const q = rafQueue.splice(0); if (!q.length) break; clock += 16.7; for (const cb of q) cb(clock); await new Promise((r) => setImmediate(r)); } }
  async function settleClock(hour, minute) {
    const want = `${hour}:${String(minute).padStart(2, '0')}`;
    for (let i = 0; i < 40; i += 1) { await pump(30); if (Entities.getDebug().clock.text === want) return true; }
    return false;
  }
  await pump(30);
  if (mode === 'warm') {
    // wave4 §B's history: stand at the Connection's table,
    // take the court's audience, move to rock's post,
    // speak the word. Then the same jump as cold.
    const east = corners.zoneById('merch_block_main_east');
    Player.x = east.centroid.x; Player.y = east.centroid.y;
    await pump(8);
    const conn = Entities.populationBodies().find((b) => b.type === 'connection');
    if (conn) {
      Player.stats.health = 100;
      Entities.encounterInteract(conn);
      const rockPost = Entities.populationBodies().find((b) => b.tribe === 'rock');
      if (rockPost) { Player.x = rockPost.x; Player.y = rockPost.y; }
      Entities.dialogueChoose('goof');
      await pump(4);
    }
  }
  if (mode !== 'direct') nowMs = msForVancouver(20, 30, nowMs);
  await settleClock(20, 30);
  const benches = corners.zoneById('benches_south');
  Player.x = benches.centroid.x; Player.y = benches.centroid.y;
  await pump(8);
  const census = Entities.populationBodies();
  const rows = census.map((b) => [String(b.id), String(b.populationSource), Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10]);
  const dealt = rows.filter((r) => r[1] !== 'spawner').sort();
  const full = [...rows].sort();
  const sha = (s) => createHash('sha256').update(s).digest('hex');
  const grans = census.filter((b) => b.type === 'grandmother')
    .map((g) => [g.id, Math.round(g.x), Math.round(g.y)]).sort();
  const downs = census.filter((b) => b.tribe === 'down')
    .map((g) => [g.id, Math.round(g.x), Math.round(g.y)]).sort();
  let minPair = Infinity;
  for (const g of census.filter((b) => b.type === 'grandmother')) {
    for (const d of census.filter((b) => b.tribe === 'down')) {
      minPair = Math.min(minPair, Math.hypot(g.x - d.x, g.y - d.y));
    }
  }
  console.log(`CENSUS-JSON ${JSON.stringify({
    mode,
    clock: Entities.getDebug().clock.text,
    total: census.length,
    dealtHash: sha(JSON.stringify(dealt)),
    fullHash: sha(JSON.stringify(full)),
    grans, downs,
    minPair: minPair === Infinity ? null : Math.round(minPair * 10) / 10,
  })}`);
  Date.now = realDateNow;
  process.exit(0);
}

// ------------------------------------------------ parent
let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const { dealGrandmothers, dealTribes } = await import('../client/js/npc.js');
const { WITNESS_DIALS } = await import('../client/js/systems/witness.js');
// The word's earshot, derived exactly as wave4_cast_test
// derives it: main.js's GOOF_EARSHOT_PX is Lane G's loud
// noise radius — this dial is that radius.
const EARSHOT = WITNESS_DIALS.noiseRadiusPx.loud;

function runHistory(mode) {
  const out = execFileSync(process.execPath,
    [__f2u(import.meta.url), `--history=${mode}`],
    { encoding: 'utf8', timeout: 1800000, maxBuffer: 16 * 1024 * 1024 });
  const line = out.split('\n').find((l) => l.startsWith('CENSUS-JSON '));
  if (!line) throw new Error(`history ${mode}: no CENSUS-JSON line`);
  return JSON.parse(line.slice('CENSUS-JSON '.length));
}

const runs = {};
for (const mode of ['cold', 'warm', 'direct']) {
  runs[mode] = runHistory(mode);
  console.log(`history ${mode}: clock=${runs[mode].clock} total=${runs[mode].total} dealt=${runs[mode].dealtHash.slice(0, 12)} full=${runs[mode].fullHash.slice(0, 12)} pair=${runs[mode].minPair}`);
}

check('every history settles at 20:30 with the same census size',
  ['cold', 'warm', 'direct'].every((m) => runs[m].clock === '20:30')
    && runs.cold.total === runs.warm.total && runs.warm.total === runs.direct.total,
  JSON.stringify(Object.values(runs).map((r) => [r.mode, r.clock, r.total])));
check('the dealt-layer census is byte-identical across cold, warm (§B played), and direct histories',
  runs.cold.dealtHash === runs.warm.dealtHash && runs.warm.dealtHash === runs.direct.dealtHash,
  `cold=${runs.cold.dealtHash} warm=${runs.warm.dealtHash} direct=${runs.direct.dealtHash}`);
check('the FULL census (spawner layer included) is byte-identical across the three histories',
  runs.cold.fullHash === runs.warm.fullHash && runs.warm.fullHash === runs.direct.fullHash,
  `cold=${runs.cold.fullHash} warm=${runs.warm.fullHash} direct=${runs.direct.fullHash}`);

const pureGrans = dealGrandmothers({ minuteOfDay: 1230 })
  .map((g) => [g.id, g.x, g.y]).sort();
const pureDowns = dealTribes({ minuteOfDay: 1230 }).filter((b) => b.tribe === 'down')
  .map((g) => [g.id, g.x, g.y]).sort();
check('each history’s grandmother rows are exactly npc.js’s pure deal at minute 1230 (no carried-over or rolled bodies)',
  ['cold', 'warm', 'direct'].every((m) => JSON.stringify(runs[m].grans) === JSON.stringify(pureGrans)),
  `pure=${JSON.stringify(pureGrans)}`);
check('each history’s down rows are exactly npc.js’s pure deal at minute 1230',
  ['cold', 'warm', 'direct'].every((m) => JSON.stringify(runs[m].downs) === JSON.stringify(pureDowns)),
  `pure=${JSON.stringify(pureDowns)}`);

check('the §C staging property holds on the dealt geometry against the LIVE earshot: the nearest grandmother–down pair fits one seat (pair/2 <= earshot)',
  runs.cold.minPair !== null && runs.cold.minPair / 2 <= EARSHOT,
  `pair=${runs.cold.minPair} earshot=${EARSHOT}`);

console.log(`\nwave4_census_determinism_test: ${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
