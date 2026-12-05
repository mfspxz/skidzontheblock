// Headless acceptance test — U-045 DIALOGUE UI WITH OFFLINE
// FALLBACK (Lane C, Wave 19). Package test: "Dialogue box
// renders with spray-paint aesthetic, persists through
// offline mode, shows attribution for OSM-derived street
// names." Here: a REAL U-041 engine session renders through
// the real UI (speaker, the zone-resolved line, numbered
// options, the OSM credit in the footer); the spray treatment
// is the panel's graffiti print plus drips DEALT from the
// words (same line → same drips, redrawn and re-derived);
// the box is set once and persists across frames, renders
// identically flagged offline with the fallback LABELLED,
// and clears only when the host clears it; choices route
// through input.js both ways — a canvas tap on an option row
// (hit target, grown to the 44px touch dial) and the Digit2
// key — into the engine, walking dealer-approach to its end
// on the real bus. No network surface exists in the box's
// files at all: the words are local by construction.
// Run: node tools/dialogue_ui_test.mjs
import { readFileSync } from 'node:fs';

// DOM stubs (the zone_ui_test pattern), except addEventListener
// CAPTURES handlers (all of them — audio.js also listens for
// keydown) so the test can fire real keydowns through input.js's
// own listener.
const listeners = new Map();
globalThis.Audio = class {
  constructor() { this.volume = 0; this.loop = false; this.currentTime = 0; }
  play() { return Promise.resolve(); } pause() {} addEventListener() {}
};
const gradStub = { addColorStop() {} };
const canvasStub = {
  width: 960, height: 540,
  getContext: () => ctxStub,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
const calls = { fillText: [], fillRect: [], strokeRect: 0 };
const ctxStub = {
  canvas: canvasStub,
  fillStyle: '', strokeStyle: '', font: '', textAlign: '', textBaseline: '', lineWidth: 1,
  save() {}, restore() {}, beginPath() {}, closePath() {},
  moveTo() {}, lineTo() {}, arc() {}, rect() {}, fill() {},
  measureText: (t) => ({ width: String(t).length * 6 }),
  createLinearGradient: () => gradStub, createRadialGradient: () => gradStub,
  fillText(text, x, y) { calls.fillText.push({ text: String(text), x, y }); },
  fillRect(x, y, w, h) { calls.fillRect.push({ x, y, w, h, style: this.fillStyle }); },
  strokeRect() { calls.strokeRect += 1; },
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
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = (type, fn) => {
  if (!listeners.has(type)) listeners.set(type, []);
  listeners.get(type).push(fn);
};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'dialogue-ui-test', maxTouchPoints: 0 }, configurable: true });

const { createEventBus } = await import('../client/js/systems/bus.js');
const {
  createDialogueEngine, DIALOGUE_ATTRIBUTION, DIALOGUE_EVENTS,
} = await import('../client/js/systems/dialogue.js');
const { UI, DIALOGUE_UI_DIALS } = await import('../client/js/ui.js');
const { getHitTargets, activateHitTarget } = await import('../client/js/input.js');
const { DIAL_REGISTRIES } = await import('../client/js/credits.js');
const bank = (await import('../client/data/dialogue-street.json', { with: { type: 'json' } })).default;

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.log(`FAIL: ${label}`); }
}
function resetCalls() {
  calls.fillText.length = 0;
  calls.fillRect.length = 0;
  calls.strokeRect = 0;
}
function texts() { return calls.fillText.map((c) => c.text); }
function drips() {
  return calls.fillRect.filter((r) => r.w === 2 && r.style === 'rgba(255, 46, 154, 0.55)');
}

