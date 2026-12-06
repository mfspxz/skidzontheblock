// art_desk_test.mjs — the installed art drop, and the surface that
// shows it, pinned.
//
// What this proves, in the order a player or an auditor meets it:
//   1. the registry is the install — 126 unique boards in the drop,
//      123 shipped, 3 held, and every shipped record's derivative and
//      thumb exist on disk at the byte count the record claims (a
//      manifest that lies is worse than no manifest);
//   2. the held three are the audit's three — the Expansion-04 plaque
//      boards whose baked-in "1981 - 2011" life dates contradict
//      receipts/WO10-STREET.md s4 — and they are NOT copied into the
//      client, so a false fact cannot be served by accident;
//   3. the surface is reachable by ordinary navigation: Esc pauses,
//      the cursor walks the pause rows, the ART DESK row opens the
//      wall, a row opens a board, E walks back — the same machinery
//      the manuals shelf uses, so touch reaches it wherever touch
//      reaches the manuals;
//   4. the wall states its own extent — counts, workflow, board
//      number, and the held rows at the end with their reason, so the
//      omission is visible instead of edited out;
//   5. images are optional art on the estate's own convention: with
//      every load failing (offline, or a missing plate), the wall and
//      the board still render their record — provenance, sha, bytes —
//      and say the plate has not arrived. No hole, no error, no
//      invented substitute.
//
// Run: node tools/art_desk_test.mjs

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.join(HERE, '..', 'client');
const JS = path.join(CLIENT, 'js') + path.sep;
const DROP = path.join(CLIENT, 'assets', 'art', 'weave-2026-12');
const HELD_PREFIXES = ['3abaf2ad', '65fdb9e3', '6e180b88'];
let FAIL_IMAGES = false;

// ---------- headless stubs (same shape as the rest of the suite) ----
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'art-desk-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async (url) => {
  const path0 = String(url).split('?')[0].replace(/^\//, '');
  try {
    const text = await readFile(path.join(CLIENT, path0), 'utf8');
    return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
  } catch {
    return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
  }
};
globalThis.AudioContext = undefined;
globalThis.Image = class {
  constructor() { this.width = 0; this.height = 0; this._src = ''; }
  get src() { return this._src; }
  set src(value) {
    this._src = String(value);
    setTimeout(() => {
      if (FAIL_IMAGES) { this.onerror?.(); return; }
      this.width = 1280;
      this.height = 717;
      this.onload?.();
    }, 0);
  }
};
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

const { ART_BOARDS, ART_BOARDS_META } = await import(pathToFileURL(`${JS}art-boards.js`).href);
const { artDesk } = await import(pathToFileURL(`${JS}systems/art-desk.js`).href);
const { UI } = await import(pathToFileURL(`${JS}ui.js`).href);
await import(pathToFileURL(`${JS}main.js`).href);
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
const drawn = () => drawnText.join('\n');

// ---- 1. the registry is the install ---------------------------
const manifest = JSON.parse(await readFile(path.join(DROP, 'MANIFEST.json'), 'utf8'));
check('the registry and the manifest agree on the drop',
  ART_BOARDS.length === manifest.sheets.length
  && ART_BOARDS_META.sheetsTotal === manifest.sheetsTotal
  && ART_BOARDS_META.sheetsShipped === manifest.sheetsShipped
  && ART_BOARDS_META.sheetsHeld === manifest.sheetsHeld,
  `js=${ART_BOARDS.length} manifest=${manifest.sheets.length}`);
check('126 unique boards, 123 shipped, 3 held',
  ART_BOARDS.length === 126 && ART_BOARDS_META.sheetsShipped === 123 && ART_BOARDS_META.sheetsHeld === 3,
  JSON.stringify({ total: ART_BOARDS.length, shipped: ART_BOARDS_META.sheetsShipped, held: ART_BOARDS_META.sheetsHeld }));
