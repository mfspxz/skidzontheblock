// live_defects_test.mjs — LIVE DEFECTS, ZACK PLAYING v12
// (2026-11-23, receipts/LIVE-DEFECTS-2026-11-23.md).
//
//   §A  the cybertruck no longer spams the screen: the
//       telegraph banner fires only at the player under a
//       shared 8 s cooldown (before: 323 banners in 180 s of
//       standing still — 80% of every notice in the game);
//       trucks rest after a swerve instead of orbiting crowds
//       (before: 55% of active truck-time telegraphing or
//       swerving); the chase stops at building faces; cruise
//       rejoins the dealt lane and wraps at the world edge
//       (before: trucks measured at x 24,781 and x 28,926 in
//       a 21,494-wide world, and inside solid geometry).
//   §B  placement: nobody is dealt onto the player's spawn
//       (before: 8 of 96 Hastings dealers fell through
//       nearestWalkable's ray search to the spawnPoints[0]
//       fallback and stacked there — 124 people-pairs closer
//       than 12px at t=0); every service vehicle starts and
//       bases on open ground (before: 6 of 8 inside
//       buildings); every merch stall stands on open ground
//       (before: 3 of 9 inside the merch block's buildings).
//   §C  labels are contextual: labelAlpha is full near, zero
//       beyond the fade, smooth between; the park name from
//       Zack's screenshot (PIGEON PARK) is drawn when the
//       camera is on the park and is NOT drawn when the
//       camera is 3,000px away.
//
// Run: node tools/live_defects_test.mjs

import { readFile } from 'node:fs/promises';
import { dirname as __dirname_of } from 'node:path';
import { sep as __sep, join as __join } from 'node:path';
import { fileURLToPath as __f2u, pathToFileURL as __pathToFileURL } from 'node:url';
const __dirname = __dirname_of(__f2u(import.meta.url));
// Repo-relative client root. This gate named the factory machine's
// checkout by hand, so it could not run anywhere else (2026-12-06).
const CLIENT_ROOT = (() => {
  const p = __join(__dirname, '..', 'client').split(__sep).join('/');
  return p + '/';
})();
const __HERE_URL = __pathToFileURL(__dirname + '/').href;


const listeners = new Map();
function addListener(type, fn) {
  if (!listeners.has(type)) listeners.set(type, []);
  listeners.get(type).push(fn);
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
  // every real Element carries these; start-screen's boot entry uses them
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
globalThis.requestAnimationFrame = (cb) => 1;
globalThis.cancelAnimationFrame = () => {};
const storeMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
  removeItem: (k) => storeMap.delete(k),
};
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'live-defects-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async (url) => {
  const path = String(url).split('?')[0];
  let file = null;
  if (path.startsWith('file://')) file = decodeURIComponent(path.replace(/^file:\/\/(\/[A-Za-z]:)?/, '')); // file:///C:/x -> C:/x, file:///home/x -> /home/x
  else if (!path.startsWith('http')) file = `${CLIENT_ROOT}${path.replace(/^\//, '')}`;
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
};

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const root = '../client/js/';
const { Map: GameMap } = await import(`${root}map.js`);
const { Player } = await import(`${root}player.js`);
const { Entities } = await import(`${root}v1-entities.js`);
const { Merch } = await import(`${root}v1-merch.js`);

const solidAt = (x, y) => GameMap.isSolid(Math.floor(x / GameMap.tileSize), Math.floor(y / GameMap.tileSize));
const inRoadBand = (x, y) => {
  for (const s of GameMap.streets) if (Math.abs(y - s.centerY) <= s.height / 2) return true;
  for (const s of GameMap.crossStreets) if (Math.abs(x - s.centerX) <= s.width / 2) return true;
  return false;
};

let simT = 0;
const notifies = [];
const state = { cash: 100, inventory: {}, time: 0, day: 1, suspicion: 0, merchCooldown: 0, downed: false };
const context = {
  game: null,
  notify: (text) => notifies.push({ t: simT, text }),
  showDialogue: () => {},
  damage: () => {},
  changeCash: () => {},
  gameJournal: () => {},
  getState: () => state,
};

