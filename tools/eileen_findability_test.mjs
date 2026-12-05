// THE FINDABILITY TEST (RUN-2026-002, v18) — the acceptance
// gate for the Eileen re-seat. tools/eileen_run_test.mjs
// walks the journey keyed on the NPCs' module coordinates;
// that is a developer's proof. This test plays like a
// person:
//
//   - Steering decisions use ONLY what a player perceives:
//     text the game draws on the canvas (interact prompts
//     and NPC name labels, captured here as fillText
//     records) and the street layout a player can see
//     (the Hastings and Main road bands, from the map's
//     street geometry — landmarks, not receipt data).
//   - Eileen's coordinates are never read. Her label's
//     drawn position may be steered toward once the label
//     is on screen — that is what eyes do. Her prompt,
//     when it appears, is what E is pressed on.
//   - State reads are used for ASSERTIONS only (cash, soup,
//     mission), the same reads the blind repeat recorded,
//     plus one safety read: whether a dialogue box is open
//     (visible on screen to any player) before pressing E
//     to talk, since E also advances dialogue.
//
// Journey: spawn -> Mira by her label -> the mission bowl ->
// east on the Hastings road -> south at Main, searching the
// corner's street lines the way a person does -> perceive
// EILEEN -> deliver -> exactly +$20, one bowl consumed,
// mission complete.
//
// Run: node tools/eileen_findability_test.mjs

import fs from 'node:fs';

const listeners = new Map();
function addListener(type, fn) {
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(fn);
}
function dispatch(type, ev) {
  for (const fn of [...(listeners.get(type) || [])]) fn(ev);
}
// The canvas records everything drawn as text, per frame —
// the player's eyes, as data.
let drawnText = [];
const gradStub = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (k === 'fillText') return (text, x, y) => { drawnText.push({ text: String(text), x, y }); };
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'findability-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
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

const { Player } = await import('../client/js/player.js');
const { V1 } = await import('../client/js/v1.js');
const { Map: GameMap } = await import('../client/js/map.js');
await import('../client/js/main.js');

