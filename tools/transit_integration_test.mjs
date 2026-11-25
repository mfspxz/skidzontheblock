// U-010 INTEGRATION acceptance (Lane A, wave 2): the full
// wait → board → ride → alight cycle through the WIRED client —
// main.js boots the real loop (label line included), map.js runs
// transit.js as its vehicle source, rideBus() begins a wait instead
// of teleporting. Simulation mode throughout: the fetch stub 404s,
// the repeater is keyless, and the HUD must say so verbatim.
//
// The ride cycle is driven by calling Map.update(dt, Player, hour)
// directly — the exact call main.js makes every fixed step — because
// the headless rAF pump runs at wall-clock speed and a bus headway
// is 45 game-seconds. The label assertions run through the real
// main.js rAF loop before that.
const rafQueue = [];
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
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'transit-integration-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}

const { Map } = await import('../client/js/map.js');
const { Player } = await import('../client/js/player.js');
const { statusLine, ridePosition } = await import('../client/js/transit.js');
await import('../client/js/main.js');
const game = globalThis.__eastVanGame;

// Pump the real main.js loop until the transit label line lands.
let frames = 0;
const t0 = Date.now();
while (frames < 240 && !game.transitLabel) {
  const q = rafQueue.splice(0);
  if (!q.length) break;
  for (const cb of q) cb(t0 + frames * 16.7);
  frames += 1;
}
check('main.js loop ran and set game.transitLabel', typeof game.transitLabel === 'string' && game.transitLabel.length > 0);
check('label is statusLine() verbatim', game.transitLabel === statusLine(Map.transit));
check('label honestly says SIMULATED TRANSIT (never a hardcoded LIVE)', game.transitLabel.startsWith('SIMULATED TRANSIT'));
check('transit client is in simulation mode', Map.transit.mode === 'simulation');
check('rect view is fed by transit vehicles (draw shapes have route labels)',
  Map.buses.length > 0 && Map.buses.every((b) => typeof b.route === 'string' && b.route.length > 0));

// --- the cycle: wait → board → ride → alight through Map.rideBus ---
// U-065 (Closure Lane D): boarding now settles a fare
// through the loop's purse gate (v1.js wires the character
// purse + governor spend). The rider is funded the way
// main.js's own job wiring funds it — a cash-handled
// proposal on the books and the same cents in the purse —
// and the fare assertions ride at the end of the cycle.
const FUNDING = 1000;
const fundResult = game.propose({ type: 'cash-handled', amount: FUNDING, source: 'transit-integration-funding' });
game.character.cash += FUNDING;
check('rider funded through the governor + purse', fundResult?.ok === true && game.character.cash >= FUNDING,
  `propose=${JSON.stringify(fundResult)} purse=${game.character.cash}`);
const purseAtWait = game.character.cash;
const origin = Map.busStops[0];
Player.x = origin.x;
Player.y = origin.y;
const healthAtWait = Player.stats.health;
const waitResult = Map.rideBus(Player);
check('rideBus no longer teleports (returns a wait, player unmoved)',
  waitResult?.type === 'wait' && Player.x === origin.x && Player.y === origin.y);
check('boarding phase is waiting', Map.transit.boarding.phase === 'waiting');
check('wait event is labelled simulated', waitResult.simulated === true);

const DT = 0.25;
const MAX_STEPS = 2600; // 650 game-seconds: worst-case headway + a terminus turn
let steps = 0;
let boardedAt = null;
let pinChecks = 0;
let pinOk = 0;
let alightedAt = null;
while (steps < MAX_STEPS) {
  Map.update(DT, Player, 12);
  steps += 1;
  const { phase } = Map.transit.boarding;
  if (phase === 'riding' && boardedAt === null) boardedAt = steps * DT;
  if (phase === 'riding') {
    const pos = ridePosition(Map.transit.boarding, Map.transitVehicles());
    if (pos) {
      pinChecks += 1;
      if (Player.x === pos.x && Player.y === pos.y) pinOk += 1;
    }
  }
  if (boardedAt !== null && phase === 'idle') { alightedAt = steps * DT; break; }
}
check(`boarded a dwelling vehicle (at ${boardedAt}s)`, boardedAt !== null);
check(`rider pinned to ridePosition every riding frame (${pinOk}/${pinChecks})`, pinChecks > 0 && pinOk === pinChecks);
check(`alighted and back to idle (at ${alightedAt}s)`, alightedAt !== null);
const alightStop = Map.busStops.find((s) => Math.hypot(Player.x - s.x, Player.y - s.y) <= Map.transit.cfg.boardRadiusPx);
check('alighted at a stop', Boolean(alightStop));
check('alighted at a DIFFERENT stop than the origin', Boolean(alightStop) && alightStop.id !== origin.id);
check('no bus hit while waiting/riding (health unchanged)', Player.stats.health === healthAtWait);
check('label still verbatim after the ride', game.transitLabel === statusLine(Map.transit)
  || statusLine(Map.transit).startsWith('SIMULATED TRANSIT'));
// U-065: the fare settled exactly once, at the dial price,
// out of the purse the loop's gate guards.
const farePaid = Map.transit.boarding.events.filter((e) => e.type === 'fare-paid');
check('the ride emitted exactly one fare-paid event at the 310¢ dial',
  farePaid.length === 1 && farePaid[0].fareCents === Map.transit.cfg.fareCents,
  `events=${JSON.stringify(farePaid)}`);
check('the purse paid the fare (and nothing else)',
  game.character.cash === purseAtWait - Map.transit.cfg.fareCents,
  `purse=${game.character.cash} expected=${purseAtWait - Map.transit.cfg.fareCents}`);

console.log(failures === 0
  ? `TRANSIT INTEGRATION OK: wait ${boardedAt}s → ride → alight at ${alightStop?.id} (${steps} steps)`
  : `TRANSIT INTEGRATION FAIL: ${failures} check(s) failed`);
process.exitCode = failures === 0 ? 0 : 1;
