// Headless acceptance test — CLOSURE LANE A, Unit 1 IN THE
// SHIPPED LOOP: the promotion wire fires inside main.js
// itself. The boot harness imports the real client; earnings
// are proposed through the loop's own door (game.propose —
// proposeViaSync); stepIntegration's per-step checkPromotion
// must promote T0 → T1 on its own, journal the unlocks, and
// leave the ladder standing at T2's live conditions. Before
// the conditions are met, frames pass and nothing promotes.
// Run: node tools/promotion_loop_test.mjs
const rafQueue = [];
const gradStub = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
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
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener() {}, body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'promotion-loop-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

await import(new URL('../client/js/main.js', import.meta.url));
const game = globalThis.__eastVanGame;
const t0 = Date.now();
let frames = 0;
function pump(n) {
  for (let i = 0; i < n; i += 1) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    for (const cb of q) cb(t0 + frames * 16.7);
    frames += 1;
  }
}

pump(30);
ok(game.governor.totals().tier === 'T0', 'the shipped loop boots at T0');
ok(!game.journal.legit.some((l) => l.startsWith('Promoted:')), 'no promotion fires before the fold earns it');
ok(game.quests && game.quests.offers().length >= 4,
  `the quest log stands in the loop with the boards as offers (${game.quests ? game.quests.offers().length : 0} offers)`);
import { readFileSync } from 'node:fs';
// The book is compared to the data file it loads, not to a number:
// this assertion used to pin `=== 2`, so adding the rickshaw chain to
// v1-missions.json turned a healthy loop into a red suite. What the
// gate actually guards is that the shipped data reaches the loop.
const missionFile = new URL('../client/data/missions/v1-missions.json', import.meta.url);
const missionIds = JSON.parse(readFileSync(missionFile, 'utf8')).missions.map((m) => m.id).sort();
const bookIds = (game.missions ? game.missions.defs() : []).map((d) => d.id).sort();
ok(game.missions && bookIds.length === missionIds.length && missionIds.every((id, i) => id === bookIds[i])
  && game.missionData.length === missionIds.length,
  `the mission book + the loaded v1-missions.json data ride the loop (book=${JSON.stringify(bookIds)} data=${JSON.stringify(missionIds)})`);

// Earn through the loop's own proposal door: T1's dials.
game.propose({ type: 'rep-grant', amount: 25, source: 'promotion-loop-suite' });
game.propose({ type: 'cash-handled', amount: 250, source: 'promotion-loop-suite' });
pump(30);
ok(game.governor.totals().tier === 'T1', 'THE WIRE FIRES IN THE LOOP: the fold promotes T0 → T1 without any caller asking');
const line = game.journal.legit.find((l) => l.startsWith('Promoted:'));
ok(!!line && line.includes('T0 → T1') && line.includes('trike-shifts'),
  `the journal carries the promotion and its unlocks: ${line || '(none)'}`);
ok(game.status && game.status.next && game.status.next.tier === 'T2'
  && game.status.next.needs.rep.need === 75 && game.status.next.needs.cashHandled.need === 1000,
  'the loop\'s standing status reads T2\'s conditions live (rep 75 / cashHandled 1000)');
pump(30);
ok(game.journal.legit.filter((l) => l.startsWith('Promoted:')).length === 1,
  'exactly one promotion: the wire does not re-fire on later frames');

console.log(`\nPROMOTION LOOP TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
