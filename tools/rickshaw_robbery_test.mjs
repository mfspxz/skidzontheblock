// RICKSHAW ROBBERY — the story lead's gate (U-046/U-047 ride,
// Closure Lane A mission engine, the MOTUS pedicab).
//
// What this proves, in the order a player meets it:
//   1. the data is the data — both outcomes exist, each one
//      paid, each one's lines authored, and a branch with no
//      reward or a bogus name is refused rather than defaulted
//      (quests.js is the engine; no literal below);
//   2. the offer is GATED on the street, not in a menu — Wings
//      at the Rickshaw gate turns a stranger away until the
//      soup has been carried;
//   3. the mission runs on the WALKED world — no teleports:
//      hear Wings, find the cab by the Avella lip, pedal it
//      (the roster's pedicab, mounted through Player.mount) to
//      Eileen's corner, spend the fare slip, then choose;
//   4. BOTH doors are real and the second one is the touch
//      door — the keyboard takes the cab back (Digit1), the
//      kept branch is taken by walking up and TALKING to
//      Breeki, which is how a phone player decides anything;
//   5. the consequence pays ONCE, as receipts in a verified
//      chain (cash-handled + rep-grant + faction-adjust), never
//      as a hand-written dollar the way the soup's changeCash(20)
//      still is, and the two money systems never both pay;
//   6. the choice SURVIVES RELOAD — a fresh process on the
//      captured storage finds the cab re-parked where the
//      decision put it, the cast re-seated, the ledger holding
//      exactly one payout (the boot re-sync is observed:true and
//      pays nothing), and a torn save failing closed instead of
//      stranding the player mid-ride.
//
// Run: node tools/rickshaw_robbery_test.mjs
// Sub-modes (spawned by the runner, not for hand use unless
// debugging): --kept | --refresh:returned | --refresh:kept | --torn

import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const MODE = (process.argv[2] || 'returned').replace(/^--/, '');
const JOURNEY = MODE === 'kept' || MODE === 'refresh:kept' ? 'kept' : 'returned';
const FILE = process.argv[3] || join(tmpdir(), `rickshaw-${process.pid}-${MODE}.json`);
const EXPECT_CASH = Number(process.argv[4] || 0);
const JAM_KEY = 'skidz.jam.v1';
let tornSource;
const SRC = `mission:rickshaw_robbery:${MODE === 'kept' || MODE === 'refresh:kept' ? 'kept' : 'returned'}`;

// ---------- headless stubs (same shape as eileen_run_test) ----
const listeners = new Map();
function addListener(type, fn) {
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(fn);
}
function dispatch(type, ev) {
  for (const fn of [...(listeners.get(type) || [])]) fn(ev);
}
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
if (MODE.startsWith('refresh') || MODE === 'torn') {
  const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  if (MODE === 'torn') {
    // A jam slice whose terminal phase and recorded choice
    // disagree: the record the v19 guards were built for.
    const jam = JSON.parse(raw[JAM_KEY]);
    tornSource = 'mission:rickshaw_robbery:' + jam.data.rickChoice;
    jam.data.rick = 'returned';
    jam.data.rickChoice = 'kept';
    raw[JAM_KEY] = JSON.stringify(jam);
  }
  for (const [k, v] of Object.entries(raw)) storeMap.set(k, v);
}
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
  removeItem: (k) => storeMap.delete(k),
};
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'rickshaw-test', maxTouchPoints: 0 }, configurable: true });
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