// ---------- the attribution is bank data, one source ----------
console.log('attribution');
{
  ok(bank.attribution && /OpenStreetMap/.test(bank.attribution.text),
    'the bank carries an attribution naming OpenStreetMap');
  ok(/ODbL/.test(bank.attribution.text) && bank.attribution.licence === 'ODbL',
    'the attribution carries the ODbL licence');
  ok(DIALOGUE_ATTRIBUTION === bank.attribution,
    'dialogue.js re-exports the bank attribution itself (one source, no copy)');
  ok(UI.getDialogueAttribution() === bank.attribution,
    'the UI reads the same attribution object');
}

// ---------- a real session renders through the box ----------
console.log('render');
const bus = createEventBus();
const ended = [];
bus.on(DIALOGUE_EVENTS.ENDED, (p) => ended.push(p));
const engine = createDialogueEngine({ bus });
const start = engine.start('dealer-approach', {
  npcId: 'dusty_2010', zoneId: 'merch_block_south', tier: 'T0',
});
ok(start.ok === true, 'the engine starts dealer-approach');
const view = start.session;
ok(view.text === 'Blanket rules on the merch ground: money talks first, names come later.',
  'the opening line is dlg-039 resolved on merch ground (U-044 chain, through the box next)');

UI.init({ canvas: canvasStub, ctx: ctxStub });
UI.setDialogueChoiceHandler((optionId) => {
  const r = engine.choose(optionId);
  if (r.session) UI.setDialogueView(r.session);
  else UI.setDialogueView(null);
});
UI.setDialogueView(view);
resetCalls();
UI.draw(ctxStub, {});
{
  const drawn = texts();
  ok(drawn.includes('DEALER'), 'the box renders the speaker (bank role, stencil-cased)');
  ok(drawn.includes(view.text), 'the box renders the resolved line verbatim');
  ok(drawn.includes(`1. ${view.options[0].label}`), 'option 1 renders numbered with its authored label');
  ok(drawn.includes(`3. ${view.options[2].label}`), 'option 3 renders numbered with its authored label');
  ok(drawn.some((t) => t.includes('OpenStreetMap')), 'the footer shows the OSM attribution');
  const boxes = UI.getLayoutBoxes();
  const box = boxes.find((b) => b.id === 'dialogue-box');
  ok(!!box, 'the layout probe records the dialogue box');
  ok(box.x >= 0 && box.y >= 0 && box.x + box.w <= 960 && box.y + box.h <= 540,
    'the dialogue box sits inside the canvas');
  ok(boxes.some((b) => b.id === 'dialogue-option-0') && boxes.some((b) => b.id === 'dialogue-attribution'),
    'option rows and the attribution get their own layout boxes');
  // Spray-paint aesthetic: the graffiti print's offset shadows.
  ok(calls.fillRect.some((r) => r.style === 'rgba(255, 46, 154, 0.30)'),
    'the pink hard offset shadow is drawn (graffiti print treatment)');
  ok(calls.fillRect.some((r) => r.style === 'rgba(70, 255, 125, 0.18)'),
    'the green hard offset shadow is drawn (graffiti print treatment)');
  const d = drips();
  ok(d.length >= 1 && d.length <= DIALOGUE_UI_DIALS.dripMax, 'drips hang off the top rule, within the dial');
  ok(d.every((r) => r.h >= 4 && r.h <= 4 + DIALOGUE_UI_DIALS.dripLenMaxPx),
    'every drip length is inside the dialled range');
}

// ---------- the drips are dealt, not rolled ----------
console.log('drips are dealt');
{
  resetCalls();
  UI.draw(ctxStub, {});
  const again = drips();
  resetCalls();
  UI.draw(ctxStub, {});
  ok(JSON.stringify(again) === JSON.stringify(drips()),
    'the same view deals the identical drip pattern on every redraw');
}