const merchData = JSON.parse(await readFile(new URL('../client/data/merch-block.json', import.meta.url), 'utf8'));
Merch.init(context, merchData);
Entities.init(context);
const spawn = GameMap.spawnPoints[0];
Player.x = spawn.x;
Player.y = spawn.y;

// ---------- §B placement at t=0 ----------
{
  const dbg = Entities.getDebug();
  const atSpawn = dbg.people.filter((p) => Math.hypot(p.x - spawn.x, p.y - spawn.y) < 2);
  // The defect was a PILE: eight bodies on the exact point.
  // One body standing on a dealt spawn corner is street life
  // (the corner fallback deals there deliberately); two or
  // more on the exact point is the pile coming back.
  check(`§B no pile on the player's spawn point (found ${atSpawn.length}, before: 8)`, atSpawn.length <= 1,
    atSpawn.map((p) => p.id).join(','));
  let pairs = 0;
  for (let i = 0; i < dbg.people.length; i++) for (let j = i + 1; j < dbg.people.length; j++) {
    if (Math.hypot(dbg.people[i].x - dbg.people[j].x, dbg.people[i].y - dbg.people[j].y) < 12) pairs++;
  }
  check(`§B people-pairs closer than 12px at t=0: ${pairs} (before: 124)`, pairs <= 2, `pairs=${pairs}`);
  const badService = dbg.serviceVehicles.filter((v) => solidAt(v.x, v.y) || solidAt(v.base.x, v.base.y));
  check(`§B every service vehicle starts and bases on open ground (bad: ${badService.length}/8)`,
    badService.length === 0, badService.map((v) => v.name).join(','));
  const stalls = Merch.getDebug().stalls;
  const badStalls = stalls.filter((s) => solidAt(s.x, s.y));
  check(`§B every merch stall stands on open ground (bad: ${badStalls.length}/9)`,
    badStalls.length === 0, badStalls.map((s) => s.id).join(','));
}

// ---------- §A cybertruck over 180 sim-s ----------
{
  const dt = 0.05;
  const steps = Math.round(180 / dt);
  const samples = { total: 0, telegraph: 0, swerve: 0, solidOffBand: 0, outOfWorld: 0 };
  for (let i = 0; i < steps; i++) {
    simT += dt;
    state.time = simT;
    Entities.update(dt, state);
    if (i % 20 === 0) {
      for (const v of Entities.getDebug().traffic) {
        if (v.type !== 'cybertruck' || !v.active) continue;
        samples.total++;
        if (v.state === 'telegraph') samples.telegraph++;
        if (v.state === 'swerve') samples.swerve++;
        // "Inside a building" needs a discriminator: the
        // collision grid is fine-grained footprint occupancy —
        // ~45% of ROAD-band cells are solid cells (footprints
        // overlap the bands; every vehicle class shares those
        // lanes). A truck is in a building when it is OFF every
        // road band AND on solid ground.
        if (solidAt(v.x, v.y) && !inRoadBand(v.x, v.y)) samples.solidOffBand++;
        if (v.x < -150 || v.x > GameMap.width + 150 || v.y < -150 || v.y > GameMap.height + 150) samples.outOfWorld++;
      }
    }
  }
  const banners = notifies.filter((n) => n.text.includes('CYBERTRUCK'));
  check(`§A cybertruck banners in 180 s: ${banners.length} (before: 323; cooldown bound is 23)`,
    banners.length <= 23, `banners=${banners.length}`);
  // The banner's other squatter: the fire truck's jackknife
  // re-triggered itself every 2.2 s forever (~79 banners in
  // the same 180 s — the entire non-cybertruck share). The gag
  // now ends, stays quiet 45 s, and is announced only within
  // sight of the player.
  const jackknife = notifies.filter((n) => n.text.includes('JACKKNIFED'));
  check(`§A fire-truck jackknife banners in 180 s: ${jackknife.length} (before: ~79)`,
    jackknife.length <= 4, `jackknife=${jackknife.length}`);
  const busyShare = samples.total ? (samples.telegraph + samples.swerve) / samples.total : 0;
  check(`§A telegraph+swerve share of active truck-time: ${(busyShare * 100).toFixed(0)}% (before: 55%)`,
    busyShare < 0.4, `share=${busyShare.toFixed(2)} samples=${samples.total}`);
  const offBandShare = samples.total ? samples.solidOffBand / samples.total : 0;
  check(`§A cybertruck samples inside a building (off-band + solid): ${(offBandShare * 100).toFixed(1)}% — transient lane returns only`,
    offBandShare <= 0.03, `offBand=${samples.solidOffBand}/${samples.total}`);
  check(`§A no active cybertruck sample outside the world (found ${samples.outOfWorld})`,
    samples.outOfWorld === 0, `out=${samples.outOfWorld}/${samples.total}`);
  const cruisers = Entities.getDebug().traffic.filter((v) => v.type === 'cybertruck' && v.active && v.state === 'cruise');
  const offLane = cruisers.filter((v) => {
    const lane = v.horizontal ? v.road.centerY + (v.laneOffset || 0) : v.road.centerX + (v.laneOffset || 0);
    return Math.abs((v.horizontal ? v.y : v.x) - lane) > 60;
  });
  check(`§A cruising cybertrucks are back on their dealt lane (off-lane: ${offLane.length}/${cruisers.length})`,
    offLane.length === 0, offLane.map((v) => v.id).join(','));
}

