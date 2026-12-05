// PHONE PLAYTEST — HUD READABILITY + STATS PRESENTATION.
//
// Zack, playing the live build on his phone (2026-11-24):
//   · "the stupid fuckin empty bar top of screen is lame"
//     — the DOM #hud-bar was never populated by any script;
//     it rendered as an empty paper strip across the top of
//     the phone. GONE (index.html + style.css), pinned here.
//   · "the minimal should be larger and more clear" — the
//     minimap grew 176x116 -> 264x172, streets draw at a 2px
//     floor, markers grew and wear paper backing, the zone
//     label is bold 12 (was 10). Panel size pinned here.
//   · "The bar of resources needs writing more hi def" +
//     "Drugs stock barely readable" — the canvas is a fixed
//     960x540 shown shrunk on a phone, so HUD text now scales
//     by the display-fit boost: when the canvas element is
//     displayed smaller than its backing store, the effective
//     text scale grows by the shrink ratio (cap 2x), on top
//     of the player's own text dial. Desktop (boost 1) is
//     byte-identical to the shipped sizes. Pinned here.
//   · "Yellow fonts no symbols for all your stats no change
//     in shape or delineation is fuckin lame" — STAT_CODING:
//     every stat carries a distinct glyph + shape + tint
//     (the FACTION_CODING discipline), the bar label draws
//     in the stat's tint beside its drawn marker, and a tint
//     tick edges the track. The fill keeps the status ramp.
//
// Run: node tools/hud_readability_test.mjs
import { readFileSync } from 'node:fs';

let rectWidth = 960; // the fake canvas element's DISPLAY width (mutable: the boost reads it per draw)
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
  getBoundingClientRect: () => ({ left: 0, top: 0, width: rectWidth, height: rectWidth * 0.5625 }),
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'hud-readability-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const {
  UI, STAT_CODING, statCoding, statTag, drawStatMarker,
} = await import(new URL('../client/js/ui.js', import.meta.url));

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// --- the empty bar is gone --------------------------------------
const indexHtml = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8');
ok(!indexHtml.includes('hud-bar') && !indexHtml.includes('hud-resources'),
  'index.html: the never-populated #hud-bar is removed');
const styleCss = readFileSync(new URL('../client/style.css', import.meta.url), 'utf8');
ok(!/#hud-bar\s*\{/.test(styleCss) && !/#hud-resources/.test(styleCss),
  'style.css: the dead #hud-bar rules are removed');

// --- STAT_CODING: glyph + shape + tint, all distinct ------------
const STAT_IDS = ['health', 'sanity', 'sleep', 'battery', 'hunger', 'wet', 'cold'];
ok(STAT_IDS.every((id) => STAT_CODING[id]), 'coding covers all seven stats');
ok(STAT_IDS.every((id) => {
  const c = STAT_CODING[id];
  return c.glyph && c.shape && /^#[0-9a-f]{6}$/i.test(c.color) && c.label;
}), 'every stat has glyph + shape + hex tint + label');
ok(new Set(STAT_IDS.map((id) => STAT_CODING[id].glyph)).size === STAT_IDS.length, 'all stat glyphs distinct');
ok(new Set(STAT_IDS.map((id) => STAT_CODING[id].shape)).size === STAT_IDS.length, 'all stat shapes distinct');
ok(new Set(STAT_IDS.map((id) => STAT_CODING[id].color)).size === STAT_IDS.length, 'all stat tints distinct');
ok(STAT_IDS.every((id) => statTag(id).startsWith(STAT_CODING[id].glyph) && statTag(id).includes(STAT_CODING[id].label)),
  'statTag pairs glyph with label');
ok(statCoding('nobody') === null && statTag('nobody') === 'nobody', 'unknown stat: coding null, tag is itself');