// ---------- persistence + offline ----------
console.log('offline persistence');
{
  // Set once above; two more draws with no re-set still render.
  resetCalls();
  UI.draw(ctxStub, {});
  ok(texts().includes(view.text), 'the view persists across frames without re-setting');
  UI.setDialogueOffline(true);
  ok(UI.getDialogueOffline() === true, 'the offline flag sets');
  resetCalls();
  UI.draw(ctxStub, {});
  ok(texts().includes('OFFLINE — LOCAL WORDS'), 'offline mode is LABELLED on the box (RFC-001 C3)');
  ok(texts().includes(view.text), 'the same line renders offline — the words are local');
  ok(texts().some((t) => t.includes('OpenStreetMap')), 'the attribution still renders offline');
  UI.setDialogueOffline(false);
}

// ---------- choices route through input.js, both surfaces ----------
console.log('choice routing');
{
  const target = getHitTargets().find((t) => t.id === 'dialogue-choice-0');
  ok(!!target, 'option row 1 registered a canvas hit target');
  ok(target.width >= 44 && target.height >= 44, 'the hit target meets the 44px touch dial');
  activateHitTarget(target.x + target.width / 2, target.y + target.height / 2);
  UI.update(0.016, {});
  ok(engine.activeSession?.nodeId === 'wares', 'a tap on option 1 routes choice "holding" into the engine');
  const wares = UI.getDialogueView();
  ok(wares && wares.nodeId === 'wares', 'the host-side handler advanced the box to the wares node');

  // Keyboard: Digit2 through input.js's own keydown listener
  // (fire every captured keydown handler, as the browser would).
  const keydowns = listeners.get('keydown') || [];
  ok(keydowns.length > 0, 'input.js registered its keydown listener');
  for (const fn of keydowns) {
    fn({ code: 'Digit2', key: '2', preventDefault() {}, target: { tagName: 'BODY' } });
  }
  UI.update(0.016, {});
  ok(ended.length === 1 && ended[0].payload?.reason === 'node-end',
    'Digit2 picks "pass" → brush-off node renders, then the session ends on the bus');
  const brushOff = UI.getDialogueView();
  ok(brushOff && brushOff.nodeId === 'brush-off' && brushOff.end === true,
    'the terminal node view is what the box holds after the walk');

  UI.setDialogueView(null);
  resetCalls();
  UI.draw(ctxStub, {});
  ok(!UI.getLayoutBoxes().some((b) => b.id === 'dialogue-box'),
    'clearing the view clears the box');
  ok(!getHitTargets().some((t) => t.id.startsWith('dialogue-choice-')),
    'clearing the view unregisters the option hit targets');
}

// ---------- layout at max text scale ----------
console.log('text scale');
{
  UI.setTextScale(1.6);
  UI.setDialogueView(view);
  resetCalls();
  UI.draw(ctxStub, {});
  const boxes = UI.getLayoutBoxes().filter((b) => b.id.startsWith('dialogue'));
  ok(boxes.length > 0, 'the box renders at 1.6x text scale');
  ok(boxes.every((b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= 960 && b.y + b.h <= 540),
    'every dialogue box stays inside the canvas at 1.6x');
  UI.setTextScale(1);
  UI.setDialogueView(null);
}

// ---------- the door + the no-network discipline ----------
console.log('door + discipline');
{
  ok(DIAL_REGISTRIES.dialogueUi === DIALOGUE_UI_DIALS,
    "the credits door holds dialogueUi by identity (wired in this unit, the zoneUi precedent)");
  const uiSrc = readFileSync(new URL('../client/js/ui.js', import.meta.url), 'utf8');
  const inputSrc = readFileSync(new URL('../client/js/input.js', import.meta.url), 'utf8');
  ok(!/fetch\(|XMLHttpRequest|WebSocket/.test(uiSrc), 'ui.js has no network surface at all');
  ok(!/fetch\(|XMLHttpRequest|WebSocket/.test(inputSrc), 'input.js has no network surface at all');
  ok(!/Math\.random\s*\(/.test(uiSrc), 'ui.js never rolls — the drips are dealt from the words');
}

console.log(`\nDIALOGUE UI TEST DONE: ${checks} checks, ${failures} failures`);
if (failures) process.exit(1);
console.log('DIALOGUE UI OK');