check('every board id is unique',
  new Set(ART_BOARDS.map((b) => b.id)).size === ART_BOARDS.length);
check('every master sha is unique (the dedupe is real)',
  new Set(ART_BOARDS.map((b) => b.masterSha256)).size === ART_BOARDS.length);

let missing = [];
let wrongBytes = [];
let heldOnDisk = [];
for (const board of ART_BOARDS) {
  if (board.ship !== true) {
    for (const f of [board.sheetFile, board.thumbFile]) {
      if (f) {
        try { await readFile(path.join(DROP, f)); heldOnDisk.push(f); } catch { /* correct: absent */ }
      }
    }
    continue;
  }
  for (const [file, bytes] of [[board.sheetFile, board.sheetBytes], [board.thumbFile, board.thumbBytes]]) {
    try {
      const buf = await readFile(path.join(DROP, file));
      if (buf.length !== bytes) wrongBytes.push(`${file}: ${buf.length} != ${bytes}`);
    } catch {
      missing.push(file);
    }
  }
}
check('every shipped derivative and thumb is on disk', missing.length === 0, missing.slice(0, 4).join(' '));
check("the record's byte counts match the files", wrongBytes.length === 0, wrongBytes.slice(0, 4).join(' '));
check('the held boards were NOT copied into the client', heldOnDisk.length === 0, heldOnDisk.slice(0, 4).join(' '));

// ---- 2. the held three are the audit's three ------------------
const held = ART_BOARDS.filter((b) => b.ship !== true);
check("the held set is the audit's three plaque boards",
  held.length === 3 && HELD_PREFIXES.every((p) => held.some((b) => b.masterSha256.startsWith(p))),
  held.map((b) => b.masterSha256.slice(0, 8)).join(' '));
check('every held reason stands on its own and cites the documentary source',
  held.every((b) => typeof b.holdReason === 'string' && /WO10-STREET/.test(b.holdReason) && /Held/.test(b.holdReason)),
  held.map((b) => b.holdReason || 'none').join(' | '));
check('the drop is recorded as reference boards, not scene art',
  /reference/.test(ART_BOARDS_META.sceneArt) && ART_BOARDS_META.mastersShipped === false,
  ART_BOARDS_META.sceneArt);

// ---- 3. the surface is reachable by ordinary navigation -------
await pump(30);
for (let i = 0; i < 6 && game.state !== 'play'; i += 1) await press('Space', ' ');
check('the loop reaches play', game.state === 'play', `state=${game.state}`);
await press('Escape', 'Escape');
check('Esc pauses and opens the pause surface',
  game.paused === true && UI.getMenu() === 'pause',
  `paused=${game.paused} menu=${JSON.stringify(UI.getMenu())}`);
// Walk the cursor to the ART DESK row (pause rows: resume, sound,
// volume, text, account, manuals, credits, art, journal).
// Walk by label, not by press count: the pause rows can grow and they
// page at large text scales, so counting presses pins the menu's
// length instead of the player's route.
async function walkTo(marker) {
  for (let i = 0; i < 24; i += 1) {
    drawnText.length = 0;
    await pump(2);
    if (drawnText.some((t) => t.startsWith('▶ ') && t.includes(marker))) return true;
    await tapDown('KeyS', 's');
  }
  return false;
}
check('the ART DESK row is reachable from the pause cursor', await walkTo('ART DESK'),
  `menu=${JSON.stringify(UI.getMenu())}`);
drawnText.length = 0;
await press('KeyE', 'e');
await pump(4);
check('the ART DESK row opens the wall', UI.getMenu() === 'art', `menu=${JSON.stringify(UI.getMenu())}`);
check('the wall renders its title', drawn().includes('ART DESK'));
check('the wall states its own extent',
  /123 boards hung/.test(drawn()) && /held/.test(drawn()),
  drawnText.filter((t) => /boards hung/.test(t)).join(' | '));
