// Headless acceptance test — CHARACTER CREATION MADE REAL
// (Closure Lane F, Unit 4). The audit's finding: creation was
// theatre — a select screen with nothing to select, a figure
// in hardcoded colours, store cosmetics nobody in the loop
// could wear. This suite drives the REAL modules: appearance
// data + selection logic + Player.draw itself, recording the
// actual paint calls.
//
// Proves: the default runner is the jam figure, pixel for
// pixel (look #1 IS the old literals); picking a look
// repaints the living player; an owned store outfit repaints
// body + trim over the look; the pigeon and a title ride the
// player from the same fold that dresses ghosts; the select
// poll cycles name/look from real key events through
// input.js's own listener.
// Run: node tools/appearance_test.mjs

const listeners = new Map();
globalThis.Audio = class {
  constructor() { this.volume = 0; this.loop = false; this.currentTime = 0; }
  play() { return Promise.resolve(); } pause() {} addEventListener() {}
};
const gradStub = { addColorStop() {} };
const calls = { fillText: [], fillRect: [] };
const ctxStub = {
  canvas: null,
  fillStyle: '', strokeStyle: '', font: '', textAlign: '', textBaseline: '', lineWidth: 1,
  save() {}, restore() {}, beginPath() {}, closePath() {},
  moveTo() {}, lineTo() {}, arc() {}, rect() {}, fill() {},
  translate() {}, scale() {},
  measureText: (t) => ({ width: String(t).length * 6 }),
  createLinearGradient: () => gradStub, createRadialGradient: () => gradStub,
  fillText(text, x, y) { calls.fillText.push({ text: String(text), x, y, style: this.fillStyle }); },
  fillRect(x, y, w, h) { calls.fillRect.push({ x, y, w, h, style: this.fillStyle }); },
  strokeRect() {},
};
const canvasStub = {
  width: 960, height: 540,
  getContext: () => ctxStub,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
ctxStub.canvas = canvasStub;
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '', value: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {}, select() {},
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
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = (() => {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
})();
function keyDown(code) {
  for (const fn of listeners.get('keydown') || []) {
    fn({ code, key: code, repeat: false, preventDefault() {} });
  }
}
function keyUp(code) {
  for (const fn of listeners.get('keyup') || []) {
    fn({ code, key: code, preventDefault() {} });
  }
}
function fireKey(code) { keyDown(code); keyUp(code); }
// A held key, sampled across one poll — how the real loop
// sees arrows (the move vector is a level read, not a press).
function holdKey(code, fn) { keyDown(code); fn(); keyUp(code); }

const { Player } = await import('../client/js/player.js');
const Appearance = await import('../client/js/systems/appearance.js');
const Selection = await import('../client/js/select.js');
const { Input } = await import('../client/js/input.js');

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.log(`FAIL: ${label}`); }
  else console.log(`  ok ${label}`);
}
function drawPlayer() {
  calls.fillRect.length = 0;
  calls.fillText.length = 0;
  Player.x = 0; Player.y = 0; Player.facing = 'down';
  Player.draw(ctxStub, { x: 0, y: 0 });
  return {
    styles: calls.fillRect.map((r) => r.style),
    rects: calls.fillRect,
    texts: calls.fillText.map((t) => t.text),
  };
}

// ---------- the default runner IS the jam figure ----------
console.log('defaults');
{
  const a = Appearance.currentAppearance();
  ok(a.name === 'Green', 'the default name is the first authored name');
  ok(a.look.id === 'green-runner', 'the default look is look #1');
  const d = drawPlayer();
  for (const literal of ['#b44b3e', '#d4684f', '#29324a', '#d9a066', '#3a2528', '#17151f']) {
    ok(d.styles.includes(literal), `jam literal ${literal} still paints by default`);
  }
}

