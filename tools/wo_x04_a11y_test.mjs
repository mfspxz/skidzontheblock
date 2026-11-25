// WO-X04 accessibility + mobile foundations — headless tests.
// Covers: the text-scaling dial + helper and its wiring into
// every font the HUD sets; colour-blind-safe faction coding
// (glyph + shape + colour, never colour-only); the touch-
// target dial and its enforcement helper in input.js.
// DOM/canvas stub pattern follows tools/boot_test.mjs.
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'x04-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const {
  UI, A11Y_DIALS, FACTION_CODING, factionTag, factionCoding,
  drawFactionMarker, setTextScale, getTextScale, scaledFontPx,
} = await import(new URL('../client/js/ui.js', import.meta.url));
const { INPUT_DIALS, meetsTouchTarget, applyTouchTargets } =
  await import(new URL('../client/js/input.js', import.meta.url));

let failures = 0;
function check(name, ok) {
  if (ok) console.log(`  ok ${name}`);
  else { failures += 1; console.log(`FAIL: ${name}`); }
}

// --- touch targets (input.js) ------------------------------------
console.log('touch targets');
check('touch target dial is 44px', INPUT_DIALS.touchTargetMinPx === 44);
check('joystick deadzone dial preserved at 0.15', INPUT_DIALS.joystickDeadzone === 0.15);
check('44x44 meets the dial', meetsTouchTarget(44, 44) === true);
check('43 wide fails', meetsTouchTarget(43, 44) === false);
check('short fails', meetsTouchTarget(100, 20) === false);
check('custom dial respected', meetsTouchTarget(10, 10, { touchTargetMinPx: 10 }) === true
  && meetsTouchTarget(9, 10, { touchTargetMinPx: 10 }) === false);
const fakeEl = (w, h) => ({ style: {}, getBoundingClientRect: () => ({ width: w, height: h }) });
const small = fakeEl(30, 20);
const big = fakeEl(48, 48);
check('applyTouchTargets grows only the small element', applyTouchTargets([small, big]) === 1);
check('small element got min sizes from the dial',
  small.style.minWidth === '44px' && small.style.minHeight === '44px');
check('big element untouched', big.style.minWidth === undefined && big.style.minHeight === undefined);

// --- text scaling (ui.js) ----------------------------------------
console.log('text scaling');
check('a11y dial defaults to scale 1', A11Y_DIALS.textScale === 1 && getTextScale() === 1);
check('a11y touch dial is the input dial (single source)',
  A11Y_DIALS.touchTargetMinPx === INPUT_DIALS.touchTargetMinPx);
check('scaledFontPx identity at scale 1', scaledFontPx(13) === 13 && scaledFontPx(10) === 10);
check('setTextScale(1.5) applies', setTextScale(1.5) === 1.5 && getTextScale() === 1.5);
check('scaledFontPx rounds at 1.5x', scaledFontPx(13) === 20 && scaledFontPx(10) === 15 && scaledFontPx(12) === 18);
check('scale clamps at the max dial', setTextScale(99) === A11Y_DIALS.textScaleMax);
check('scale clamps at the min dial', setTextScale(0.01) === A11Y_DIALS.textScaleMin);
check('non-numeric scale falls back to the shipped dial', setTextScale('big') === A11Y_DIALS.textScale);
setTextScale(1);

// --- faction coding (ui.js) ---------------------------------------
console.log('faction coding');
const ids = Object.keys(FACTION_CODING);
check('coding covers the 3 jam tribes + 4 spec factions', ids.length === 7
  && ['rock', 'down', 'side', 'DEALERS', 'OUTREACH', 'SECURITY', 'LAW'].every((id) => ids.includes(id)));
check('every faction has glyph + shape + hex colour', ids.every((id) => {
  const c = FACTION_CODING[id];
  return c.glyph && c.shape && /^#[0-9a-f]{6}$/i.test(c.color) && c.label;
}));
check('all glyphs distinct (never colour-only)', new Set(ids.map((id) => FACTION_CODING[id].glyph)).size === ids.length);
check('all shapes distinct', new Set(ids.map((id) => FACTION_CODING[id].shape)).size === ids.length);
check('all colours distinct', new Set(ids.map((id) => FACTION_CODING[id].color)).size === ids.length);
check('factionTag pairs glyph with label', ids.every((id) => {
  const tag = factionTag(id);
  return tag.startsWith(FACTION_CODING[id].glyph) && tag.includes(FACTION_CODING[id].label);
}));
check('unknown faction tags as itself, coding is null',
  factionTag('nobody') === 'nobody' && factionCoding('nobody') === null);