// ---------- driver -------------------------------------------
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
const { createMissionBook, validateMissionData, MISSION_DEFS, MISSION_BOOK, QUEST_DIALS } = await import('../client/js/systems/quests.js');
await import('../client/js/main.js');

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
// The block has a night: a body walked long enough collapses and
// sleeps (main.js's survival gate refuses movement while it does).
// Ordinary play waits it out, so the walker does too, and the
// journey records how many nights it cost.
let nightsWalked = 0;
async function throughNight(cap = 60000) {
  let spent = 0;
  while ((Player.sleeping || Player.frozen || game()?.character?.alive === false) && spent < cap) {
    await pump(200); spent += 200;
  }
  if (spent) nightsWalked += 1;
  return spent;
}
// Feet move as the key says (player.js sets velocity from input),
// so an axis is pressed while it is off the mark by a few px.
function footCodes(dx, dy) {
  const out = [];
  if (dx > 6) out.push('KeyD'); else if (dx < -6) out.push('KeyA');
  if (dy > 6) out.push('KeyS'); else if (dy < -6) out.push('KeyW');
  return out;
}
// A ride is not a body on keys: player.js U-047 approaches the
// desired velocity with ONE acceleration budget shared by both
// axes, so a 35 px/s cross-drift left unpressed decays at well
// under a px/s per frame and the body orbits the mark forever.
// Pressing the dominant axis and pulsing the pedals (the previous
// walker) is what produced that orbit. So drive the ride the way a
// pedalist does: aim each axis at a speed the body can still shed
// before the mark (v = sqrt(2ad) off the ride's own roster accel),
// and press whichever key closes the gap between that speed and the
// velocity it actually has. Braking is a key press, not an absence.
function rideCodes(dx, dy) {
  const stats = Player.ride.stats;
  const out = [];
  for (const [dist, vel, over, under] of [[dx, Player.vx, 'KeyD', 'KeyA'], [dy, Player.vy, 'KeyS', 'KeyW']]) {
    const room = Math.sqrt(2 * stats.accelPxS2 * Math.abs(dist));
    const want = Math.sign(dist) * Math.min(stats.topSpeedPxS, room);
    const gap = want - vel;
    if (gap > 6) out.push(over); else if (gap < -6) out.push(under);
  }
  return out;
}
async function walkTo(tx, ty, { tol = 14, maxSteps = 9000 } = {}) {
  let stall = 0; let lastX = Player.x; let lastY = Player.y; let minDist = Infinity;
  for (let i = 0; i < maxSteps; i += 1) {
    // A body that died mid-walk stops reporting anything useful:
    // say so, with the cause, instead of grinding to a stall.
    if (game()?.state === 'dead') {
      setHeld([]);
      return { arrived: false, died: true, cause: String(game()?.lastDeathCause || 'unknown'), minDist, x: Math.round(Player.x), y: Math.round(Player.y) };
    }
    if (Player.sleeping || Player.frozen || game()?.character?.alive === false) {
      await throughNight();
      stall = 0; lastX = Player.x; lastY = Player.y;
      continue;
    }
    const dx = tx - Player.x; const dy = ty - Player.y;
    const d = Math.hypot(dx, dy);
    if (d < minDist) minDist = d;
    if (d <= tol) { setHeld([]); return { arrived: true, minDist }; }
    const codes = Player.ride ? rideCodes(dx, dy) : footCodes(dx, dy);
    setHeld(codes);
    await pump(3);
    if (process.env.RICK_TRACE) {
      console.log(`WALK to=${Math.round(tx)},${Math.round(ty)} d=${Math.round(d)} at=${Math.round(Player.x)},${Math.round(Player.y)} v=${Math.round(Player.vx)},${Math.round(Player.vy)} ride=${Player.ride ? Player.ride.id : 'foot'} in=${codes.join('+') || 'coast'}`);
    }
    if (Math.hypot(Player.x - lastX, Player.y - lastY) < 0.6) stall += 1; else stall = 0;
    if (process.env.RICK_TRACE && Player.ride && stall === 1) {
      // Something refused the step that the planner thought was
      // open. Print the ground the body is actually standing on.
      const tx0 = Math.floor(Player.x / TILE); const ty0 = Math.floor(Player.y / TILE);
      const rows = [];
      for (let ry = -2; ry <= 2; ry += 1) {
        let line = '';
        for (let rx = -4; rx <= 4; rx += 1) line += GameMap.isSolid(tx0 + rx, ty0 + ry) ? '#' : '.';
        rows.push(line);
      }
      console.log(`WEDGE at=${Math.round(Player.x)},${Math.round(Player.y)} tile=${tx0},${ty0}`
        + ` fits(+3)=${bodyFits(Player.x + 3, Player.y)}`
        + ` fits(+6)=${bodyFits(Player.x + 6, Player.y)}`
        + ` fitsHere=${bodyFits(Player.x, Player.y)}`
        + ` v=${Math.round(Player.vx)},${Math.round(Player.vy)}\n${rows.join('\n')}`);
    }
    lastX = Player.x; lastY = Player.y;
    // A ride nosed into a wall face stays there under a held key.
    // A player backs out and re-approaches on a shallower line, so
    // after a beat of no motion the walker reverses and tries again.
    if (Player.ride && stall > 8) {
      const back = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'KeyA' : 'KeyD') : (dy > 0 ? 'KeyW' : 'KeyS');
      setHeld([back]);
      await pump(8);
      setHeld([]);
      await pump(4);
      stall = 0; lastX = Player.x; lastY = Player.y;
    }
    if (stall > 60) { setHeld([]); return { arrived: false, stalled: true, minDist, x: Math.round(Player.x), y: Math.round(Player.y), v: [Math.round(Player.vx), Math.round(Player.vy)], gates: [Player.sleeping, Player.frozen, game()?.character?.alive, game()?.character?.downed], fits: [bodyFits(Player.x - 24, Player.y), bodyFits(Player.x + 24, Player.y), bodyFits(Player.x, Player.y - 24), bodyFits(Player.x, Player.y + 24)] } }
  }
  setHeld([]);
  return { arrived: false, timeout: true, minDist };
}
// A beat's lines are spoken one box at a time on their own
// timers; the player waits for the block to finish talking.
async function drainDialogue(maxFrames = 4000) {
  let quiet = 0; let spent = 0; let lines = 0; let last = null;
  while (quiet < 12 && spent < maxFrames) {
    if (Player.sleeping) { await throughNight(); continue; }
    await pump(10); spent += 10;
    const box = S().dialogue;
    if (box) { if (box.text !== last) lines += 1; last = box.text; quiet = 0; } else { last = null; quiet += 1; }
  }
  return { frames: spent, open: !!S().dialogue, lines };
}
// ---- the walker: a directed route, not a straight shove ----
// RUN-2026-002 learned this the hard way: an anchor the body
// fits on is not an anchor a walk can arrive at. Every leg
// below is planned with BFS over the player's OWN occupancy
// rule (v1.js bodyFitsAt: a 12x16 body box across Map.isSolid
// tiles), then driven key-by-key. An unplottable leg fails the
// gate, which is the honest verdict on a mission marker
// stranded in a wall face.
const TILE = GameMap.tileSize;
const WSTEP = 24;
function bodyFits(x, y) {
  const left = Math.floor((x - 6) / TILE), right = Math.floor((x + 6 - 0.0001) / TILE);
  const top = Math.floor((y - 8) / TILE), bottom = Math.floor((y + 8 - 0.0001) / TILE);
  for (let ty = top; ty <= bottom; ty += 1) for (let tx = left; tx <= right; tx += 1) {
    if (GameMap.isSolid(tx, ty)) return false;
  }
  return true;
}
function nearestOpenCell(x, y, rings = 24) {
  if (bodyFits(x, y)) return { x, y };
  for (let ring = 1; ring <= rings; ring += 1) {
    for (let a = 0; a < 8; a += 1) {
      const nx = x + Math.round(Math.cos(a * Math.PI / 4) * ring * WSTEP);
      const ny = y + Math.round(Math.sin(a * Math.PI / 4) * ring * WSTEP);
      if (bodyFits(nx, ny)) return { x: nx, y: ny };
    }
  }
  return null;
}
function clearLine(a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2));
  for (let i = 1; i <= n; i += 1) {
    const t = i / n;
    if (!bodyFits(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
  }
  return true;
}
// A coarse grid can step THROUGH a wall: both cell centres fit a
// 12x16 body while the span between them does not. Sampling cannot
// fix that exactly — a 6 px sample still misses the last 5 px of a
// wall face the box has to clear — and the grid only ever makes
// axis-aligned steps, so the swept rectangle IS the answer: the
// edge is passable iff no tile the box covers anywhere along it is
// solid.
function sweepFits(a, b) {
  const x0 = Math.min(a.x, b.x) - 6;
  const x1 = Math.max(a.x, b.x) + 6 - 0.0001;
  const y0 = Math.min(a.y, b.y) - 8;
  const y1 = Math.max(a.y, b.y) + 8 - 0.0001;
  for (let ty = Math.floor(y0 / TILE); ty <= Math.floor(y1 / TILE); ty += 1) {
    for (let tx = Math.floor(x0 / TILE); tx <= Math.floor(x1 / TILE); tx += 1) {
      if (GameMap.isSolid(tx, ty)) return false;
    }
  }
  return true;
}
function routeInBox(from, goal, pad) {
  const minX = Math.min(from.x, goal.x) - pad;
  const maxX = Math.max(from.x, goal.x) + pad;
  const minY = Math.min(from.y, goal.y) - pad;
  const maxY = Math.max(from.y, goal.y) + pad;
  const cols = Math.ceil((maxX - minX) / WSTEP) + 1;
  const rows = Math.ceil((maxY - minY) / WSTEP) + 1;
  const idx = (cx, cy) => cy * cols + cx;
  const wx = (cx) => minX + cx * WSTEP;
  const wy = (cy) => minY + cy * WSTEP;
  const open = new Uint8Array(cols * rows);
  for (let cy = 0; cy < rows; cy += 1) {
    for (let cx = 0; cx < cols; cx += 1) open[idx(cx, cy)] = bodyFits(wx(cx), wy(cy)) ? 1 : 0;
  }
  const sx = Math.round((from.x - minX) / WSTEP), sy = Math.round((from.y - minY) / WSTEP);
  const gx = Math.round((goal.x - minX) / WSTEP), gy = Math.round((goal.y - minY) / WSTEP);
  if (sx < 0 || sy < 0 || gx < 0 || gy < 0 || sx >= cols || sy >= rows || gx >= cols || gy >= rows) return null;
  if (!open[idx(sx, sy)] || !open[idx(gx, gy)]) return null;
  const start = idx(sx, sy), target = idx(gx, gy);
  const prev = new Int32Array(cols * rows).fill(-1);
  const seen = new Uint8Array(cols * rows);
  let frontier = [start];
  seen[start] = 1;
  let found = false;
  while (frontier.length && !found) {
    const next = [];
    for (const cell of frontier) {
      if (cell === target) { found = true; break; }
      const cx = cell % cols, cy = (cell - cx) / cols;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const n = idx(nx, ny);
        if (seen[n] || !open[n]) continue;
        if (!sweepFits({ x: wx(cx), y: wy(cy) }, { x: wx(nx), y: wy(ny) })) continue;
        seen[n] = 1; prev[n] = cell; next.push(n);
      }
    }
    frontier = next;
  }
  if (!found) return null;
  const raw = [];
  for (let cell = target; cell !== -1; cell = prev[cell]) {
    raw.push({ x: wx(cell % cols), y: wy((cell - (cell % cols)) / cols) });
  }
  raw.reverse();
  return raw;
}
function planRoute(from, to) {
  const goal = nearestOpenCell(to.x, to.y);
  if (!goal) return null;
  // A tight box around the two endpoints can cut the only
  // corridor between them — the block grid routes around
  // buildings, not through them — so widen the search before
  // declaring a seat unreachable.
  let raw = null;
  for (const pad of [320, 1600, 5000]) {
    raw = routeInBox(from, goal, pad);
    if (raw) break;
  }
  if (!raw) return null;
  // String-pull: keep a point only where the road bends, so the
  // walk follows one the way a person does.
  const path = [raw[0]];
  let at = 0;
  while (at < raw.length - 1) {
    let ahead = Math.min(raw.length - 1, at + 20);
    while (ahead > at + 1 && !clearLine(raw[at], raw[ahead])) ahead -= 1;
    path.push(raw[ahead]);
    at = ahead;
  }
  return path;
}
async function routeTo(x, y, { tol = 40, label = '' } = {}) {
  const path = planRoute({ x: Player.x, y: Player.y }, { x, y });
  if (!path) return { arrived: false, unplottable: true, label };
  for (let i = 1; i < path.length; i += 1) {
    const hop = path[i];
    // A hop is wherever the road bent, and the budget is the
    // body's own: the walker checks every 3 frames (50.1 ms), so
    // on foot that is ~9 px (180 px/s) and on the MOTUS ~3 px
    // while its 1.0 m/s^2 motor climbs to 147 px/s. A leg timed
    // for feet times out a ride — the ride's joke, not the
    // street's defect.
    const d = Math.hypot(hop.x - Player.x, hop.y - Player.y);
    const stats = Player.ride?.stats;
    const perIteration = stats ? stats.topSpeedPxS * 0.0501 * 0.45 : 9;
    const leg = await walkTo(hop.x, hop.y, { tol: WSTEP * 0.8, maxSteps: 30 + Math.ceil(d / perIteration) });
    if (!leg.arrived) return { arrived: false, ...leg, label, hops: path.length, hopIndex: i, hopDist: Math.round(d) };
  }
  // A ride rolls after the pedals stop; judge the leg from where
  // the body actually settles, not where the last key press left it.
  if (Player.ride) {
    for (let k = 0; k < 40 && Math.hypot(Player.vx, Player.vy) > 2; k += 1) await pump(2);
  }
  const d = Math.hypot(Player.x - x, Player.y - y);
  return { arrived: d <= tol, dist: Math.round(d), label, hops: path.length };
}
const S = () => V1.getDebugState().state;
const DS = () => V1.getDebugState();
const npc = (id) => DS().npcs.find((n) => n.id === id);
const game = () => window.__eastVanGame;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ledgerFor = (source) => {
  const g = game();
  return [...g.governor.receipts('account'), ...g.governor.receipts('life')]
    .filter((r) => r.data?.source === source);
};

