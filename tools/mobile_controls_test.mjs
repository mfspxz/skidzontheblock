// Mobile controls (phone playtest fix, 2026-11-24) — headless tests.
// Zack, on his phone: "How the fuck do you sprint or do other shit
// on the cell phone controls" and "Can't pick numbers in chat on
// the phone." The audit behind this suite:
//   (a) The keyboard carries 13 actions; the touch cluster had
//       buttons for only 4 (journal/mute/interact/action), labelled
//       with bare keyboard letters (J/M/E/ACT). Sprint, pause,
//       spray, color and finish had NO touch path at all.
//   (b) Dialogue choice rows are canvas hit targets in the
//       canvas's INTERNAL 960x540 space, but input.js hit-tested
//       taps in raw CSS pixels — style.css scales the canvas to
//       the viewport (~390 CSS px wide on a phone, a ~2.46x
//       scale), so taps landed nowhere near the rows. And the
//       touch overlay (#joystick-zone, the button container)
//       intercepts pointerdown over the bottom-centre of the
//       canvas where the dialogue box renders, so even a
//       well-aimed tap started the joystick instead.
// Proven here:
//   - index.html carries a labelled button for every non-choice
//     keyboard action (sprint included), each label a WORD;
//   - canvasPointFromClient converts client px to canvas px;
//   - the canvas pointerdown handler hit-tests in canvas space;
//   - the capture-phase overlay router lets a tap on a canvas
//     target win over the overlay, leaves real buttons and
//     empty-space taps alone;
//   - the sprint button holds/releases through the shared
//     pipeline (isDown), the way v1.js reads it for speed.
// DOM stub pattern follows tools/wo_x04_a11y_test.mjs.
import { readFileSync } from 'node:fs';