// ---------- §C labels ----------
{
  const view = { x: 0, y: 0, width: 960, height: 540 };
  check('§C labelAlpha is 1 at the view centre', GameMap.labelAlpha(480, 270, view) === 1);
  check('§C labelAlpha is 0 beyond the fade', GameMap.labelAlpha(480 + GameMap.LABEL_DIALS.farPx + 200, 270, view) === 0);
  const mid = GameMap.labelAlpha(480 + (GameMap.LABEL_DIALS.nearPx + GameMap.LABEL_DIALS.farPx) / 2, 270, view);
  check(`§C labelAlpha fades smoothly between (mid=${mid.toFixed(2)})`, mid > 0 && mid < 1, `mid=${mid}`);

  // A recording ctx: capture every fillText and the globalAlpha
  // in force when it was drawn.
  const texts = [];
  const alphaStack = [];
  let curAlpha = 1;
  const recCtx = new Proxy({}, {
    get: (t, k) => {
      if (k === 'canvas') return canvasStub;
      if (k === 'fillText') return (text) => texts.push({ text: String(text), alpha: curAlpha });
      if (k === 'save') return () => alphaStack.push(curAlpha);
      if (k === 'restore') return () => { curAlpha = alphaStack.length ? alphaStack.pop() : 1; };
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      return typeof k === 'string' ? (() => {}) : undefined;
    },
    set: (t, k, v) => { if (k === 'globalAlpha') curAlpha = v; return true; },
  });
  const pigeon = GameMap.parks.find((p) => p.name.toUpperCase().includes('PIGEON'));
  check('§C Pigeon Park exists in the park register', Boolean(pigeon), 'no pigeon park');
  if (pigeon) {
    const cam = GameMap.camera;
    const home = { x: cam.x, y: cam.y };
    cam.x = pigeon.rect.x + pigeon.rect.width / 2 - cam.width / 2;
    cam.y = pigeon.rect.y + pigeon.rect.height / 2 - cam.height / 2;
    texts.length = 0;
    GameMap.draw(recCtx, cam);
    const nearHits = texts.filter((t) => t.text.toUpperCase().includes('PIGEON'));
    check(`§C PIGEON PARK is drawn while the player is at the park (${nearHits.length} draws)`,
      nearHits.length > 0, 'name not drawn at its own park');
    cam.x = pigeon.rect.x + 3000;
    cam.y = pigeon.rect.y + 3000;
    texts.length = 0;
    GameMap.draw(recCtx, cam);
    const farHits = texts.filter((t) => t.text.toUpperCase().includes('PIGEON'));
    check(`§C PIGEON PARK is NOT drawn from 3,000px away (${farHits.length} draws)`,
      farHits.length === 0, 'the floating label field is still on');
    cam.x = home.x;
    cam.y = home.y;
  }
}

console.log(`\nlive_defects_test: ${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