await pump(30);

// ============ REFUSAL: the door, walked cold ==================
// Its own boot: the shortest honest walk from the spawn to the
// Rickshaw door is 734 m of street (the dataset's own coordinates),
// which a fresh body covers inside one day. The whole journey —
// errand, gate, cab, corner — does not fit in the same day on foot,
// so it is measured separately rather than by one impossible walk.
if (MODE === 'refusal') {
  const w = npc('wings');
  const leg = await routeTo(w.x, w.y, { tol: 40, label: 'spawn to the gate' });
  check('a cold-boot player reaches the Rickshaw door on foot', leg.arrived, JSON.stringify(leg));
  await drainDialogue(600);
  await press('KeyE', 'e');
  await pump(4);
  check('Wings turns a stranger away until the soup has been carried',
    /soup/i.test(String(S().dialogue?.text)) && S().rick === null
    && game().missions.active().every((m) => m.id !== 'rickshaw_robbery'),
    `line=${String(S().dialogue?.text).slice(0, 60)} rick=${S().rick}`);
  check('the refusal opens no ledger and spends nothing',
    S().mission === 'start' && S().cash === 40 && ledgerFor(SRC).length === 0,
    `mission=${S().mission} cash=${S().cash} receipts=${ledgerFor(SRC).length}`);
  console.log(`\n${total - failures}/${total} rickshaw refusal checks passed (nights=${nightsWalked})`);
  process.exit(failures ? 1 : 0);
}