let pass = 0, fail = 0;
function check(name, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${name}${detail ? ' — ' + detail : ''}`); }
  else { fail += 1; console.log(`FAIL  ${name}${detail ? ' — ' + detail : ''}`); }
}

// ---------- (a) the shell: a labelled button per action ----------
{
  const html = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8');
  const buttons = [...html.matchAll(/<button[^>]*data-action="([a-z]+)"[^>]*>([^<]*)<\/button>/g)]
    .map((m) => ({ action: m[1], label: m[2].trim(), tag: m[0] }));
  const byAction = new Map(buttons.map((b) => [b.action, b]));
  const TOUCH_ACTIONS = ['interact', 'action', 'journal', 'mute', 'sprint', 'pause', 'spray', 'color', 'finish'];
  for (const action of TOUCH_ACTIONS) {
    check(`touch button exists for '${action}'`, byAction.has(action));
  }
  check('sprint has a dedicated button (the named gap)', byAction.has('sprint')
    && /RUN/.test(byAction.get('sprint').label), byAction.get('sprint')?.label);
  for (const b of buttons) {
    check(`button '${b.action}' is labelled in words, not a bare key letter`,
      /^[A-Z]{3,}$/.test(b.label), b.label);
    check(`button '${b.action}' carries an aria-label`, /aria-label="[^"]+"/.test(b.tag));
  }
}

// ---------- DOM stubs ----------
const windowListeners = new Map(); // type -> [{fn, capture}]
const canvasListeners = new Map();
const buttonListeners = new Map(); // action -> [{type, fn}]
function listen(map, key) {
  return (type, fn) => {
    const k = key ? `${key}:${type}` : type;
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(fn);
  };
}
const canvasStub = {
  width: 960, height: 540,
  addEventListener: listen(canvasListeners),
  removeEventListener() {},
  // The phone shape: the 960x540 canvas displayed at 390 CSS px
  // wide (style.css min(100vw, ...) on a 390px phone), offset
  // down the page.
  getBoundingClientRect: () => ({ left: 0, top: 100, width: 390, height: 219.375 }),
  setPointerCapture() {}, hasPointerCapture: () => false,
};
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 112, height: 112 }),
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {}, hasPointerCapture: () => false,
  clientWidth: 112, offsetWidth: 46,
});
const ACTIONS = ['interact', 'action', 'journal', 'mute', 'sprint', 'pause', 'spray', 'color', 'finish'];
const buttonStubs = ACTIONS.map((action) => ({
  dataset: { action },
  style: {},
  addEventListener: (type, fn) => {
    const k = `${action}:${type}`;
    if (!buttonListeners.has(k)) buttonListeners.set(k, []);
    buttonListeners.get(k).push(fn);
  },
  removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 58, height: 58 }),
  setPointerCapture() {}, hasPointerCapture: () => false,
  closest: () => ({}), // a real button: the router must not route around it
}));
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(),
  querySelectorAll: (sel) => (sel === '[data-action]' ? buttonStubs : []),
  createElement: () => elStub(),
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = (type, fn, opts) => {
  if (!windowListeners.has(type)) windowListeners.set(type, []);
  windowListeners.get(type).push({ fn, capture: opts === true || !!opts?.capture });
};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'mobile-controls-test', maxTouchPoints: 5 }, configurable: true });

const {
  Input, canvasPointFromClient, touchControlsLikely,
  registerHitTarget, clearHitTargets,
} = await import(new URL('../client/js/input.js', import.meta.url));

// ---------- (b1) the scaler ----------
{
  const centre = canvasPointFromClient(canvasStub, 195, 100 + 219.375 / 2);
  check('canvas centre in CSS px maps to canvas centre in canvas px',
    Math.abs(centre.x - 480) < 0.01 && Math.abs(centre.y - 270) < 0.01,
    `${centre.x},${centre.y}`);
  const corner = canvasPointFromClient(canvasStub, 0, 100);
  check('canvas top-left maps to 0,0', corner.x === 0 && corner.y === 0);
  const noBox = canvasPointFromClient({ width: 960, height: 540, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) }, 10, 10);
  check('zero-size layout box converts to null, not NaN', noBox === null);
  check('Input exposes the scaler (one conversion contract)', Input.canvasPointFromClient === canvasPointFromClient);
  check('touchControlsLikely is a boolean in a stub env', typeof touchControlsLikely() === 'boolean');
}

// A dialogue choice row in canvas space, as ui.js registers it:
// box centred, bottom of the canvas. Its CSS footprint on the
// phone shape spans x ~70..320 — the left part sits under
// #joystick-zone (left 50% of the shell).
function seedChoiceRow() {
  clearHitTargets();
  registerHitTarget({
    id: 'dialogue-choice-0', action: 'choice1',
    x: 172, y: 430, width: 616, height: 44,
    bounds: { width: 960, height: 540 },
  });
}
const toClient = (cx, cy) => ({
  clientX: (cx / 960) * 390,
  clientY: 100 + (cy / 540) * 219.375,
});
function fireCanvasTap(cx, cy) {
  const pt = toClient(cx, cy);
  for (const fn of canvasListeners.get('pointerdown') || []) {
    fn({ ...pt, pointerId: 7, pointerType: 'touch', target: canvasStub, preventDefault() {} });
  }
}
function fireWindowTap(cx, cy, target) {
  const pt = toClient(cx, cy);
  const event = {
    ...pt, pointerId: 9, pointerType: 'touch', target,
    stopped: false, prevented: false,
    preventDefault() { this.prevented = true; },
    stopPropagation() { this.stopped = true; },
  };
  for (const { fn, capture } of windowListeners.get('pointerdown') || []) {
    if (capture) fn(event);
  }
  return event;
}

// ---------- (b2) the canvas handler hit-tests in canvas space ----------
{
  seedChoiceRow();
  fireCanvasTap(480, 452); // row centre, in CANVAS coords
  check('a tap on the dialogue row (canvas coords) fires choice1', Input.isPressed('choice1') === true);
  seedChoiceRow();
  // The pre-fix behaviour: passing CSS px (195, ~284) straight
  // to the registry would have missed the row entirely.
  fireCanvasTap(195, 284);
  check('a tap at the row\'s CSS position does NOT double as canvas coords', Input.isPressed('choice1') === false);
}

// ---------- (b3) overlay routing ----------
{
  seedChoiceRow();
  const zoneStub = { closest: () => null }; // #joystick-zone: not a button/panel
  const ev = fireWindowTap(250, 452, zoneStub); // left part of the row, over the zone
  check('a tap over the joystick zone on a dialogue row fires the choice', Input.isPressed('choice1') === true);
  check('the routed tap stops the overlay\'s own handler', ev.stopped === true);

  seedChoiceRow();
  const buttonStub = { closest: () => ({}) }; // a [data-action] button
  const ev2 = fireWindowTap(250, 452, buttonStub);
  check('a tap on a real action button is NOT routed to the canvas', Input.isPressed('choice1') === false && ev2.stopped === false);

  seedChoiceRow();
  const ev3 = fireWindowTap(60, 120, zoneStub); // empty sky, no target
  check('a tap missing every target falls through to the overlay untouched',
    Input.isPressed('choice1') === false && ev3.stopped === false);
}

// ---------- (a2) the sprint button holds through the pipeline ----------
{
  const down = buttonListeners.get('sprint:pointerdown') || [];
  check('the sprint button has a pointerdown handler wired by input.js', down.length === 1);
  for (const fn of down) {
    fn({ pointerId: 42, pointerType: 'touch', preventDefault() {} });
  }
  check('holding RUN reads as sprint down (v1.js speed 255)', Input.isDown('sprint') === true);
  for (const { fn } of windowListeners.get('pointerup') || []) {
    fn({ pointerId: 42, pointerType: 'touch' });
  }
  check('releasing RUN releases sprint', Input.isDown('sprint') === false);
}

console.log(`\nMOBILE CONTROLS ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