let clock = 0;
async function pump(frames) {
  for (let i = 0; i < frames; i += 1) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    clock += 16.7;
    drawnText = [];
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
const held = new Set();
function setHeld(codes) {
  for (const c of [...held]) if (!codes.includes(c)) {
    dispatch('keyup', { code: c, key: c, repeat: false, preventDefault() {} });
    held.delete(c);
  }
  for (const c of codes) if (!held.has(c)) {
    dispatch('keydown', { code: c, key: c, repeat: false, preventDefault() {} });
    held.add(c);
  }
}

// ---------- perception ------------------------------------
// What the player can see right now: the latest frame's
// drawn text. A label counts as seen when it is drawn
// inside the view box around the player (the camera's
// 960x540 window); a prompt counts when its text is drawn
// at all (the prompt box is always on screen).
function perceive() {
  const view = { x0: Player.x - 480, x1: Player.x + 480, y0: Player.y - 270, y1: Player.y + 270 };
  const labels = drawnText.filter((d) => d.x >= view.x0 && d.x <= view.x1 && d.y >= view.y0 && d.y <= view.y1);
  const prompt = drawnText.find((d) => /talk to|buy soup|Nothing here/.test(d.text));
  return { labels, promptText: prompt ? prompt.text : '' };
}
function seenLabel(name) {
  return perceive().labels.find((d) => d.text === name) || null;
}
function promptMentions(name) {
  return perceive().promptText.includes(`talk to ${name}`);
}

// Steer toward a point with ordinary keys, in bursts,
// watching perception as we go. Stops early when stopWhen()
// perceives what we are looking for.
async function walkToward(tx, ty, { tol = 16, maxBursts = 2600, sprint = true, stopWhen = null } = {}) {
  let stall = 0; let lastX = Player.x; let lastY = Player.y;
  for (let i = 0; i < maxBursts; i += 1) {
    if (stopWhen && stopWhen()) { setHeld([]); return { arrived: false, stopped: true }; }
    const dx = tx - Player.x; const dy = ty - Player.y;
    if (Math.hypot(dx, dy) <= tol) { setHeld([]); return { arrived: true }; }
    const codes = [];
    if (dx > 6) codes.push('KeyD'); else if (dx < -6) codes.push('KeyA');
    if (dy > 6) codes.push('KeyS'); else if (dy < -6) codes.push('KeyW');
    if (sprint) codes.push('ShiftLeft');
    setHeld(codes);
    await pump(6);
    if (Math.hypot(Player.x - lastX, Player.y - lastY) < 0.6) stall += 1; else stall = 0;
    lastX = Player.x; lastY = Player.y;
    if (stall > 60) { setHeld([]); return { arrived: false, stalled: true, x: Math.round(Player.x), y: Math.round(Player.y) }; }
  }
  setHeld([]);
  return { arrived: false, timeout: true };
}

const S = () => V1.getDebugState().state;
async function clearDialogue() {
  for (let i = 0; i < 8 && S().dialogue; i += 1) {
    await press('KeyE', 'e');
    await pump(3);
  }
}

await pump(30);
check('boots to a fresh jam (cash 40, mission start)', S().cash === 40 && S().mission === 'start',
  `cash=${S().cash} mission=${S().mission}`);

// ---- Leg 1: Mira, found by her label ----------------------
let miraLabel = null;
for (let i = 0; i < 40 && !miraLabel; i += 1) { await pump(5); miraLabel = seenLabel('MIRA'); }
check('MIRA label is visible from spawn', !!miraLabel);
if (miraLabel) {
  await walkToward(miraLabel.x, miraLabel.y + 50, { tol: 30, sprint: false, stopWhen: () => promptMentions('MIRA') });
}
check('the MIRA prompt fires on approach', promptMentions('MIRA'), `prompt="${perceive().promptText}"`);
await press('KeyE', 'e');
await pump(10);
check('Mira hands over the mission bowl', S().mission === 'deliver_soup' && S().inventory.soup === 1 && S().cash === 40,
  `mission=${S().mission} soup=${S().inventory.soup} cash=${S().cash}`);
await clearDialogue();
// A spare bowl, bought the way the prompt at Mira's feet
// advertises (Space): the road east has a street sweeper
// on it whose confiscation is a named, noticed hazard
// ("STREET SWEEPER confiscated one soup. Municipal
// convenience." — observed in this harness on the road at
// x~142k). A courier who has watched it happen carries a
// spare; the delivery below is still exactly one bowl for
// exactly $20.
await press('Space', ' ');
await pump(5);
check('a spare bowl bought at Mira for $3', S().inventory.soup === 2 && S().cash === 37,
  `soup=${S().inventory.soup} cash=${S().cash}`);

// ---- Leg 2: east on the Hastings road (a visible street) --
// The south half of the road band, not the centreline: two
// city trucks (STREET SWEEPER, WHITE CITY ENGINEERING)
// patrol the centre lanes and confiscate a carried item on
// contact — a named, noticed hazard, observed in this
// harness taking one bowl each at the centreline. Both
// prior successful journeys (the developer gate, the
// dogfood run) travelled this lane and kept their bowls.
const hastings = GameMap.streets.find((s) => /hastings/i.test(s.name));
const mainSt = GameMap.crossStreets.find((s) => /main/i.test(s.name));
const roadY = hastings.y + hastings.height - 90;
const toRoad = await walkToward(Player.x + 40, roadY, { tol: 24 });
check('stepped onto the Hastings road', toRoad.arrived, JSON.stringify(toRoad));
const east = await walkToward(mainSt.x - 30, roadY, { tol: 30, maxBursts: 6000 });
check('travelled east on Hastings to the Main crossing', east.arrived, JSON.stringify(east));

// ---- Leg 3: search the corner like a person ---------------
// The corner's own lines, in the order a person tries them:
// down Main's roadway (the west sidewalk line is walled by
// the building face at the road's south edge — the blind
// player's Hastings lesson was that the road is the way
// through), back up the east lane, west along the Hastings
// south sidewalk, and the Main west sidewalk last. The
// whole search watches for Eileen's label or prompt; the
// moment either is perceived, the search ends.
const CY = hastings.centerY;
const searchLines = [
  { x: mainSt.x + 40, y: CY + 650, name: 'Main road west lane, southbound' },
  { x: mainSt.x + mainSt.width - 40, y: CY - 40, name: 'Main road east lane, back north' },
  { x: mainSt.x - 650, y: hastings.y + hastings.height + 24, name: 'Hastings south sidewalk, westbound' },
  { x: mainSt.x - 20, y: CY + 650, name: 'Main west sidewalk, southbound' },
];
let perceived = null;
for (const line of searchLines) {
  const r = await walkToward(line.x, line.y, {
    tol: 26, maxBursts: 3000,
    stopWhen: () => {
      if (promptMentions('EILEEN')) { perceived = { via: `prompt on ${line.name}` }; return true; }
      const lab = seenLabel('EILEEN');
      if (lab) { perceived = { via: `label on ${line.name}`, label: lab }; return true; }
      return false;
    },
  });
  if (perceived) break;
  if (r.stalled) console.log(`  (search line "${line.name}" stalled at ${r.x},${r.y} — a person would route around; continuing)`);
}
check('Eileen was PERCEIVED during an ordinary corner search', !!perceived, 'no label, no prompt on any search line');
if (perceived) console.log(`  perceived via ${perceived.via} at player (${Math.round(Player.x)}, ${Math.round(Player.y)})`);

// ---- Leg 4: go to her and deliver --------------------------
if (perceived && !promptMentions('EILEEN')) {
  // Go to her the way a person does when a label is visible
  // but the direct line is a building face: step to the
  // street beside the label (the label's own height, on
  // Main's roadway) — her prompt answers from there. If the
  // road point somehow does not raise the prompt, close on
  // the label itself.
  const lab0 = perceived.label || seenLabel('EILEEN');
  if (lab0) {
    await walkToward(mainSt.x + 40, lab0.y + 50, {
      tol: 24, maxBursts: 900, sprint: false,
      stopWhen: () => promptMentions('EILEEN'),
    });
  }
  for (let i = 0; i < 120 && !promptMentions('EILEEN'); i += 1) {
    const lab = seenLabel('EILEEN');
    if (!lab) break;
    await walkToward(lab.x, lab.y + 50, { tol: 20, maxBursts: 40, sprint: false, stopWhen: () => promptMentions('EILEEN') });
  }
}
check('the EILEEN prompt fires in range', promptMentions('EILEEN'), `prompt="${perceive().promptText}"`);
await clearDialogue();
const cashBefore = S().cash; const soupBefore = S().inventory.soup;
await press('KeyE', 'e');
await pump(8);
check('one bowl delivered, one payout: +$20 exactly',
  S().cash === cashBefore + 20 && S().inventory.soup === soupBefore - 1 && S().mission === 'soup_done',
  `cash ${cashBefore}->${S().cash} soup ${soupBefore}->${S().inventory.soup} mission=${S().mission}`);

console.log(`\n${total - failures}/${total} findability checks passed`);
process.exit(failures ? 1 : 0);