// ============ ROUTES: the walkability probe, no frames spent ==
if (MODE === 'routes') {
  const ds = DS();
  const at = (who) => { Player.x = who.x; Player.y = who.y; };
  const legs = [
    ['spawn -> Rickshaw gate', ds.npcs.find((n) => n.id === 'wings')],
    ['gate -> Mira', ds.npcs.find((n) => n.id === 'mira')],
    ['Mira -> Eileen', ds.npcs.find((n) => n.id === 'eileen')],
    ['Eileen -> gate', ds.npcs.find((n) => n.id === 'wings')],
    ['gate -> the cab (Avella lip)', ds.motusCab],
    ['cab -> Eileen', ds.npcs.find((n) => n.id === 'eileen')],
  ];
  for (const [label, target] of legs) {
    const path = planRoute({ x: Player.x, y: Player.y }, { x: target.x, y: target.y });
    console.log(`${path ? 'PLOT' : 'DEAD'} ${label}: ${path ? `${path.length} hops` : 'unplottable'}`
      + ` (fits=${bodyFits(target.x, target.y)})`);
    if (!path) failures += 1;
    total += 1;
    if (target) at(target);
  }
  console.log(`\n${total - failures}/${total} rickshaw route legs plot`);
  process.exit(failures ? 1 : 0);
}