// Recording ctx (fill-only path contract, like the real HUD ctx).
function makeCtx() {
  const rec = { fonts: [], texts: [], ops: [] };
  const ctx = {
    canvas: { width: 960, height: 540 },
    fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: '', textBaseline: '',
    save() {}, restore() {},
    fillRect(...a) { rec.ops.push(['fillRect', ...a]); },
    strokeRect(...a) { rec.ops.push(['strokeRect', ...a]); },
    fillText(t) { rec.texts.push({ t: String(t), fillStyle: ctx.fillStyle }); },
    measureText: (t) => ({ width: String(t).length * 8 }),
    beginPath() { rec.ops.push(['beginPath']); },
    arc(...a) { rec.ops.push(['arc', ...a.map((v) => +Number(v).toFixed(2))]); },
    moveTo(...a) { rec.ops.push(['moveTo', ...a]); },
    lineTo(...a) { rec.ops.push(['lineTo', ...a]); },
    rect(...a) { rec.ops.push(['rect', ...a]); },
    closePath() { rec.ops.push(['closePath']); },
    fill() { rec.ops.push(['fill']); },
  };
  Object.defineProperty(ctx, 'font', {
    get() { return this._font || ''; },
    set(v) { this._font = v; rec.fonts.push(v); },
  });
  return { ctx, rec };
}

const markerOps = new Map();
for (const id of STAT_IDS) {
  const { ctx, rec } = makeCtx();
  const drew = drawStatMarker(ctx, id, 100, 100, 20);
  ok(drew === true && rec.ops.some((op) => op[0] === 'fill'), `marker draws for ${id}`);
  markerOps.set(id, JSON.stringify(rec.ops));
}
ok(new Set(markerOps.values()).size === STAT_IDS.length, 'every stat marker draws a different shape');
{
  const { ctx, rec } = makeCtx();
  ok(drawStatMarker(ctx, 'nobody', 0, 0, 10) === false && rec.ops.length === 0,
    'unknown stat marker draws nothing');
}

// --- the HUD draw: tinted labels, glyph stock, big minimap ------
const state = {
  player: { x: 1206, y: 2718, stats: { health: 80, sanity: 70, sleep: 60, battery: 90 } },
  cash: 40, product: 10, day: 1, hour: 7, globalRep: 0,
  rep: { rock: 0, down: 0, side: 0 },
  character: { cash: 0 },
  survival: { hunger: 99, wet: 1, cold: 0 },
};
{
  const { ctx, rec } = makeCtx();
  UI.showMenu(null);
  UI.draw(ctx, state);
  for (const id of STAT_IDS) {
    const labelText = rec.texts.find((r) => r.t === STAT_CODING[id].label);
    ok(labelText && labelText.fillStyle === STAT_CODING[id].color,
      `${id} label draws in its own tint (${STAT_CODING[id].color})`);
  }
  ok(rec.texts.some((r) => r.t.startsWith('▣') && r.t.includes('PRODUCT')),
    'the drugs stock (PRODUCT) carries its glyph');
  const minimap = UI.getLayoutBoxes().find((b) => b.id === 'minimap');
  ok(minimap && minimap.w === 264 && minimap.h === 172,
    `minimap panel is 264x172 (was 176x116) — got ${minimap ? `${minimap.w}x${minimap.h}` : 'none'}`);
}

// --- display-fit boost ------------------------------------------
rectWidth = 960;
{
  const { ctx, rec } = makeCtx();
  UI.draw(ctx, state);
  ok(UI.getDisplayBoost() === 1, 'displayed at backing size: boost is exactly 1');
  ok(rec.fonts.includes('bold 13px monospace'), 'desktop fonts are the shipped sizes');
}
rectWidth = 480; // a phone showing the 960-wide canvas at half size
{
  const { ctx, rec } = makeCtx();
  UI.draw(ctx, state);
  ok(UI.getDisplayBoost() === 2, 'canvas shown at half size: boost is 2');
  ok(rec.fonts.includes('bold 26px monospace') && rec.fonts.includes('20px monospace'),
    'HUD fonts double with the boost (13->26, 10->20)');
}
rectWidth = 200; // extreme shrink: the cap holds
{
  const { ctx } = makeCtx();
  UI.draw(ctx, state);
  ok(UI.getDisplayBoost() === 2, 'boost is capped at the dial (2x)');
}
rectWidth = 960;
{
  const { ctx } = makeCtx();
  UI.draw(ctx, state);
  ok(UI.getDisplayBoost() === 1, 'boost releases back to 1 at full display size');
}

console.log(`\nhud_readability_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
