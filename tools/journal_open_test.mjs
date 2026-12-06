// journal_open_test.mjs — the STREET JOURNAL open path, pinned.
//
// Zack's phone playtest (2026-11-24): "journal has never ever
// worked." Diagnosis (receipts/PLAYTEST-JOURNAL-FIX.md): the
// journal store was always written and ui.js's renderer always
// worked, but the surface could not be reached —
//   (1) Input.isPressed is a CONSUMING read, and main.js's step
//       spends the 'journal' press on cycleJob() (main.js,
//       "J is jobs" — Closure Lane F's settled binding) BEFORE
//       UI.update runs, so ui.js's journal toggle never sees a
//       press, on any platform;
//   (2) the journal's settled home is the pause menu, and the
//       touch controls carried NO pause button — pause was
//       Escape-only, so on a phone the journal (and the whole
//       pause family) had no door at all.
// The controls lane's labelled-button pass supplied the missing
// PAUSE touch button; this suite pins the whole chain so the
// journal cannot silently die again:
//   - the loop itself records journal entries in play;
//   - the touch door exists (a data-action="pause" button) and
//     fires the same 'pause' action Escape fires;
//   - J does NOT open the journal (the settled binding, pinned
//     so a re-bind is a deliberate supersession, not a drift);
//   - pause -> cursor -> STREET JOURNAL row opens the book,
//     entries render (legit + burns), E returns to pause,
//     pause again resumes play;
//   - by design the journal is session-scoped: no save path
//     carries it (checked against the save sources).
//
// Run: node tools/journal_open_test.mjs

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.join(HERE, '..', 'client');

const listeners = new Map();
function addListener(type, fn) {
  if (!listeners.has(type)) listeners.set(type, []);
  listeners.get(type).push(fn);
}
function dispatch(type, event) {
  for (const fn of listeners.get(type) || []) fn(event);
}
const drawnText = [];
const gradStub = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (k === 'fillText') return (text) => { drawnText.push(String(text)); };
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
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(), querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener: addListener, removeEventListener() {},
  body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = addListener;
globalThis.removeEventListener = () => {};
const rafQueue = [];
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
const storeMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
  removeItem: (k) => storeMap.delete(k),
};
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'journal-open-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async (url) => {
  const path = String(url).split('?')[0];
  let file = null;
  if (path.startsWith('file://')) file = decodeURIComponent(path.replace(/^file:\/\/(\/[A-Za-z]:)?/, '')); // file:///C:/x -> C:/x, file:///home/x -> /home/x
  else if (!path.startsWith('http')) file = path.join(CLIENT, path.replace(/^\//, ''));
  if (file) {
    try {
      const text = await readFile(file, 'utf8');
      return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
    } catch { /* fall through to 404 */ }
  }
  return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
};
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {}
  load() {}
  addEventListener() {}
  removeEventListener() {}
};

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const root = path.join(CLIENT, 'js') + path.sep;
const { UI } = await import(pathToFileURL(`${root}ui.js`).href);
await import(pathToFileURL(`${root}main.js`).href);
const game = globalThis.__eastVanGame;

let clock = 0;
async function pump(frames) {
  for (let i = 0; i < frames; i += 1) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    clock += 16.7;
    for (const cb of q) cb(clock);
    await new Promise((r) => setImmediate(r));
  }
}
async function press(code, key) {
  dispatch('keydown', { code, key, repeat: false, preventDefault() {} });
  await pump(3);
  dispatch('keyup', { code, key, repeat: false, preventDefault() {} });
  await pump(2);
}
async function tapDown(code, key) {
  dispatch('keydown', { code, key, repeat: false, preventDefault() {} });
  await pump(1);
  dispatch('keyup', { code, key, repeat: false, preventDefault() {} });
  await pump(1);
}

await pump(30);
for (let i = 0; i < 6 && game.state !== 'play'; i += 1) await press('Space', ' ');
check('the loop reaches play', game.state === 'play', `state=${game.state}`);