// ============ REFRESH: the save is the only witness ==========
if (MODE.startsWith('refresh')) {
  const ds = DS();
  const gate = ds.rickshaw?.gate;
  const seat = ds.motusCab;
  const breeki = npc('breeki');
  const eileen = npc('eileen');
  const choice = JOURNEY;
  check(`after reload the choice still stands (${choice})`,
    S().rick === choice && S().rickChoice === choice, `rick=${S().rick} rickChoice=${S().rickChoice}`);
  check('after reload the soup run still stands', S().mission === 'soup_done', `mission=${S().mission}`);
  check('after reload the fare slip stays spent', S().inventory.fare_slip === 0, `slip=${S().inventory.fare_slip}`);
  const ledger = ledgerFor(SRC);
  const cash = ledger.filter((r) => r.type === 'cash-handled');
  check('the reload never pays the mission twice', cash.length === 1,
    `${cash.length} cash-handled receipts for ${SRC}`);
  check('the boot re-sync records the completion as observed, not as a second payout',
    game().missions.completions().filter((c) => c.id === 'rickshaw_robbery').length === 1
    && game().missions.completions()[0]?.paidBy === 'observed-layer'
    && game().missions.completions()[0]?.outcome === choice,
    JSON.stringify(game().missions.completions().map((c) => [c.id, c.outcome, c.paidBy])));
  check('the purse still holds exactly the one payout', game().character.cash === EXPECT_CASH,
    `purse=${game().character.cash} expected=${EXPECT_CASH}`);
  check('the ledger chain still verifies after reload', game().governor.verifyChain().ok === true,
    JSON.stringify(game().governor.verifyChain()));
  if (choice === 'returned') {
    check('the cab is back on its chain at the gate', gate && seat && dist(gate, seat) <= 2,
      `cab ${Math.round(seat?.x)},${Math.round(seat?.y)} gate ${Math.round(gate?.x)},${Math.round(gate?.y)}`);
    check('Breeki works the gate now', breeki && dist(breeki, gate) <= 40,
      `breeki ${Math.round(breeki?.x)},${Math.round(breeki?.y)}`);
    check('the HUD reads the returned ending on a fresh boot',
      DS().hud === 'Cab home · your name is on the MOTUS board', `hud=${DS().hud}`);
  } else {
    const pender = GameMap.streets.find((s) => /pender/i.test(String(s.name)));
    const main = GameMap.crossStreets.find((s) => /^main street/i.test(String(s.name)));
    check('the cab works the Pender run at Main', pender && main && seat
      && Math.abs(seat.x - main.centerX) <= 40 && Math.abs(seat.y - (pender.centerY + 40)) <= 30,
      `cab ${Math.round(seat?.x)},${Math.round(seat?.y)} pender/main ${main?.centerX},${pender?.centerY}`);
    check('the cab is nowhere near the gate', gate && seat && dist(gate, seat) > 3000,
      `dist=${Math.round(gate && seat ? dist(gate, seat) : -1)}`);
    check('Breeki is back on Eileen\'s corner', breeki && eileen && dist(breeki, eileen) <= 60,
      `breeki ${Math.round(breeki?.x)},${Math.round(breeki?.y)} eileen ${Math.round(eileen?.x)},${Math.round(eileen?.y)}`);
  }
  console.log(`\n${total - failures}/${total} rickshaw reload checks passed (${choice})`);
  process.exit(failures ? 1 : 0);
}

// ============ TORN: a bad record degrades, it does not strand =
if (MODE === 'torn') {
  const ds = DS();
  check('a torn rickshaw record is refused whole', S().rick === null && S().rickChoice === null,
    `rick=${S().rick} rickChoice=${S().rickChoice}`);
  check('the refusal falls back to a fresh jam, not a corrupt one',
    S().mission === 'start' && S().cash === 40 && S().inventory.fare_slip === 0,
    `mission=${S().mission} cash=${S().cash} slip=${S().inventory.fare_slip}`);
  check('the ledger is NOT eaten by a bad jam save',
    game().governor.verifyChain().ok === true && ledgerFor(tornSource).filter(r => r.type === 'cash-handled').length === 1,
    `verify=${JSON.stringify(game().governor.verifyChain())} receipts=${ledgerFor(tornSource).length}`);
  check('the cab still sits on real ground for a fresh player', ds.motusCab
    && Number.isFinite(ds.motusCab.x) && Number.isFinite(ds.motusCab.y),
    JSON.stringify(ds.motusCab && { x: ds.motusCab.x, y: ds.motusCab.y }));
  console.log(`\n${total - failures}/${total} rickshaw torn-save checks passed`);
  process.exit(failures ? 1 : 0);
}

// ============ THE JOURNEYS ===================================
const rick = MISSION_DEFS.find((m) => m.id === 'rickshaw_robbery');

// ---- the data layer, before the world is trusted with it ----
check('the story lead ships as data, with its authorship recorded',
  !!rick && rick.kind === 'trike' && rick.objectives.length === 4
  && /AUTHORSHIP NOTE/.test(String(MISSION_BOOK.source)),
  `rick=${!!rick} source=${String(MISSION_BOOK.source).slice(0, 40)}`);
check('both authored missions validate and the new one carries two outcomes',
  validateMissionData(MISSION_BOOK).ok === true
  && Object.keys(rick.objectives[3].outcomes).join(',') === 'returned,kept',
  JSON.stringify(validateMissionData(MISSION_BOOK)));

