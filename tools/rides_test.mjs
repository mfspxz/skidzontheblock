// Headless acceptance test — U-046 RIDES ROSTER CORE
// DEFINITIONS (client/js/v1-rides.js + the Player seam
// in client/js/player.js). The package test: "Player
// can instantiate wheelchair and BMX from rides roster
// with correct speed/acceleration stats." Correct is
// pinned two ways: the roster's own numbers are the
// definition (wheelchair 0.5 m/s — the package's U-047
// number verbatim; BMX 10.5 m/s — re-derived from a
// real BMX's geared top, receipts/RIDES-CONSTANTS.md), stated here so the
// physics unit proves against this one table), and the
// px conversions derive from the world's single scale
// (DTES_DATA.meta.pixelsPerMeter, the constant map.js
// projects with). Physics itself is U-047's unit and
// is NOT asserted here. Run: node tools/rides_test.mjs
import { readFileSync } from 'node:fs';

// DOM stubs (the boot_test idiom): player.js pulls in
// input.js, which touches document at module level.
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
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'rides-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const { RIDE_ROSTER, rideById, createRide, PIXELS_PER_METER } = await import('../client/js/v1-rides.js');
const { DTES_DATA } = await import('../client/js/dtes-places.js');
const { Player, snapshotPlayerState } = await import('../client/js/player.js');

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// ---------- the roster ----------
console.log('roster');
ok(RIDE_ROSTER.length === 15, 'the roster carries the jam\'s fourteen rides plus the MOTUS pedicab');
ok(new Set(RIDE_ROSTER.map((r) => r.id)).size === 15, 'ride ids are unique');
ok(RIDE_ROSTER.map((r) => r.id).join(',') === 'wheelchair,electric-wheelchair,mobility-scooter,scooter,trick-scooter,pedicab,electric-scooter,bmx,bicycle,ebike,skateboard,eskate,crutches,dog-skate,rollerblades',
  'the roster ids are the jam roster\'s, in its order, with the pedicab seated in its ladder slot');
// The pedicab is the one roster ride v1-entities' dealt
// parking row does NOT carry (RIDE_SPECS is the ambient row's
// set, and the story lead's cab is placed by its own
// fit-tested anchor in v1.js, not dealt). Its number is the
// ladder's own claim: loaded and three-wheeled, it loses to a
// pushed board and beats a kick scooter.
ok(rideById('pedicab').topSpeedMps > rideById('trick-scooter').topSpeedMps
  && rideById('pedicab').topSpeedMps < rideById('skateboard').topSpeedMps,
  'the pedicab sits between a trick scooter and a skateboard — the loaded-tricycle ladder');
ok(RIDE_ROSTER.every((r) => Number.isFinite(r.topSpeedMps) && r.topSpeedMps > 0
  && Number.isFinite(r.accelMps2) && r.accelMps2 > 0),
  'every ride defines a finite, positive top speed and acceleration — no ride is a stub');
ok(Object.isFrozen(RIDE_ROSTER) && RIDE_ROSTER.every((r) => Object.isFrozen(r)),
  'the roster is frozen data — a definition, not a working copy');

// ---------- the package's numbers, at the definition ----------
console.log('package numbers');
ok(rideById('wheelchair').topSpeedMps === 0.5,
  'the wheelchair tops out at 0.5 m/s — the package\'s U-047 number, pinned at the roster');
ok(rideById('bmx').topSpeedMps === 10.5,
  'the BMX tops out at 10.5 m/s = 37.8 km/h — a real BMX\'s sprint top on one low gear (re-derived, receipts/RIDES-CONSTANTS.md)');
ok(rideById('wheelchair').accelMps2 === 0.4 && rideById('bmx').accelMps2 === 2.8,
  'acceleration is defined per ride, not implied (wheelchair 0.4 m/s², BMX 2.8 m/s²)');
ok(rideById('electric-wheelchair').topSpeedMps > rideById('wheelchair').topSpeedMps,
  'the scale is coherent: a powered chair outruns a manual one');
ok(rideById('crutches').topSpeedMps < rideById('wheelchair').topSpeedMps,
  'and crutches are the slowest definition on the table');

// ---------- the ladder, against the foot baseline ----------
console.log('ordering');
ok(rideById('skateboard').topSpeedMps < rideById('bmx').topSpeedMps,
  'skateboard < BMX: a pushed board tops out under a pedalled bike');