// ---- the store: the loop writes it, unseeded ------------------
check('the loop itself has recorded a journal entry in play (no test seeding yet)',
  game.journal.legit.length + game.journal.burns.length >= 1,
  `legit=${game.journal.legit.length} burns=${game.journal.burns.length}`);
const loopEntry = game.journal.legit[0] || game.journal.burns[0] || '';

// Seed one of each kind the way the loop writes them (plain
// strings pushed into game.journal.legit / .burns).
game.journal.legit.push('PIN legit entry: carried the soup across the block.');
game.journal.burns.push('PIN burn entry: the stall read the bag as fake.');

// ---- the touch door -------------------------------------------
const indexHtml = await readFile(path.join(CLIENT, 'index.html'), 'utf8');
const touchBlock = indexHtml.slice(indexHtml.indexOf('id="touch-buttons"'));
check('the touch controls carry a pause button (the journal\u2019s door on a phone)',
  /<button[^>]*data-action="pause"/.test(touchBlock));
const inputSrc = await readFile(`${root}input.js`, 'utf8');
check('input.js wires [data-action] buttons generically and knows the pause action',
  inputSrc.includes("querySelectorAll('[data-action]')") && /'pause'/.test(inputSrc));

// ---- J is jobs (the settled binding), not the journal ---------
await press('KeyJ', 'j');
await pump(4);
check('J does not open the journal (Lane F binding: J is jobs; the journal lives in pause)',
  UI.getMenu() !== 'journal', `menu=${JSON.stringify(UI.getMenu())}`);

// ---- the pause path: open, navigate, read, return, resume -----
await press('Escape', 'Escape');
check('pause press pauses the game and opens the pause surface',
  game.paused === true && UI.getMenu() === 'pause',
  `paused=${game.paused} menu=${JSON.stringify(UI.getMenu())}`);
// Walk the pause cursor to a labelled row instead of counting
// presses: the row list can grow, and the rows page at large text
// scales, so a fixed press count is a pin on the menu's length
// rather than on the player's route.
async function walkTo(marker) {
  for (let i = 0; i < 24; i += 1) {
    drawnText.length = 0;
    await pump(2);
    if (drawnText.some((t) => t.startsWith('▶ ') && t.includes(marker))) return true;
    await tapDown('KeyS', 's');
  }
  return false;
}
check('the STREET JOURNAL row is reachable from the pause cursor', await walkTo('STREET JOURNAL'),
  `menu=${JSON.stringify(UI.getMenu())}`);
drawnText.length = 0;
await press('KeyE', 'e');
await pump(4);
check('the STREET JOURNAL row opens the journal', UI.getMenu() === 'journal',
  `menu=${JSON.stringify(UI.getMenu())}`);
check('the journal renders its title', drawnText.some((t) => t.includes('STREET JOURNAL')));
check('the journal renders the loop-recorded entry', loopEntry !== '' && drawnText.some((t) => t.includes(loopEntry.slice(0, 24))),
  `loopEntry=${JSON.stringify(loopEntry)}`);
check('the journal renders a legit entry', drawnText.some((t) => t.includes('PIN legit entry')));
check('the journal renders a burn entry', drawnText.some((t) => t.includes('PIN burn entry')));
await press('KeyE', 'e');
check('E returns from the journal to pause', UI.getMenu() === 'pause',
  `menu=${JSON.stringify(UI.getMenu())}`);
await press('Escape', 'Escape');
check('a second pause press resumes play', game.paused === false && UI.getMenu() === null,
  `paused=${game.paused} menu=${JSON.stringify(UI.getMenu())}`);

// ---- persistence boundary: session-scoped by design -----------
const saveSrc = await readFile(`${root}systems/save.js`, 'utf8');
const stainSrc = await readFile(`${root}stain.js`, 'utf8');
check('by design no save path carries the journal (session-scoped book)',
  !/journal/.test(saveSrc) && !/journal/.test(stainSrc));

console.log(`\nJOURNAL OPEN ${failures ? 'FAILED' : 'OK'}: ${total - failures}/${total} checks pass`);
process.exit(failures ? 1 : 0);