{
  const paid = [];
  const book = createMissionBook({ onReward: (r) => paid.push(r) });
  const inv = {};
  book.start('rickshaw_robbery');
  const noOutcome = book.advance('rickshaw_robbery', 'the_choice', { inventory: inv, outcome: undefined }, {});
  check('an objective that starts the book is refused until its turn',
    noOutcome.ok === false && noOutcome.code === 'wrong-objective' && noOutcome.expected === 'hear_the_word',
    JSON.stringify(noOutcome));
  book.advance('rickshaw_robbery', 'hear_the_word', { inventory: inv }, {});
  check('the fare slip is granted by the data, into the host inventory', inv.fare_slip === 1, JSON.stringify(inv));
  book.advance('rickshaw_robbery', 'find_the_cab', { inventory: inv }, {});
  // Refused against the objective that is actually current and
  // actually gated, so the code under test is reachable and the
  // slip proves nothing was spent on the way out.
  const badCtx = book.advance('rickshaw_robbery', 'run_the_fare', { inventory: inv, ride: 'pedicab', recipient: 'nobody' }, {});
  check('a context the world does not satisfy is refused before anything is spent',
    badCtx.ok === false && badCtx.code === 'context-mismatch' && badCtx.key === 'recipient' && inv.fare_slip === 1,
    JSON.stringify(badCtx));
  const wrongOrder = book.advance('rickshaw_robbery', 'the_choice', { inventory: inv, outcome: 'kept' }, {});
  check('the choice cannot be jumped to', wrongOrder.ok === false && wrongOrder.code === 'wrong-objective',
    JSON.stringify(wrongOrder));
  const noRide = book.advance('rickshaw_robbery', 'run_the_fare', { inventory: inv, recipient: 'eileen' }, {});
  check('the fare leg needs the ride: no pedicab, no delivery',
    noRide.ok === false && noRide.code === 'context-mismatch' && noRide.key === 'ride' && inv.fare_slip === 1,
    JSON.stringify(noRide));
  book.advance('rickshaw_robbery', 'run_the_fare', { inventory: inv, ride: 'pedicab', recipient: 'eileen' }, {});
  check('the fare slip is consumed by the leg that spends it, once', inv.fare_slip === 0, JSON.stringify(inv));
  const silent = book.advance('rickshaw_robbery', 'the_choice', { inventory: inv }, {});
  check('a choice that is not said out loud is refused, not defaulted',
    silent.ok === false && silent.code === 'outcome-required'
    && silent.allowed.join(',') === 'returned,kept' && paid.length === 0,
    JSON.stringify(silent));
  const bogus = book.advance('rickshaw_robbery', 'the_choice', { inventory: inv, outcome: 'sell_the_cab' }, {});
  check('an outcome the data does not author is refused, not invented',
    bogus.ok === false && bogus.code === 'unknown-outcome' && paid.length === 0,
    JSON.stringify(bogus));
  check('the mission is still open while its choice is refused',
    book.active().length === 1 && book.completions().length === 0);
  const done = book.advance('rickshaw_robbery', 'the_choice', { inventory: inv, outcome: 'returned' }, {});
  check('the branch pays the branch, from the data',
    done.ok === true && done.completed.reward.cash === rick.reward_by_choice.returned.cash
    && paid.length === 1 && paid[0].reward.cash === 45
    && paid[0].record.outcome === 'returned',
    JSON.stringify({ done: done.completed?.reward, paid }));
  check('the branch that returns the cab lifts the meter the block cares about',
    done.completed.reward.factionAdjust.faction === 'OUTREACH'
    && done.completed.reward.factionAdjust.delta === 12
    && Number.isInteger(done.completed.reward.rep) && done.completed.reward.rep > 0,
    JSON.stringify(done.completed.reward));
  check('the returned branch speaks its own lines, not the mission default',
    done.events.filter((e) => e.type === 'dialogue').map((e) => e.text).join('|')
    === rick.objectives[3].outcomes.returned.dialogue.join('|'),
    JSON.stringify(done.events.filter((e) => e.type === 'dialogue').map((e) => e.text)));

  // A data bug is caught at load, in the shape the loader sees.
  const broken = JSON.parse(JSON.stringify(MISSION_BOOK));
  delete broken.missions.find((m) => m.id === 'rickshaw_robbery').reward_by_choice.kept;
  broken.missions.find((m) => m.id === 'rickshaw_robbery').reward_by_choice.returned.factionAdjust.faction = 'MOB';
  const brokenCheck = validateMissionData(broken);
  check('a branch with no reward, or a meter the ledger does not know, fails at load',
    brokenCheck.ok === false
    && brokenCheck.errors.some((e) => /reward_by_choice/.test(e))
    && brokenCheck.errors.some((e) => /faction/.test(e)),
    JSON.stringify(brokenCheck.errors));
}

// ---- the world ----
const ds0 = DS();
const rickshaw = ds0.rickshaw;
const cab = ds0.motusCab;
const mira = npc('mira');
const eileen = npc('eileen');
const wings = npc('wings');
check('the block has a MOTUS cab on the street and a man missing it',
  !!rickshaw && !!cab && cab.id === 'pedicab' && !!wings,
  `rickshaw=${!!rickshaw} cab=${!!cab} wings=${!!wings}`);
check('the cab is put on ground the body fits on, and the gate is within talking order of it',
  rickshaw && dist(rickshaw.gate, rickshaw.lip) > 200 && dist(rickshaw.lip, cab) < 2,
  `gate->lip ${Math.round(rickshaw ? dist(rickshaw.gate, rickshaw.lip) : -1)}`);
check('the street cab carries the roster\'s pedicab number (4.6 m/s at 32 px/m)',
  !!cab && Math.abs(cab.speed - 4.6 * 32) <= 1, `speed=${cab?.speed}`);

// 1. the errand. (The pre-soup refusal is proven in its own cold-boot
// walk — MODE 'refusal' below — because 734 m of street from spawn is
// inside one day for a body and the whole journey is not.)
const legMira = await routeTo(mira.x, mira.y, { tol: 40, label: "spawn to Mira" });
check('walked from spawn to Mira', legMira.arrived, JSON.stringify(legMira));
await drainDialogue(2000);
await press('KeyE', 'e');
await pump(6);
check('the soup bowl is in hand', S().mission === 'deliver_soup' && S().inventory.soup === 1,
  `mission=${S().mission} soup=${S().inventory.soup}`);
const legEileen = await routeTo(eileen.x, eileen.y, { tol: 30, label: "Mira to Eileen" });
check('walked the Hastings approach to Eileen', legEileen.arrived, JSON.stringify(legEileen));
await drainDialogue(2000);
await press('KeyE', 'e');
await pump(6);
check('the soup is delivered, and the block now knows the name',
  S().mission === 'soup_done' && S().cash === 60, `mission=${S().mission} cash=${S().cash}`);
const jamCashAfterSoup = S().cash;
check('the HUD points the next action at the gate, not at a menu',
  /WINGS/.test(String(DS().hud)), `hud=${DS().hud}`);

