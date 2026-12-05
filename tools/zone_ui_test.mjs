// Headless acceptance test — U-030 ZONE UI (Lane C, Wave 8).
// Brief's U-030: where the player stands gets a nameplate
// (zone label from corners.json presentation data) and the
// U-027 presence readout, driven by the feed's exported state,
// laid out through the UI's a11y flow discipline. Here: stand
// in a zone headlessly (real feed + real UI draw) and the
// plate reports that zone + its presence; governor actions
// move the readout (the UI derives nothing itself); open
// street gets no plate; with no feed wired the plate falls
// back to the standing derivation, flagged as such; at 1.6x
// text scale every recorded box stays inside the canvas; and
// the Native Block module reads the same feed for its own
// ground (zoneStatus + world-space presence pips).
// Run: node tools/zone_ui_test.mjs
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
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'zone-ui-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.error('FAIL:', label); }
  else console.log('  ok', label);
}

// Recording ctx (a11y-suite pattern, extended for world draws).
function makeCtx() {
  const rec = { fonts: [], texts: [], ops: [] };
  const ctx = {
    canvas: { width: 960, height: 540 },
    fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: '', textBaseline: '',
    imageSmoothingEnabled: true,
    save() {}, restore() {}, clip() {}, translate() {}, scale() {},
    fillRect(...a) { rec.ops.push(['fillRect', ...a]); },
    strokeRect(...a) { rec.ops.push(['strokeRect', ...a]); },
    fillText(t) { rec.texts.push(String(t)); },
    measureText: (t) => ({ width: String(t).length * 8 }),
    beginPath() { rec.ops.push(['beginPath']); },
    arc(...a) { rec.ops.push(['arc', ...a]); },
    moveTo(...a) { rec.ops.push(['moveTo', ...a]); },
    lineTo(...a) { rec.ops.push(['lineTo', ...a]); },
    rect(...a) { rec.ops.push(['rect', ...a]); },
    closePath() { rec.ops.push(['closePath']); },
    fill() { rec.ops.push(['fill']); },
    stroke() { rec.ops.push(['stroke']); },
  };
  Object.defineProperty(ctx, 'font', {
    get() { return this._font || ''; },
    set(v) { this._font = v; rec.fonts.push(v); },
  });
  return { ctx, rec };
}

const { UI, setTextScale } = await import(new URL('../client/js/ui.js', import.meta.url));
const { createZoneStatusFeed } = await import(new URL('../client/js/v1-corners.js', import.meta.url));
const { createGovernor } = await import(new URL('../client/js/systems/governor.js', import.meta.url));
const { Factions } = await import(new URL('../client/js/systems/factions.js', import.meta.url));
const { Dials } = await import(new URL('../client/js/systems/dials.js', import.meta.url));

Dials.reset();

// Wave 10 ZONE-FRAME: playable-frame points (were compiled-
// frame points standing inside buildings/roadways).
const MERCH = [164026, 137528];
const NATIVE = [163295, 136696];
const BENCHES = [161628, 137400];
const OPEN = [162586, 137111]; // the crossing: no corner's ground

function stateAt([x, y], extra = {}) {
  return {
    player: { x, y, stats: { health: 80, sanity: 70, sleep: 60, battery: 90 } },
    cash: 12, product: 3, day: 1, hour: 12, globalRep: 5,
    rep: { rock: 1, down: 2, side: 3 },
    ...extra,
  };
}
function boxesWithin(boxes, w, h) {
  return boxes.length > 0 && boxes.every((b) => b.x >= 0 && b.y >= 0
    && b.x + b.w <= w && b.y + b.h <= h && b.w > 0 && b.h > 0);
}

// ---------- the plate reads the wired feed ----------
console.log('U-030 zone UI: the plate reports the zone under your feet');
const governor = createGovernor();
const feed = createZoneStatusFeed({ governor });
feed.update(...MERCH);
UI.init({ zoneFeed: feed });
{
  const { ctx, rec } = makeCtx();
  UI.draw(ctx, stateAt(MERCH));
  const boxes = UI.getLayoutBoxes();
  ok(boxes.some((b) => b.id === 'zone-plate'), 'standing in merch_block_south → a zone plate is laid out');
  ok(boxes.some((b) => b.id === 'zone-name'), 'the plate records a name box');
  for (const faction of ['DEALERS', 'OUTREACH', 'SECURITY', 'LAW']) {
    ok(boxes.some((b) => b.id === `zone-presence-${faction}`), `the plate records a presence box for ${faction}`);
  }
  ok(rec.texts.includes('Merch Blanket — Hastings, south side'),
    'the nameplate is the corners.json presentation label, verbatim');
  ok(rec.texts.includes('◆ DEALERS present'), 'baseline readout: DEALERS present on the merch blanket (glyph + label + level)');
  ok(rec.texts.includes('★ LAW light'), 'baseline readout: LAW light on the merch blanket');
  ok(rec.texts.includes('✚ OUTREACH absent') && rec.texts.includes('■ SECURITY absent'),
    'absent factions are reported, not hidden');
  const status = UI.getZoneStatus(stateAt(MERCH));
  ok(status && status.zoneId === 'merch_block_south' && !status.standing,
    'the plate\'s record is the feed\'s live record for the zone');
}