check('the wall lists boards by workflow and number',
  /board 0001/.test(drawn()) && /brand|exp0\d/.test(drawn()),
  drawnText.slice(0, 6).join(' | '));
check('the held rows are on the wall, not edited out',
  artDesk.rows().length === 126 && artDesk.rows().slice(-3).every((r) => r.held === true),
  `rows=${artDesk.rows().length}`);

// ---- 4. a board opens with its provenance ---------------------
drawnText.length = 0;
await press('KeyE', 'e');
await pump(4);
check('E opens the selected board', UI.getMenu() === 'board', `menu=${JSON.stringify(UI.getMenu())}`);
check('the board names its master archive and member',
  /master .*:: Gemini Image/.test(drawn()),
  drawnText.filter((t) => /master/.test(t)).join(' | ').slice(0, 160));
check('the board carries the master sha256', /sha256 [0-9a-f]{16}/.test(drawn()));
check('the board carries the derivative record', /derivative sheets\/weave-2026-12-.*\.webp/.test(drawn()),
  drawnText.filter((t) => /derivative/.test(t)).join(' | '));
await press('KeyE', 'e');
check('E walks back to the wall', UI.getMenu() === 'art', `menu=${JSON.stringify(UI.getMenu())}`);

// ---- the held board says why it is absent ---------------------
for (let i = 0; i < 200; i += 1) await tapDown('KeyS', 's');
drawnText.length = 0;
await press('KeyE', 'e');
await pump(4);
const heldLast = artDesk.rows()[artDesk.rows().length - 1].board;
check('a held board opens and shows its reason',
  UI.getMenu() === 'board' && /HELD/.test(drawn()) && drawn().includes(heldLast.holdReason.slice(0, 24)),
  drawnText.filter((t) => /HELD/.test(t)).join(' | ').slice(0, 200));
check('the held board says where its master lives', /master sha256 [0-9a-f]{16}/.test(drawn()));
check('a held board carries no installed file and requests no image',
  artDesk.held().every((b) => !b.sheetFile && !b.thumbFile
    && artDesk.image(b, 'sheet') === null && artDesk.image(b, 'thumb') === null),
  artDesk.held().map((b) => `${b.id}:${b.sheetFile || '-'}`).join(' '));

// ---- 5. images are optional: offline still renders the record --
FAIL_IMAGES = true;
artDesk.reset();
await press('KeyE', 'e');            // back to the wall
await pump(3);
for (let i = 0; i < 200; i += 1) await tapDown('KeyW', 'w');  // clamp to a shipped row
drawnText.length = 0;
await press('KeyE', 'e');
await pump(8);
check('with every image failing, the board still opens and says so',
  UI.getMenu() === 'board' && /plate has not arrived/.test(drawn()),
  `menu=${JSON.stringify(UI.getMenu())} · ${drawnText.filter((t) => /plate/.test(t)).join(' | ')}`);
check('the offline board keeps its full provenance',
  /master .*:: Gemini Image/.test(drawn()) && /sha256 [0-9a-f]{16}/.test(drawn())
  && /derivative sheets\/weave-2026-12-.*\.webp/.test(drawn()),
  drawnText.filter((t) => /master|derivative/.test(t)).join(' | ').slice(0, 200));
drawnText.length = 0;
await press('KeyE', 'e');
await pump(4);
check('the wall renders rows without any thumbs, and no broken text',
  UI.getMenu() === 'art' && /ART DESK/.test(drawn()) && /board 0001/.test(drawn())
  && !/undefined|NaN|\[object/.test(drawn()),
  drawnText.filter((t) => /undefined|NaN|\[object/.test(t)).join(' | ').slice(0, 160)
  || `menu=${JSON.stringify(UI.getMenu())}`);
check('the art desk reports its own state for the receipt',
  artDesk.status().installed === 123 && artDesk.status().held === 3,
  JSON.stringify(artDesk.status()));

console.log(`\n${total - failures}/${total} checks passed`);
process.exit(failures ? 1 : 0);