// 3. the offer, taken.
const legWings2 = await routeTo(wings.x, wings.y, { tol: 40, label: "corner to the gate" });
check('walked east to the gate to hear the word', legWings2.arrived, JSON.stringify(legWings2));
await drainDialogue(2000);
const purseBefore = game().character.cash;
await press('KeyE', 'e');
await pump(6);
check('Wings makes the offer, the briefing lands in the journal, and the slip is granted',
  S().rick === 'cab' && game().missions.active().some((m) => m.id === 'rickshaw_robbery')
  && S().inventory.fare_slip === 1
  && game().journal.legit.some((l) => /fare slip/i.test(String(l))),
  `rick=${S().rick} slip=${S().inventory.fare_slip}`);
check('the line the player reads on the HUD IS the data file\'s objective prompt',
  DS().hud === rick.objectives[1].prompt, `hud=${DS().hud}`);
const words = await drainDialogue(6000);
check('Wings\' word is spoken in the box, every authored line of it',
  !words.open && words.lines >= rick.objectives[0].dialogue.length, JSON.stringify(words));

// 4. find the cab, by the Avella loading lip.
const legCab = await routeTo(cab.x, cab.y, { tol: 40, label: "gate to the cab" });
check('found the cab a storefront west of the Rickshaw door', legCab.arrived && S().rick === 'fare',
  `walk=${JSON.stringify(legCab)} rick=${S().rick}`);
await drainDialogue(4000);
check('the fare slip survives the walk to the cab', S().inventory.fare_slip === 1, `slip=${S().inventory.fare_slip}`);

// 5. pedal it. Mount through the same seam the roster sells.
await press('KeyE', 'e');
await pump(6);
check('the cab mounts from the roster (Player.mount, pedicab stats)',
  S().mounted === true && S().rideEntity === cab, `mounted=${S().mounted} entity=${S().rideEntity?.id}`);
const breekiSeat = npc('breeki');
check('the passenger is on the curb where the cab was', breekiSeat && dist(breekiSeat, cab) <= 60,
  `breeki ${Math.round(breekiSeat?.x)},${Math.round(breekiSeat?.y)} cab ${Math.round(cab.x)},${Math.round(cab.y)}`);
const legRun = await routeTo(eileen.x, eileen.y, { tol: WSTEP * 0.8, label: "cab to the corner" });
check('pedalled the cab back to Eileen on the corner',
  legRun.arrived && S().rick === 'choice', `walk=${JSON.stringify(legRun)} rick=${S().rick}`);
check('the fare pays in the world too: the slip is gone, the ride is not yet settled',
  S().inventory.fare_slip === 0 && S().rickChoice === null, `slip=${S().inventory.fare_slip}`);
await drainDialogue(4000);

// 6. the decision. Keyboard door in the returned run, the
// talk-to-him door (phone players have no number keys) in kept.
const purseMid = game().character.cash;
const { Dials } = await import('../client/js/systems/dials.js');
const { meterMin, meterMax } = Dials.get().factions;
// A meter can already be negative. Check the actual adjustment at
// settlement, before later street encounters can move it again.
let beforeMeters;
if (JOURNEY === 'returned') {
  beforeMeters = game().governor.totals().meters;
  await press('Digit1', '1');
  await pump(8);
} else {
  const b = npc('breeki');
  const legBreeki = await routeTo(b.x, b.y, { tol: 30, label: "to Breeki at the corner" });
  check('walked to Breeki at the corner to keep the cab', legBreeki.arrived, JSON.stringify(legBreeki));
  check('still straddling the cab when the block starts deciding', S().mounted === true,
    `mounted=${S().mounted}`);
  beforeMeters = game().governor.totals().meters;
  await press('KeyE', 'e');
  await pump(8);
  check('E reaches the man, not the bike: the deciding beat never steals the input',
    S().rickChoice === 'kept', `mounted=${S().mounted} choice=${S().rickChoice}`);
}
const want = JOURNEY === 'returned'
  ? { cash: rick.reward_by_choice.returned.cash, rep: rick.reward_by_choice.returned.rep, faction: 'OUTREACH', delta: 12 }
  : { cash: rick.reward_by_choice.kept.cash, rep: rick.reward_by_choice.kept.rep, faction: 'LAW', delta: 18 };
check(`the cab is settled (${JOURNEY})`,
  S().rickChoice === JOURNEY && S().rick === JOURNEY, `rick=${S().rick} choice=${S().rickChoice}`);
check('one consequence, collected once: the purse moved by the authored amount only',
  game().character.cash - purseMid === want.cash * QUEST_DIALS.rewardCentsPerDollar,
  `purse delta=${game().character.cash - purseMid} want=${want.cash * 100}`);
const receipts = ledgerFor(SRC);
const adjusted = receipts.find(r => r.type === 'faction-adjust')?.data.effects;
const targetMeter = Math.max(meterMin, Math.min(meterMax, beforeMeters[want.faction] + want.delta));
const actualMeter = game().governor.totals().meters[want.faction];
const byType = receipts.reduce((acc, r) => { acc[r.type] = (acc[r.type] || 0) + 1; return acc; }, {});
check('the payout is receipts in the ledger, one of each the data authored',
  byType['cash-handled'] === 1 && byType['rep-grant'] === 1 && byType['faction-adjust'] === 1,
  JSON.stringify({ byType, receipts: receipts.map((r) => r.type) }));
check('nothing else on the block pays for this ride',
  game().character.cash - purseBefore === want.cash * QUEST_DIALS.rewardCentsPerDollar,
  `purse before=${purseBefore} after=${game().character.cash}`);
check('the two money systems did not both pay: the jam purse is untouched by the ride',
  S().cash === jamCashAfterSoup, `jam cash=${S().cash} after soup=${jamCashAfterSoup}`);
