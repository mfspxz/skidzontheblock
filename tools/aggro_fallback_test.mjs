// aggro_fallback_test.mjs — NO-GOVERNOR AGGRO FALLBACK
// (receipts/AGGRO-FALLBACK.md; named remainder of
// receipts/DEAD-FRAME-SWEEP.md).
//
// v1-entities.js's no-governor patrol-pressure record is the
// identity blend (level 1, floor 0, scale 1) — but its
// aggroRadiusPx must be the level-1 LAW band's value from the
// dial sheet, the same number Factions.patrolPressure
// delivers on the governor path. It shipped as the literal
// 150 — lawBands level 1's value at the old 8 px/m frame —
// and stayed 4× under the governed path (600) after the
// DEAD-FRAME SWEEP restated the bands. This suite pins:
//
//   §A  the fallback record is the no-governor identity blend
//       (source / level / floor / scale unchanged);
//   §B  fallback.aggroRadiusPx === the level-1 lawBand's
//       aggroRadiusPx === the governor path's delivered value
//       at a level-1 LAW meter === 600 (the shipped restated
//       value — a regression to 150 fails here by name);
//   §C  the fallback READS the dial at derivation time: retune
//       the level-1 band to a sentinel and a fresh module
//       instance's fallback follows it (no frozen literal).
//
// Run: node tools/aggro_fallback_test.mjs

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
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'aggro-fallback-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {}
  load() {}
  addEventListener() {}
};

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const root = '../client/js/';
const { Dials } = await import(`${root}systems/dials.js`);
const { Factions } = await import(`${root}systems/factions.js`);
const { Entities } = await import(`${root}v1-entities.js`);

const level1Band = Dials.get().factions.lawBands.find((b) => b.level === 1);
const fallback = Entities.getDebug().patrol;

// ---- §A: the identity blend is unchanged -------------------
check('§A fallback source is no-governor', fallback.source === 'no-governor', `source=${fallback.source}`);
check('§A fallback level is 1', fallback.level === 1, `level=${fallback.level}`);
check('§A fallback suspicionFloor stays 0 (identity blend, not the band’s 10)', fallback.suspicionFloor === 0, `floor=${fallback.suspicionFloor}`);
check('§A fallback patrolSpeedScale stays 1 (identity blend, not the band’s 0.8)', fallback.patrolSpeedScale === 1, `scale=${fallback.patrolSpeedScale}`);
check('§A fallback law stays null', fallback.law === null, `law=${fallback.law}`);

// ---- §B: the radius is the band's, on both paths -----------
check('§B fallback aggroRadiusPx === level-1 lawBand aggroRadiusPx',
  fallback.aggroRadiusPx === level1Band.aggroRadiusPx,
  `fallback=${fallback.aggroRadiusPx} band=${level1Band.aggroRadiusPx}`);
const stubGovernor = { totals: () => ({ meters: { LAW: 0, DEALERS: 0, OUTREACH: 0, SECURITY: 0 }, tier: 'T3' }) };
const governed = Factions.patrolPressure(stubGovernor);
check('§B stub governor at LAW 0 lands on level 1', governed.level === 1, `level=${governed.level}`);
check('§B fallback aggroRadiusPx === governor-path delivered value',
  fallback.aggroRadiusPx === governed.aggroRadiusPx,
  `fallback=${fallback.aggroRadiusPx} governed=${governed.aggroRadiusPx}`);
check('§B shipped value is the restated 600, not the old-frame 150',
  fallback.aggroRadiusPx === 600, `fallback=${fallback.aggroRadiusPx}`);

// ---- §C: derived from the dial, not a frozen literal -------
const SENTINEL = 777;
const retuned = Dials.shipped().factions.lawBands.map((b) => (b.level === 1 ? { ...b, aggroRadiusPx: SENTINEL } : b));
Dials.set({ factions: { lawBands: retuned } });
try {
  const fresh = await import(`${root}v1-entities.js?aggro-fallback-probe=1`);
  const freshFallback = fresh.Entities.getDebug().patrol;
  check('§C retuned level-1 band -> fresh fallback follows the dial',
    freshFallback.aggroRadiusPx === SENTINEL,
    `fresh=${freshFallback.aggroRadiusPx} sentinel=${SENTINEL}`);
  check('§C governor path follows the same retune (one source, both paths)',
    Factions.patrolPressure(stubGovernor).aggroRadiusPx === SENTINEL,
    `governed=${Factions.patrolPressure(stubGovernor).aggroRadiusPx}`);
} finally {
  Dials.reset();
}
check('§C dials reset restores the shipped level-1 value',
  Dials.get().factions.lawBands.find((b) => b.level === 1).aggroRadiusPx === 600);

console.log(`\naggro_fallback_test: ${total} checks, ${failures} failures`);
if (failures) process.exitCode = 1;
