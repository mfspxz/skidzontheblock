// RC-1 — THE DEATH SCREEN SPEAKS THE CAUSE, ON THE SURFACE.
//
// ui.js's epitaph table and stain.js's normalizer have each been
// green in their own unit tests since Lane C landed them, and a
// player could still die eleven ways on the block without ever
// reading one: the dead panel sourced its cause from
// state.lastStain, which main.js handleDeath only fills in on the
// respawn door's frame. A table lookup cannot see that. This
// suite drives UI.draw and asserts on the strings that reach the
// canvas, which is the only thing a player can see.
//
// Run: node tools/death_cause_surface_test.mjs
const gradStub = { addColorStop() {} };
const drawn = [];
const ctxBacking = {};
const ctxStub = new Proxy(ctxBacking, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
    if (k === 'measureText') return (text) => ({ width: String(text).length * 7 });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (k === 'fillText') return (text, x, y) => { drawn.push(String(text)); };
    if (typeof k === 'symbol') return undefined;
    if (k in t) return t[k];
    return () => {};
  },
  set: (t, k, v) => { t[k] = v; return true; },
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
  setAttribute() {}, getAttribute: () => null, setPointerCapture() {},
});
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(), querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener() {}, body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', {
  value: { userAgent: 'death-cause-surface-test', maxTouchPoints: 0 }, configurable: true,
});
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const { UI, deathCauseLine } = await import(new URL('../client/js/ui.js', import.meta.url));
const { Input } = await import(new URL('../client/js/input.js', import.meta.url));
const DEATH_CAUSE_PROBE = {
  starved: deathCauseLine('starved'),
  cold: deathCauseLine('cold'),
  bus: deathCauseLine('bus'),
  dead: deathCauseLine('dead'),
};
const { DEATH_CAUSES, normalizeCause } = await import(new URL('../client/js/stain.js', import.meta.url));

let passed = 0;
let failed = 0;
function check(name, cond, detail = '') {
  if (cond) { passed += 1; console.log(`  ok ${name}`); }
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`); }
}

function panelText(state) {
  drawn.length = 0;
  UI.showMenu('dead');
  UI.draw(ctxStub, state);
  return drawn;
}
const joined = (state) => panelText(state).join('\n');

const body = {
  player: { x: 1234.7, y: -55.2 },
  status: { rep: 12, tier: 'T1' },
  character: { name: 'RUNNER', locker: [] },
  survival: {},
};

// 1 · the frame a player actually dies on: the killing system has
// named the cause, no stain row exists yet.
check('a live cause reaches the panel',
  joined({ ...body, lastDeathCause: 'starved' }).includes(DEATH_CAUSE_PROBE.starved),
  JSON.stringify(joined({ ...body, lastDeathCause: 'starved' }).slice(0, 120)));

// 2 · survival's own ledger answers when no applier named it, and
// the raw harm name goes through the same normalizer as the stain
// writer does ('exposure' is not a cause in the closed set).
check('survival.lastHarmCause reaches the panel',
  joined({ ...body, survival: { lastHarmCause: 'exposure' } })
    .includes(DEATH_CAUSE_PROBE.cold));

// 3 · once the ledger row exists it wins: the stain is what the
// block recorded, and the screen must agree with the ghost.
check('a recorded stain cause outranks the live cause',
  joined({ ...body, lastDeathCause: 'starved', lastStain: { cause: 'bus', x: 400, y: 900 } })
    .includes(DEATH_CAUSE_PROBE.bus));

// 4 · every cause in the closed set speaks its own line on the
// panel — the table cannot silently collapse back to one string.
for (const cause of DEATH_CAUSES) {
  const text = joined({ ...body, lastDeathCause: cause });
  check(`closed-set cause "${cause}" is spoken`,
    text.includes(deathCauseLine(cause)) && text.length > 20,
    JSON.stringify(text.slice(0, 80)));
}

// 5 · silence is not an option: an unmapped string falls to the
// standing line, never to an empty panel.
const unknown = joined({ ...body, lastDeathCause: 'dragon' });
check('an unmapped cause still speaks',
  unknown.includes(DEATH_CAUSE_PROBE.dead), JSON.stringify(unknown.slice(0, 80)));
check('the fallback matches the normalizer',
  normalizeCause('dragon') === 'dead');

// 6 · where the body fell, before the ledger exists. The stain
// coordinates are the same numbers handleDeath writes, so the
// line is truthful either way — and a player who cannot see the
// number cannot go meet themselves.
const liveSpot = joined({ ...body, lastDeathCause: 'cold' });
check('the fall spot is named without a stain',
  liveSpot.includes('(1235, -55)'), JSON.stringify(liveSpot.slice(0, 160)));
const stainSpot = joined({ ...body, lastStain: { cause: 'crabs', x: 400, y: 900 } });
check('the stain coordinates are named once the row exists',
  stainSpot.includes('(400, 900)'));

// 7 · the panel is the dead menu's only job: nothing leaks into
// the pause screen, and nothing about the cause survives the
// life that earned it.
drawn.length = 0;
UI.showMenu('pause');
UI.draw(ctxStub, { ...body, lastDeathCause: 'starved', paused: true });
check('the pause screen stays out of the epitaph business',
  !drawn.some((t) => DEATH_CAUSE_PROBE.starved === t));

// 8 · the return door is still on the screen (the respawn affordance
// and its canvas hit target are what make a death recoverable).
const dead = panelText({ ...body, lastDeathCause: 'traffic' });
check('the respawn line is drawn', dead.some((t) => /Press ACTION/.test(t)));
const targets = Input.getHitTargets();
check('the respawn line has a canvas hit target',
  targets.some((t) => t && t.action), JSON.stringify(targets));

console.log(`\ndeath_cause_surface_test: ${passed + failed} checks, ${failed ? `${failed} FAILURES` : 'ALL PASS'}`);
process.exit(failed ? 1 : 0);