check('the ledger chain verifies with the mission receipts in it',
  game().governor.verifyChain().ok === true, JSON.stringify(game().governor.verifyChain()));
check('the mission is closed in the book with its outcome',
  game().missions.active().every((m) => m.id !== 'rickshaw_robbery')
  && game().missions.completions().some((c) => c.id === 'rickshaw_robbery' && c.outcome === JOURNEY
    && c.paidBy === 'quest-engine'),
  JSON.stringify(game().missions.completions().map((c) => [c.id, c.outcome, c.paidBy])));
check('the ending the block remembers is the branch\'s own text',
  game().journal.legit.some((l) => String(l).includes(rick.objectives[3].outcomes[JOURNEY].complete_text)),
  String(game().journal.legit.slice(-3).join(' || ')).slice(0, 200));

// 7. the choice is visible on the street, not only in a field.
if (JOURNEY === 'returned') {
  check('the cab is back on its chain at the gate', dist(cab, rickshaw.gate) <= 2,
    `cab ${Math.round(cab.x)},${Math.round(cab.y)} gate ${Math.round(rickshaw.gate.x)},${Math.round(rickshaw.gate.y)}`);
  check('Breeki is employed at the gate (the punishment is a job)',
    dist(npc('breeki'), rickshaw.gate) <= 40, `breeki ${Math.round(npc('breeki').x)},${Math.round(npc('breeki').y)}`);
  check('the player was put off the cab by the settlement', S().mounted === false);
  await routeTo(wings.x, wings.y, { tol: 40 });
  await drainDialogue(2000);
  await press('KeyE', 'e');
  await pump(4);
  check('WINGS says the returned ending to your face',
    /board, chain, shift/i.test(String(S().dialogue?.text)), String(S().dialogue?.text).slice(0, 80));
  check('the outreach meter moved by the authored delta',
    adjusted?.length === 1 && adjusted[0].faction === want.faction && adjusted[0].delta === want.delta
    && actualMeter === targetMeter, JSON.stringify({ adjusted, beforeMeters, actualMeter, targetMeter }));
} else {
  const pender = GameMap.streets.find((s) => /pender/i.test(String(s.name)));
  const main = GameMap.crossStreets.find((s) => /^main street/i.test(String(s.name)));
  check('the cab works the Pender run at Main now',
    Math.abs(cab.x - main.centerX) <= 40 && Math.abs(cab.y - (pender.centerY + 40)) <= 30,
    `cab ${Math.round(cab.x)},${Math.round(cab.y)} want ${main.centerX},${pender.centerY + 40}`);
  check('Breeki is back on Eileen\'s corner with a route and no employer',
    dist(npc('breeki'), eileen) <= 60, `breeki ${Math.round(npc('breeki').x)},${Math.round(npc('breeki').y)}`);
  await routeTo(npc("breeki").x, npc("breeki").y, { tol: 30 });
  await drainDialogue(2000);
  await press('KeyE', 'e');
  await pump(4);
  check('BREEKI says the kept ending to your face', /PENDER RUN/i.test(String(S().dialogue?.text)),
    String(S().dialogue?.text).slice(0, 80));
  check('the LAW meter moved by the authored delta',
    adjusted?.length === 1 && adjusted[0].faction === want.faction && adjusted[0].delta === want.delta
    && actualMeter === targetMeter, JSON.stringify({ adjusted, beforeMeters, actualMeter, targetMeter }));
}

// 8. reload, in a fresh process, on the exact captured storage.
fs.writeFileSync(FILE, JSON.stringify(Object.fromEntries(storeMap), null, 1));
const refresh = spawnSync(process.execPath,
  [fileURLToPath(import.meta.url), `--refresh:${JOURNEY}`, FILE, String(game().character.cash)],
  { encoding: 'utf8', timeout: 300000 });
process.stdout.write(refresh.stdout || '');
check('a fresh boot on the captured save proves the choice survived reload',
  refresh.status === 0, `exit=${refresh.status} ${(refresh.stderr || '').slice(0, 300)}`);

const torn = spawnSync(process.execPath,
  [fileURLToPath(import.meta.url), '--torn', FILE],
  { encoding: 'utf8', timeout: 120000 });
process.stdout.write(torn.stdout || '');
check('a torn rickshaw save fails closed without eating the ledger',
  torn.status === 0, `exit=${torn.status} ${(torn.stderr || '').slice(0, 300)}`);

// 9. the other doors, each in its own clean process.
if (MODE === 'returned') {
  const refusal = spawnSync(process.execPath,
    [fileURLToPath(import.meta.url), '--refusal'],
    { encoding: 'utf8', timeout: 600000 });
  process.stdout.write(refusal.stdout || '');
  check('the pre-soup refusal is reachable on foot from a cold boot',
    refusal.status === 0, `exit=${refusal.status} ${(refusal.stderr || '').slice(0, 300)}`);
}
check('the journey stayed inside the body it started with',
  nightsWalked <= 2, `nights=${nightsWalked}`);
if (MODE === 'returned') {
  const kept = spawnSync(process.execPath,
    [fileURLToPath(import.meta.url), '--kept'],
    { encoding: 'utf8', timeout: 600000 });
  process.stdout.write(kept.stdout || '');
  check('the kept branch walks its own journey and reload',
    kept.status === 0, `exit=${kept.status} ${(kept.stderr || '').slice(0, 400)}`);
}

console.log(`\n${total - failures}/${total} rickshaw ${JOURNEY} checks passed`);
process.exit(failures ? 1 : 0);