// ---------- governor state moves the readout (UI derives nothing) ----------
console.log('U-030 zone UI: reputation walks in ahead of you');
{
  for (let i = 0; i < 3; i += 1) Factions.perform(governor, 'dealing');
  feed.update(...MERCH);
  const { ctx, rec } = makeCtx();
  UI.draw(ctx, stateAt(MERCH));
  ok(rec.texts.includes('◆ DEALERS heavy'),
    'after 3× dealing the same plate reads DEALERS heavy — the feed moved, the UI only read');
}

// ---------- open street gets no plate ----------
console.log('U-030 zone UI: open street');
{
  feed.update(...OPEN);
  const { ctx, rec } = makeCtx();
  UI.draw(ctx, stateAt(OPEN));
  ok(!UI.getLayoutBoxes().some((b) => b.id === 'zone-plate'), 'on the crossing → no zone plate');
  ok(!rec.texts.some((t) => t.includes('DEALERS present') || t.includes('DEALERS heavy')),
    'on the crossing → no presence readout drawn');
  ok(UI.getZoneStatus(stateAt(OPEN)) === null, 'the feed reports no current zone on open street');
}

// ---------- a host-supplied record wins ----------
console.log('U-030 zone UI: host-supplied status record');
{
  const benches = feed.statusFor('benches_south');
  const { ctx, rec } = makeCtx();
  UI.draw(ctx, stateAt(OPEN, { zoneStatus: benches }));
  ok(rec.texts.includes('The Benches') && rec.texts.includes('◆ DEALERS heavy'),
    'state.zoneStatus is drawn verbatim (benches, dealers heavy) wherever the player stands');
}

// ---------- no feed wired: the standing fallback, flagged ----------
console.log('U-030 zone UI: standing fallback');
{
  UI.setZoneFeed(null);
  const { ctx, rec } = makeCtx();
  const state = stateAt(NATIVE);
  UI.draw(ctx, state);
  ok(rec.texts.includes('Native Block'), 'no feed → the plate still names the ground (Native Block)');
  ok(rec.texts.includes('✚ OUTREACH present') && rec.texts.includes('◆ DEALERS absent'),
    'no feed → standing presence: OUTREACH present, DEALERS absent');
  const status = UI.getZoneStatus(state);
  ok(status && status.standing === true, 'the fallback record is flagged standing — never passed off as live');
}

// ---------- reflow at 1.6x with the plate up ----------
console.log('U-030 zone UI: layout at 1.6x');
{
  UI.setZoneFeed(feed);
  feed.update(...BENCHES);
  setTextScale(1.6);
  const { ctx } = makeCtx();
  UI.draw(ctx, stateAt(BENCHES));
  const boxes = UI.getLayoutBoxes();
  ok(boxes.some((b) => b.id === 'zone-plate'), 'plate is laid out at 1.6x (benches)');
  ok(boxesWithin(boxes, 960, 540), 'every recorded box stays inside the canvas at 1.6x with the plate up');
  const plate = boxes.find((b) => b.id === 'zone-plate');
  const minimap = boxes.find((b) => b.id === 'minimap');
  ok(minimap && plate && minimap.y >= plate.y + plate.h, 'the minimap stacks below the plate, never over it');
  setTextScale(1);
  UI.setZoneFeed(null);
}

// ---------- the Native Block reads the same feed ----------
console.log('U-030 zone UI: Native Block module surface');
{
  const { NativeBlock } = await import(new URL('../client/js/v1-native-block.js', import.meta.url));
  const feed2 = createZoneStatusFeed({ governor: createGovernor() });
  NativeBlock.init({}, { zoneFeed: feed2 });
  const debug = NativeBlock.getDebug();
  ok(debug.zoneStatus && debug.zoneStatus.zoneId === 'native_block',
    'NativeBlock reports its own zone status from the wired feed');
  ok(debug.zoneStatus.presence.OUTREACH.level === 'present'
    && debug.zoneStatus.presence.DEALERS.level === 'absent',
    'Native Block status: OUTREACH present, DEALERS absent (the compiled rule)');
  ok(debug.zonePips.length === 1 && debug.zonePips[0].faction === 'OUTREACH'
    && debug.zonePips[0].level === 'present',
    'presence pips: exactly the non-absent factions (OUTREACH) get a marker');
  const { ctx } = makeCtx();
  NativeBlock.draw(ctx);
  ok(true, 'NativeBlock draws with the feed wired (boundary + places + pips) without throwing');
  NativeBlock.setZoneFeed(null);
  ok(NativeBlock.zoneStatus()?.standing === true,
    'feed cleared → Native Block status falls back to the standing derivation, flagged');
}

console.log(failures === 0
  ? `ZONE UI OK: ${checks} checks, ALL PASS`
  : `ZONE UI: ${failures} of ${checks} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
