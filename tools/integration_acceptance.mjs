// INTEGRATION ACCEPTANCE PACK (Lane D, Wave 19, Unit 1).
// One runner that makes the integration pass's landing
// verifiable in a single run. It executes, in order:
//
//   (a) tools/entities_update_test.mjs   — expect 12/12
//   (b) tools/stale_traffic_test.mjs     — expect 10/10
//   (c) tools/full_life_test.mjs         — expect 46/46
//   (d) tools/full_life_live_test.mjs    — expect 119/119
//   (e) tools/boot_test.mjs              — expect BOOT OK
//   (f) the Session Zero F-probes, scripted against the
//       shipped loop itself (main.js imported headlessly,
//       driven through its own input handlers):
//       F-NIGHT  a day-rollover occurs and dawn settles
//       F-HUD    the drawn F2 status line equals the
//                governor's fold after a scripted earn
//       F-SKIM   a death's cash delta is exactly what
//                applyDeath + the governor record — no
//                unexplained skim (Session Zero F4)
//       F-HAUNT  a returning player is pointed at their
//                stain (Session Zero F5); if the pointer's
//                shape is not discoverable, NOT-WIRED is
//                reported with the evidence, honestly
//   (g) tools/perf_composed.mjs          — the composed
//       play-state frame against the PERF5 baseline
//       (1.241 ms dry); the delta is printed. PASS bar:
//       the composed best (dry) stays under the 16.70 ms
//       frame budget — the budget is the dial the PERF
//       line has always named; the baseline delta is
//       reported, not gated, because composed cost moves
//       with machine load and PERF5's own runs ranged
//       0.494–1.770 ms on the same code.
//
// The pack changes NO product code and NO existing suite.
// Its honesty against the tree as it stands is the
// deliverable: items that are red are reported red, with
// the evidence that makes them red.
import { execFile } from 'node:child_process';
import os from 'node:os';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const results = [];
function record(id, label, pass, numbers, evidence) {
  results.push({ id, label, pass, numbers, evidence });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${id.padEnd(6)} ${label} — ${numbers}`);
  if (evidence) console.log(`       ${evidence}`);
}

// ------------------------------------------------------------------
// Part 1 — the suites, as subprocesses (their own stubs, their
// own processes; the pack reads their own summary lines).
// ------------------------------------------------------------------
function runNode(file, timeoutMs) {
  return new Promise((resolve) => {
    execFile('node', [`tools/${file}`], {
      cwd: ROOT, timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024,
      env: process.env,
    }, (err, stdout, stderr) => {
      resolve({
        code: err ? (typeof err.code === 'number' ? err.code : 1) : 0,
        out: `${stdout || ''}\n${stderr || ''}`,
      });
    });
  });
}

async function suiteFraction(id, label, file, expectTotal, pattern, timeoutMs = 300000) {
  const { code, out } = await runNode(file, timeoutMs);
  const m = out.match(pattern);
  if (m) {
    const total = Number(m[2] ?? m[1]);
    const passed = m[2] !== undefined ? Number(m[1]) : Number(m[1]);
    const ok = code === 0 && passed === expectTotal && total === expectTotal;
    record(id, label, ok, `${passed}/${total} (expect ${expectTotal}/${expectTotal}), exit ${code}`,
      ok ? null : `suite output tail: ${out.trim().split('\n').slice(-3).join(' | ')}`);
  } else {
    record(id, label, false, `no summary line parsed, exit ${code}`,
      `suite output tail: ${out.trim().split('\n').slice(-3).join(' | ')}`);
  }
}

console.log('INTEGRATION ACCEPTANCE PACK');
console.log(`host load (1m): ${os.loadavg()[0].toFixed(2)}`);
console.log('--- suites ---');
await suiteFraction('(a)', 'entities_update_test', 'entities_update_test.mjs', 12,
  /ACCEPTANCE: (\d+)\/(\d+) pass/);
await suiteFraction('(b)', 'stale_traffic_test', 'stale_traffic_test.mjs', 10,
  /ACCEPTANCE: (\d+)\/(\d+) pass/);
await suiteFraction('(c)', 'full_life_test', 'full_life_test.mjs', 46,
  /FULL LIFE OK: (\d+) checks, ALL PASS/);
await suiteFraction('(d)', 'full_life_live_test', 'full_life_live_test.mjs', 119,
  /(\d+) checks, ALL PASS/);
{
  const { code, out } = await runNode('boot_test.mjs', 120000);
  const m = out.match(/BOOT OK: main\.js imported, game loop pumped (\d+) frames/);
  record('(e)', 'boot_test', code === 0 && !!m,
    m ? `BOOT OK, ${m[1]} frames, exit ${code}` : `no BOOT OK line, exit ${code}`,
    m ? null : `output tail: ${out.trim().split('\n').slice(-3).join(' | ')}`);
}

// ------------------------------------------------------------------
// Part 2 — the F-probes, in-process against the shipped loop.
// The stub surface is the bundle_test/boot_test surface, extended
// three ways: the canvas ctx RECORDS every fillText (the HUD is
// evidence, read off the glass); addEventListener REGISTERS its
// handlers so synthetic keys go through the loop's own input
// handlers (the Session Zero method); Date.now is controllable
// so the real Vancouver day cycle (systems/day.js — the game
// day IS the wall-clock day, 07:00→07:00) can be walked across
// its break in scripted time.
// ------------------------------------------------------------------
console.log('--- F-probes (shipped loop, headless) ---');
const drawnTexts = [];
const gradStub = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (k === 'fillText') return (text) => { drawnTexts.push(String(text)); };
    return typeof k === 'string' ? (() => {}) : undefined;
  },
  set: () => true,
});
const canvasStub = {
  width: 960, height: 540,
  getContext: () => ctxStub,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {},
  dataset: {},
  children: [],
  textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
const listeners = new Map();
function addListener(type, fn) {
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(fn);
}
function dispatch(type, ev) {
  for (const fn of [...(listeners.get(type) || [])]) fn(ev);
}
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener: addListener, removeEventListener() {},
  body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = addListener;
globalThis.removeEventListener = () => {};
const rafQueue = [];
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
};
globalThis.location = { href: 'http://localhost/', search: '', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'integration-acceptance', maxTouchPoints: 0 }, configurable: true });
// The game opens its own merch registry as a file URL in this harness.
// Serve those exact bytes without allowing outbound requests.
const merch = new URL('../client/data/merch-block.json', import.meta.url);
globalThis.fetch = async (url) => {
  if (String(url) === merch.href) {
    return new Response(readFileSync(merch), { headers: { 'Content-Type': 'application/json' } });
  }
  return new Response('{}', { status: 404 });
};
globalThis.AudioContext = undefined;
globalThis.Audio = class {
  constructor() { this.volume = 1; this.loop = false; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {}
  addEventListener() {}
  removeEventListener() {}
};
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const realNow = Date.now.bind(Date);
let fakeNow = null;
Date.now = () => (fakeNow === null ? realNow() : fakeNow);

const J = (p) => new URL(`../client/js/${p}`, import.meta.url);
const { vancouverNow } = await import(J('weather.js'));
const { dayKeyFor } = await import(J('systems/day.js'));

// Find a scripted morning: a timestamp whose Vancouver reading
// sits just before the 07:00 break, and one just after it. The
// game's own clock function is the search instrument — the
// probe walks the same break the loop walks.
let tPre = null;
let tPost = null;
{
  const start = Date.UTC(2026, 10, 23, 0, 0, 0);
  for (let ms = start; ms < start + 48 * 3600 * 1000 && tPre === null; ms += 30000) {
    const h = vancouverNow(ms).hourFloat;
    if (h >= 6.9 && h < 7.0) tPre = ms;
  }
  for (let ms = tPre; ms < tPre + 3600 * 1000 && tPost === null; ms += 30000) {
    if (vancouverNow(ms).hourFloat >= 7.0) tPost = ms;
  }
}
const preKey = dayKeyFor(vancouverNow(tPre));
const postKey = dayKeyFor(vancouverNow(tPost));

fakeNow = tPre;
await import(J('main.js'));
const game = globalThis.__eastVanGame;
const { Player } = await import(J('player.js'));
const { V1 } = await import(J('v1.js'));

let rafTime = 0;
async function pump(frames, advanceMs = 50) {
  for (let i = 0; i < frames; i++) {
    const q = rafQueue.splice(0);
    rafTime += advanceMs;
    for (const cb of q) cb(rafTime);
    if (i % 250 === 0) await new Promise((r) => setImmediate(r));
  }
}
async function press(code, key) {
  dispatch('keydown', { code, key, repeat: false, preventDefault() {} });
  await pump(3);
  dispatch('keyup', { code, key, repeat: false, preventDefault() {} });
  await pump(3);
}

// Boot continuation (WO-102 sync) is async; rollovers that fire
// before it settles queue and drain in order. Wait for it.
for (let i = 0; i < 600 && (!game.integration || game.integration.sync === 'booting'); i++) {
  await pump(10);
  await new Promise((r) => setImmediate(r));
}
await pump(30);

// --- F-NIGHT: the rollover fires and dawn settles --------------
{
  const key0 = game.dayCycle.dayKey();
  fakeNow = tPost;
  await pump(90);
  await new Promise((r) => setImmediate(r));
  await pump(30);
  const key1 = game.dayCycle.dayKey();
  const settlements = game.dawnLedger.settlements();
  const mine = settlements.filter((s) => (s.night ?? s.data?.night) === key0);
  const last = game.lastSettlement;
  const ok = key0 === preKey && key1 === postKey && key1 !== key0
    && mine.length >= 1 && !!last;
  record('(f1)', 'F-NIGHT rollover + dawn settlement', ok,
    `day ${key0} → ${key1}; settlements for ${key0}: ${mine.length}; ledger total ${settlements.length}`,
    ok ? `lastSettlement night=${last.night ?? last.data?.night}` :
      `dayKey before=${key0} (scripted ${preKey}), after=${key1} (scripted ${postKey}); lastSettlement=${JSON.stringify(last)}`);
}

// --- enter play; F-HUD: scripted earn, shown == folded ---------
await press('Space', ' ');
await press('Space', ' ');
await press('KeyJ', 'j'); // cycleJob: first rotation is the errand
{
  let waited = 0;
  while (game.governor.totals().cashHandled <= 0 && waited < 40000) {
    await pump(250);
    waited += 250;
  }
  await pump(30);
  const lineRe = /(T\d+) · REP (-?\d+) · HANDLED (\d+)¢ · PURSE (-?\d+)¢/;
  const lines = drawnTexts.filter((t) => lineRe.test(t));
  const lastLine = lines[lines.length - 1];
  const totals = game.governor.totals();
  const purse = game.character.cash;
  const m = lastLine ? lastLine.match(lineRe) : null;
  const ok = !!m && Number(m[2]) === totals.rep && Number(m[3]) === totals.cashHandled
    && Number(m[4]) === purse && totals.cashHandled > 0;
  record('(f2)', 'F-HUD shown totals == governor fold after earn', ok,
    m ? `shown "${lastLine}" vs fold rep=${totals.rep} handled=${totals.cashHandled}¢ purse=${purse}¢ (job receipts: ${game.jobs.receipts.length})`
      : `no F2 status line drawn; fold rep=${totals.rep} handled=${totals.cashHandled}¢ purse=${purse}¢; job receipts: ${game.jobs.receipts.length}`,
    ok ? null : `earn waited ${waited} frames; last drawn line: ${lastLine || '(none)'}`);
}

// --- F-SKIM + F-HAUNT: one scripted death ----------------------
// Accounting, defined before the kill so the verdict is arithmetic,
// not impression:
//   total Δ      = jam purse Δ (v1 state.cash, $→¢) + character
//                  purse Δ (character.cash, ¢)
//   explained    = applyDeath's purse-zeroing (stain.js sets
//                  character.cash = 0: the mortal purse dies with
//                  the character — counted explained when the
//                  post-death purse is exactly 0) + the governor's
//                  cash record across ALL chains (account + life +
//                  archived lives: startLife archives the life
//                  chain at death, so the per-life totals() fold
//                  resetting is archival, not a cash movement —
//                  the sum over every chain is the invariant)
//   unexplained  = total Δ − explained. PASS iff exactly 0.
{
  const cashSum = (receipts) => receipts.reduce((sum, r) =>
    sum + (r.type === 'cash-handled' ? r.data.amount : 0)
        - (r.type === 'spend' ? r.data.amount : 0), 0);
  const allChains = () => [
    ...game.governor.receipts('account'),
    ...game.governor.receipts('life'),
    ...game.governor.archivedLives().flatMap((life) =>
      (Array.isArray(life) ? life : (life.receipts || life.chain || []))),
  ];
  const v1Cash0 = V1.getDebugState().state.cash;
  const charCash0 = game.character.cash;
  const govSum0 = cashSum(allChains());
  const chainLen0 = allChains().length;
  const journalLen0 = (game.journal?.legit || []).length;
  const textMark = drawnTexts.length;
  Player.stats.health = 0;
  for (let i = 0; i < 12 && !game.lastStain; i++) await pump(10);
  if (!game.lastStain) {
    // Fallback: the puddle Session Zero died on — stand in it
    // at 1 health and let its own damage do the killing.
    const puddle = V1.getDebugState().puddles?.[0];
    if (puddle) {
      Player.stats.health = 1;
      for (let i = 0; i < 3000 && !game.lastStain; i++) {
        Player.x = puddle.x + (i % 2 === 0 ? -6 : 6);
        Player.y = puddle.y;
        await pump(10);
      }
    }
  }
  const stain = game.lastStain;
  const died = !!stain;
  if (died) await pump(10);
  const v1Cash1 = V1.getDebugState().state.cash;
  const charCash1 = game.character.cash;
  const govSum1 = cashSum(allChains());
  const newReceiptTypes = allChains().slice(chainLen0).map((r) => r.type);
  const totalDelta = Math.round((v1Cash1 - v1Cash0) * 100) + (charCash1 - charCash0);
  const explainedByDeath = charCash1 === 0 ? -charCash0 : 0;
  const explainedByGovernor = govSum1 - govSum0;
  const unexplained = totalDelta - explainedByDeath - explainedByGovernor;
  const journalHit = (game.journal?.legit || []).slice(journalLen0)
    .find((line) => /sidewalk service charge/i.test(line));
  record('(f3)', 'F-SKIM death cash delta fully receipted', died && unexplained === 0,
    died
      ? `jam purse $${v1Cash0} → $${v1Cash1}; character purse ${charCash0}¢ → ${charCash1}¢; unexplained ${unexplained}¢`
      : 'the scripted death did not occur — no stain written',
    died
      ? `explained: applyDeath purse-zeroing ${explainedByDeath}¢; governor cash record across all chains Δ ${explainedByGovernor}¢ (new receipts: [${newReceiptTypes.join(', ') || 'none'}])${journalHit ? `; the jam loop's own journal names the rest: "${journalHit}"` : ''}`
      : 'health set to 0 and the puddle fallback both failed to kill the player in the pumped frames');

  // F-HAUNT samples a longer post-death window: the pointer, if
  // it ever reaches the glass, appears in these frames.
  if (died) await pump(240);
  const postDeathTexts = drawnTexts.slice(textMark);
  const joined = postDeathTexts.join(' ');
  const pointer = /stain waits at/i.test(joined)
    ? postDeathTexts.find((t) => /stain/i.test(t)) : null;
  const listed = stain ? (game.stainList || []).some((s) => s.id === stain.id) : false;
  record('(f4)', 'F-HAUNT returning player pointed at their stain', died && !!pointer && listed,
    died
      ? `pointer drawn: ${pointer ? `"${pointer}"` : '(none)'} across ${postDeathTexts.length} post-death drawn texts; stain ${stain.id} in game.stainList: ${listed}`
      : 'no death, so no pointer could be shown',
    died && pointer ? null : 'NOT-WIRED evidence: the pointer text never appears in any drawn frame after the death, though the stain is written and listed — the pointer does not reach the glass');
}

// ------------------------------------------------------------------
// Part 3 — (g) the composed perf baseline.
// ------------------------------------------------------------------
console.log('--- perf ---');
{
  const { code, out } = await runNode('perf_composed.mjs', 900000);
  const m = out.match(/COMPOSED PLAY BEST: offline-model ([\d.]+) ms \| rain-pinned ([\d.]+) ms/);
  const load = out.match(/run 1: load ([\d.]+)/);
  if (m) {
    const dry = Number(m[1]);
    const rain = Number(m[2]);
    const baseline = 1.241;
    const delta = ((dry - baseline) / baseline) * 100;
    record('(g)', 'perf_composed vs PERF5 baseline', code === 0 && dry < 16.7,
      `dry ${dry.toFixed(3)} ms vs baseline ${baseline} ms (${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%); rain ${rain.toFixed(3)} ms; frame budget 16.70 ms`,
      `harness load at run 1: ${load ? load[1] : '?'}; PERF5's own runs ranged 0.494–1.770 ms on identical code — the delta is reported, the budget is the gate`);
  } else {
    record('(g)', 'perf_composed vs PERF5 baseline', false,
      `no COMPOSED PLAY BEST line, exit ${code}`,
      `output tail: ${out.trim().split('\n').slice(-3).join(' | ')}`);
  }
}

const passed = results.filter((r) => r.pass).length;
console.log(`\nINTEGRATION ACCEPTANCE: ${passed}/${results.length} items PASS`);
for (const r of results) console.log(`  ${r.pass ? 'PASS' : 'FAIL'}  ${r.id.padEnd(6)} ${r.label} — ${r.numbers}`);
if (passed !== results.length) process.exitCode = 1;