// Recording ctx for marker + HUD draws.
function makeCtx() {
  const rec = { fonts: [], texts: [], ops: [] };
  const ctx = {
    canvas: { width: 960, height: 540 },
    fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: '', textBaseline: '',
    save() {}, restore() {},
    fillRect(...a) { rec.ops.push(['fillRect', ...a]); },
    strokeRect(...a) { rec.ops.push(['strokeRect', ...a]); },
    fillText(t) { rec.texts.push(String(t)); },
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
for (const id of ids) {
  const { ctx, rec } = makeCtx();
  const drew = drawFactionMarker(ctx, id, 100, 100, 20);
  check(`marker draws for ${id}`, drew === true && rec.ops.some((op) => op[0] === 'fill'));
  markerOps.set(id, JSON.stringify(rec.ops));
}
check('every faction marker draws a different shape',
  new Set(markerOps.values()).size === ids.length);
{
  const { ctx, rec } = makeCtx();
  check('unknown faction marker draws nothing', drawFactionMarker(ctx, 'nobody', 0, 0, 10) === false && rec.ops.length === 0);
}

// --- HUD wiring: fonts scale, rep row carries glyphs ---------------
console.log('HUD wiring');
const state = {
  player: { x: 10, y: 10, stats: { health: 80, sanity: 70, sleep: 60, battery: 90 } },
  cash: 12, product: 3, day: 1, hour: 12, globalRep: 5,
  rep: { rock: 1, down: 2, side: 3 },
};
{
  const { ctx, rec } = makeCtx();
  UI.draw(ctx, state);
  check('HUD sets the shipped sizes at scale 1',
    rec.fonts.includes('bold 13px monospace') && rec.fonts.includes('10px monospace')
    && rec.fonts.includes('bold 12px monospace'));
  check('rep row carries the rock glyph + label', rec.texts.some((t) => t.includes('▲') && t.includes('ROCK')));
  check('rep row carries the down glyph + label', rec.texts.some((t) => t.includes('▼') && t.includes('DOWN')));
  check('rep row carries the side glyph + label', rec.texts.some((t) => t.includes('●') && t.includes('SIDE')));
}
setTextScale(1.5);
{
  const { ctx, rec } = makeCtx();
  UI.draw(ctx, state);
  check('HUD fonts scale with the dial (13->20, 10->15, 12->18)',
    rec.fonts.includes('bold 20px monospace') && rec.fonts.includes('15px monospace')
    && rec.fonts.includes('bold 18px monospace'));
  check('no unscaled shipped size survives at 1.5x',
    !rec.fonts.includes('bold 13px monospace') && !rec.fonts.includes('10px monospace'));
}
setTextScale(1);

// --- layout reflow probe (WO-X04 follow-through) ------------------
console.log('layout reflow');
const { getLayoutBoxes } = await import(new URL('../client/js/ui.js', import.meta.url));
function boxesWithin(boxes, w, h) {
  return boxes.length > 0 && boxes.every((b) => b.x >= 0 && b.y >= 0
    && b.x + b.w <= w && b.y + b.h <= h && b.w > 0 && b.h > 0);
}
setTextScale(1);
{
  const { ctx } = makeCtx();
  UI.showMenu(null);
  UI.draw(ctx, state);
  check('layout boxes recorded at 1x', getLayoutBoxes().length >= 12);
  check('all boxes inside the canvas at 1x', boxesWithin(getLayoutBoxes(), 960, 540));
}
setTextScale(1.6);
{
  const { ctx } = makeCtx();
  UI.showMenu('menu');
  UI.draw(ctx, state);
  const boxes = getLayoutBoxes();
  check('layout boxes recorded at 1.6x (HUD + panel + prompt)', boxes.length >= 14);
  check('no HUD/panel element box exceeds the canvas at 1.6x', boxesWithin(boxes, 960, 540));
  const panel = boxes.find((b) => b.id === 'panel');
  const title = boxes.find((b) => b.id === 'panel-title');
  check('panel exists at 1.6x and the scaled title fits inside it',
    Boolean(panel && title) && title.x >= panel.x && title.x + title.w <= panel.x + panel.w);
  const hud = boxes.find((b) => b.id === 'hud');
  check('HUD grew past the shipped 66px at 1.6x (reflow, not overflow)',
    Boolean(hud) && hud.h > 66);
  UI.showMenu(null);
}
setTextScale(1);

// --- canvas hit targets (WO-X04 follow-through) -------------------
console.log('canvas hit targets');
const {
  Input, registerHitTarget, unregisterHitTarget, clearHitTargets,
  getHitTargets, hitTestTargets, activateHitTarget,
} = await import(new URL('../client/js/input.js', import.meta.url));
clearHitTargets();
{
  const grown = registerHitTarget({ id: 't1', action: 'interact', x: 100, y: 100, width: 20, height: 12 });
  check('small canvas rect grows to the touch minimum',
    grown.width >= INPUT_DIALS.touchTargetMinPx && grown.height >= INPUT_DIALS.touchTargetMinPx);
  check('grown target still covers its source rect centre',
    hitTestTargets(110, 106)?.id === 't1');
  check('miss returns null', activateHitTarget(900, 500) === null);
  const hit = activateHitTarget(110, 106);
  check('activation returns the target', hit?.id === 't1');
  check('activation fires the action through the press pipeline',
    Input.isPressed('interact') === true);
  check('a tap is one press, not a hold', Input.isPressed('interact') === false
    && Input.isDown('interact') === false);
  check('unregister removes the target', unregisterHitTarget('t1') === true
    && hitTestTargets(110, 106) === null);
}
{
  // Wired path: ui.js registers its drawn prompt; a tap on the
  // prompt's stored target fires the prompt's action.
  clearHitTargets();
  UI.showPrompt('E — talk to the lookout', 'interact');
  const { ctx } = makeCtx();
  UI.draw(ctx, state);
  const prompt = getHitTargets().find((t) => t.id === 'prompt');
  check('drawn prompt registers a hit target', Boolean(prompt));
  check('prompt hit target meets the touch minimum',
    Boolean(prompt) && prompt.width >= INPUT_DIALS.touchTargetMinPx
    && prompt.height >= INPUT_DIALS.touchTargetMinPx);
  const cx = prompt.x + prompt.width / 2;
  const cy = prompt.y + prompt.height / 2;
  check('tapping the prompt activates its action',
    activateHitTarget(cx, cy)?.id === 'prompt' && Input.isPressed('interact') === true);
  UI.showPrompt('');
  UI.draw(ctx, state);
  check('clearing the prompt removes its hit target',
    getHitTargets().find((t) => t.id === 'prompt') === undefined);
  clearHitTargets();
}

console.log(failures === 0 ? 'WO-X04 A11Y OK' : `WO-X04 A11Y: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