// ---------- picking a look repaints the living player ----------
console.log('looks');
{
  ok(Appearance.setLook('rain-slicker').ok, 'rain-slicker picked');
  const d = drawPlayer();
  ok(d.styles.includes('#d9a514'), 'the slicker yellow paints the torso');
  ok(!d.styles.includes('#b44b3e'), 'the classic red is gone');
  ok(Appearance.setLook('not-a-look').ok === false, 'an unknown look is refused');
  ok(Appearance.currentLook().id === 'rain-slicker', 'a refused pick changes nothing');
  ok(Appearance.setRunnerName('Vesper').ok, 'a name is picked');
  ok(Appearance.setRunnerName('Nobody').ok === false, 'an unauthored name is refused');
}

// ---------- the store fold dresses the player ----------
console.log('cosmetics');
{
  Appearance.setOwned([{ skuId: 'outfit-night-runner' }]);
  let d = drawPlayer();
  ok(d.styles.includes('#2c3550'), 'the owned outfit body paints over the look');
  ok(d.styles.includes('#9fb6ff'), 'the owned outfit trim paints over the look trim');
  Appearance.setOwned([{ skuId: 'the-pigeon' }]);
  d = drawPlayer();
  // RENDERER-SPEC §4.2 (RFC-004 priority lane): the figure
  // scaled to 48x64; the pigeon's shoulder moved with it.
  ok(d.rects.some((r) => r.x === 15 && r.y === -38 && r.w === 11 && r.h === 7 && r.style === '#8d9299'),
    'the pigeon rides the shoulder');
  Appearance.setOwned([{ skuId: 'title-night-mayor' }]);
  d = drawPlayer();
  ok(d.texts.includes('Night Mayor'), 'the owned title rides over the head');
  Appearance.setOwned([]);
  d = drawPlayer();
  ok(!d.texts.includes('Night Mayor') && d.styles.includes('#d9a514'),
    'an empty fold returns the player to their picked look');
}

// ---------- the select screen's logic ----------
console.log('selection');
{
  const view = Selection.getSelectionView();
  ok(view.nameCount === 12 && view.lookCount === 6, 'the screen offers 12 names and 6 looks');
  ok(view.name === 'Vesper' && view.look.id === 'rain-slicker',
    'the view reads the persisted picks');
  Selection.cycleName(1);
  ok(Selection.getSelectionView().name === 'Ash', 'name cycles forward through the authored list');
  Selection.cycleName(-1); Selection.cycleName(-1);
  ok(Selection.getSelectionView().name === 'Rook', 'name cycles backward and wraps the list ends');
  Selection.cycleLook(1);
  ok(Selection.getSelectionView().look.id === 'night-runner', 'look cycles through the variants');
}

// ---------- the poll: real key events through input.js ----------
console.log('poll');
{
  // Drain anything the earlier sections queued, then prove
  // the poll consumes only its own presses.
  Input.isPressed('choice1'); Input.isPressed('choice2');
  Input.isPressed('choice3'); Input.isPressed('choice4');
  const before = Selection.getSelectionView();
  fireKey('Digit3'); // choice1? no — Digit3 is choice3: look -1
  Selection.poll();
  const after = Selection.getSelectionView();
  ok(after.look.id !== before.look.id, 'Digit3 (choice3) cycles the look from the poll');
  ok(after.name === before.name, 'a look key leaves the name alone');
  holdKey('ArrowDown', () => Selection.poll()); // cursor to the look row
  ok(Selection.getSelectionView().cursor === 1, 'ArrowDown moves the cursor to the look row');
  Selection.poll(); // released: the edge clears
  const lookBefore = Selection.getSelectionView().look.id;
  holdKey('ArrowRight', () => Selection.poll());
  ok(Selection.getSelectionView().look.id !== lookBefore,
    'ArrowRight cycles the row under the cursor');
  Selection.poll();
  holdKey('ArrowUp', () => Selection.poll());
  const nameBefore = Selection.getSelectionView().name;
  Selection.poll();
  holdKey('ArrowLeft', () => Selection.poll());
  ok(Selection.getSelectionView().name !== nameBefore,
    'back on the name row, ArrowLeft cycles the name');
}

console.log(`\nAPPEARANCE TEST DONE: ${checks} checks, ${failures} failures`);
if (failures) process.exit(1);
console.log('APPEARANCE OK');