ok(rideById('bmx').topSpeedMps < rideById('bicycle').topSpeedMps
  && rideById('bicycle').topSpeedMps < rideById('ebike').topSpeedMps,
  'BMX < bicycle < e-bike: one low gear spins out first, gears go faster, the motor goes fastest');
ok(createRide('bmx').stats.topSpeedPxS > 180,
  'the inversion is dead: the BMX at 336 px/s outruns the player\'s 180 px/s foot sprint (CONFIG.PLAYER.speed)');
ok(RIDE_ROSTER.every((r) => {
  const inst = createRide(r.id);
  return inst.stats.topSpeedPxS === r.topSpeedMps * PIXELS_PER_METER
    && inst.stats.accelPxS2 === r.accelMps2 * PIXELS_PER_METER;
}), 'every instance conversion is its m/s value x the one world scale — no px constant lives in the roster');

// ---------- one scale ----------
console.log('scale');
ok(PIXELS_PER_METER === DTES_DATA.meta.pixelsPerMeter && PIXELS_PER_METER === 32,
  'the px scale is the world\'s own (DTES_DATA.meta.pixelsPerMeter = 32) — no second scale lives in the roster');

// ---------- instantiation ----------
console.log('instantiation');
{
  const chair = createRide('wheelchair');
  ok(chair && chair.id === 'wheelchair' && chair.name === 'Wheelchair',
    'createRide instantiates the wheelchair from the roster');
  ok(chair.stats.topSpeedMps === 0.5 && chair.stats.accelMps2 === 0.4
    && chair.stats.topSpeedPxS === 16 && chair.stats.accelPxS2 === 12.8,
    'the instance carries speed/acceleration in m/s AND their px conversions (0.5 m/s = 16 px/s at 32 px/m)');
  const bmx = createRide('bmx');
  ok(bmx.stats.topSpeedMps === 10.5 && bmx.stats.topSpeedPxS === 336,
    'the BMX instance: 10.5 m/s = 336 px/s at 32 px/m');
  const chair2 = createRide('wheelchair');
  ok(chair2 !== chair && chair2.stats !== chair.stats,
    'each instantiation is a fresh instance — two players never share a ride object');
  chair.stats.topSpeedMps = 99;
  ok(rideById('wheelchair').topSpeedMps === 0.5 && createRide('wheelchair').stats.topSpeedMps === 0.5,
    'mutating an instance never touches the roster or the next instantiation');
  ok(createRide('hoverboard') === null && rideById('hoverboard') === null,
    'an unknown ride instantiates nothing — refused, never invented');
}

// ---------- the Player seam (the package test) ----------
console.log('player seam');
{
  ok(Player.ride === null && Player.rideStats() === null, 'the player starts on foot');
  const mounted = Player.mount('wheelchair');
  ok(mounted.ok && Player.ride.id === 'wheelchair' && Player.rideStats().topSpeedMps === 0.5,
    'the package test: the Player instantiates the wheelchair from the roster, stats intact');
  const swapped = Player.mount('bmx');
  ok(swapped.ok && Player.ride.id === 'bmx' && Player.rideStats().topSpeedMps === 10.5
    && Player.rideStats().accelMps2 === 2.8,
    'the package test: the Player instantiates the BMX, 10.5 m/s with its acceleration');
  const refused = Player.mount('hoverboard');
  ok(!refused.ok && refused.reason === 'unknown-ride' && Player.ride.id === 'bmx',
    'an unknown ride is refused by name and the current ride is untouched');
  const instance = createRide('ebike');
  ok(Player.mount(instance).ok && Player.ride === instance,
    'mount also takes a roster instance directly (the vendor-bike shape)');
  const off = Player.dismount();
  ok(off.id === 'ebike' && Player.ride === null && Player.rideStats() === null,
    'dismount returns the ride and puts the player back on foot');
  const snap = snapshotPlayerState(Player);
  ok(Object.keys(snap).sort().join(',') === 'facing,inventory,position,status',
    'the U-022 state contract stays closed — the ride is a scene fact, not a saved status');
}

// ---------- source discipline ----------
console.log('source discipline');
{
  const src = readFileSync(new URL('../client/js/v1-rides.js', import.meta.url), 'utf8');
  ok(!/Math\.random|fetch\(|setInterval|setTimeout/.test(src),
    'no randomness, no network, no timers — a roster is a table (G2)');
}

console.log(`\nrides_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
