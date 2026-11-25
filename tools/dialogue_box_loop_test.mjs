// DIALOGUE BOX LOOP ACCEPTANCE (Integration S5) — the
// U-045 dialogue box, driven by its host glue in the
// SHIPPED loop: main.js imported headlessly (the
// integration_acceptance surface — recording ctx, captured
// listeners, failing fetch), a spawner-shaped dealer body
// interacted through Entities.encounterInteract exactly as
// the loop's E key routes it, and the conversation renders
// THROUGH THE BOX: main.js's gameBus subscription sets the
// node view (UI.setDialogueView), the box's own choice
// routing (number key through input.js -> UI.update -> the
// host handler -> Entities.dialogueChoose) advances the
// session, and the session's end clears the view. The
// governor is the loop's real one: DEALERS +80 lands as a
// faction-adjust transition, so the opening line is the
// faction-resolved one — "Boss says you been solid lately".
// The fetch stub fails, so the loop's weather client sits
// in OFFLINE MODEL and the box must carry its offline
// label while rendering the identical local words
// (RFC-001 C3).
// Run: node tools/dialogue_box_loop_test.mjs
import { readFileSync } from 'node:fs';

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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'dialogue-box-loop-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Audio = class {
  constructor() { this.volume = 1; this.loop = false; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {}
  addEventListener() {}
  removeEventListener() {}
};
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const J = (p) => new URL(`../client/js/${p}`, import.meta.url);
await import(J('main.js'));
const game = globalThis.__eastVanGame;
const { Entities } = await import(J('v1-entities.js'));
const { UI } = await import(J('ui.js'));
const { gameBus } = await import(J('systems/bus.js'));
const bank = JSON.parse(readFileSync(new URL('../client/data/dialogue-street.json', import.meta.url), 'utf8'));
const waresLine = bank.lines.find((l) => l.id === 'dlg-040').line;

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

// Boot continuation (WO-102 sync) is async; wait for it to
// settle the way the acceptance pack does, then let steps run.
for (let i = 0; i < 600 && (!game.integration || game.integration.sync === 'booting'); i++) {
  await pump(10);
  await new Promise((r) => setImmediate(r));
}
await pump(30);

// ---------- at rest: no box, and the loop is offline ----------
console.log('at rest');
ok(UI.getDialogueView() === null, 'no conversation up: the box holds no view');
ok(UI.getDialogueOffline() === true,
  'the offline flag rides the loop state: fetch fails, weather sits in OFFLINE MODEL, flag set');

// ---------- standing, dealt through the real governor ----------
console.log('standing');
{
  const res = game.propose({ type: 'faction-adjust', faction: 'DEALERS', delta: 80, source: 'dialogue-box-loop-test' });
  ok(res.ok === true && game.governor.totals().meters.DEALERS === 80,
    'DEALERS +80 lands on the loop governor as a faction-adjust receipt');
}

// ---------- the conversation opens THROUGH THE BOX ----------
console.log('open');
const dealer = {
  id: 'dusty_2023', npcId: 'dusty_2023', name: 'Dusty', type: 'dealer',
  faction: 'DEALERS', x: 7100, y: 2750, zoneId: 'merch_block_south',
  because: ['box loop test cast'],
};
{
  const res = Entities.encounterInteract(dealer);
  ok(res.kind === 'dialogue' && res.outcome === 'started',
    'interacting with the dealer starts the conversation (the loop path)');
  const view = UI.getDialogueView();
  ok(!!view && view.nodeId === 'approach',
    'the host subscription put the opening node view in the box');
  ok(view.text === 'Boss says you been solid lately' && view.via === 'faction:solid',
    'the box holds the faction-resolved line: DEALERS +80 opens "Boss says you been solid lately"');
  ok(view.speaker === 'dealer'
    && view.options.map((o) => o.id).join(',') === 'holding,good,word',
    'the view carries the bank speaker role and the authored options in order');

  drawnTexts.length = 0;
  await pump(6);
  ok(drawnTexts.includes('Boss says you been solid lately'),
    'the shipped draw renders the line through the box (main draw -> setHUD -> box)');
  ok(drawnTexts.includes('DEALER'), 'the box stencils the speaker');
  ok(drawnTexts.includes('OFFLINE — LOCAL WORDS'),
    'offline is LABELLED on the box while the same local words render (RFC-001 C3)');
  ok(drawnTexts.some((t) => t.includes('OpenStreetMap')),
    'the footer renders the bank OSM attribution');
  ok(UI.getLayoutBoxes().some((b) => b.id === 'dialogue-box'),
    'the layout probe records the dialogue box in the shipped draw');
}

// ---------- a choice through the box's own routing ----------
console.log('choice');
{
  await press('Digit1', '1');
  const view = UI.getDialogueView();
  ok(!!view && view.nodeId === 'wares' && view.text === waresLine,
    'Digit1 routes through the box handler into the engine: the box advances to the wares node');
  const chose = gameBus.records().filter((r) => r.type === 'dialogue-chose');
  ok(chose.length === 1 && chose[0].payload.optionId === 'holding',
    'the choice is on the shared bus as dialogue-chose (holding)');
  drawnTexts.length = 0;
  await pump(6);
  ok(drawnTexts.includes(waresLine), 'the wares line renders through the box');
}

// ---------- the end clears the view ----------
console.log('end');
{
  await press('Digit2', '2'); // wares option 2: 'pass' -> brush-off (terminal)
  ok(UI.getDialogueView() === null, 'the session ends and the host clears the box view');
  const types = gameBus.records().map((r) => r.type);
  const brushNode = gameBus.records().find((r) => r.type === 'dialogue-node' && r.payload.nodeId === 'brush-off');
  ok(!!brushNode && brushNode.payload.text === 'Suit yourself. Corner\'ll be here.',
    'the terminal brush-off node was emitted (and rendered via the jam prompt) before the end');
  const ended = gameBus.records().filter((r) => r.type === 'dialogue-ended');
  ok(ended.length === 1 && ended[0].payload.reason === 'node-end',
    'exactly one dialogue-ended, reason node-end');
  ok(types.lastIndexOf('dialogue-node') < types.lastIndexOf('dialogue-ended'),
    'NODE precedes ENDED on the bus — the clear is the last word');
  await pump(6);
  ok(!UI.getLayoutBoxes().some((b) => b.id === 'dialogue-box'),
    'the cleared box leaves the layout');
  ok(Entities.getDebug().dialogue.active === null, 'no session leaks on the entities surface');
}

// ---------- source discipline ----------
console.log('source discipline');
{
  const src = readFileSync(J('main.js'), 'utf8');
  ok(/gameBus\.on\(DIALOGUE_EVENTS\.NODE/.test(src) && /gameBus\.on\(DIALOGUE_EVENTS\.ENDED/.test(src),
    'main.js subscribes the box to the dialogue node/ended records');
  ok(/UI\.setDialogueChoiceHandler\(\(optionId\) => Entities\.dialogueChoose\(optionId\)\)/.test(src),
    'main.js routes the box choice handler to Entities.dialogueChoose, verbatim the seam');
  ok(/UI\.setDialogueOffline\(!snap \|\| snap\.weatherMode !== 'LIVE'\)/.test(src),
    'main.js drives the offline flag from the day-cycle weather mode');
}

console.log(`\ndialogue_box_loop_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
