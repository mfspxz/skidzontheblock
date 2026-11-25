// RIDES PHYSICS (U-047, Closure Lane D) — the roster's
// numbers move the body through the loop's own movement
// code: Player.update on the real map, input driven
// through input.js's real key listeners, measured over a
// course on the Hastings centreline. The package's two
// pinned numbers are the proof: a wheelchair tops out at
// 0.5 m/s (16 px/s at the world's 32 px/m), a BMX at
// 10.5 m/s (336 px/s), and the BMX takes topSpeed/accel
// = 3.75 s to get there — acceleration is physics, not
// a snap. The jam bicycle rides at the roster's 11 m/s,
// never the old flat 310 px/s. Rain (U-050) slows wheeled rides by the
// derived factor and leaves crutches alone. Braking costs
// the same rate as acceleration. No rolls anywhere.
// Run: node tools/rides_physics_test.mjs

const listenerMap = new Map();
function addListener(type, fn) {
  if (!listenerMap.has(type)) listenerMap.set(type, new Set());
  listenerMap.get(type).add(fn);
}
function dispatch(type, ev) {
  for (const fn of [...(listenerMap.get(type) || [])]) fn(ev);
}
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {}, releasePointerCapture() {},
  clientWidth: 100, offsetWidth: 20,
});
const canvasStub = {
  width: 960, height: 540,
  getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }),
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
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
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const { Player } = await import('../client/js/player.js');
const { Map: GameMap } = await import('../client/js/map.js');
const { CONFIG } = await import('../client/js/config.js');
const { weatherFactorFor } = await import('../client/js/v1-rides.js');

const DT = 1 / 60;
const hastings = GameMap.streets[2];
const COURSE_Y = hastings.centerY;
// The measured course: the Hastings centreline east of
// the start is collision-clear for the full run of this
// suite at the 32 px/m frame (the BMX below covers
// ~2,730 px at full speed without a solid stopping it —
// the suite's own clean settles are the re-measurement).
// The course starts where the street is actually open.
const START_X = 13900;

function reset(rideId, weatherFactor = 1) {
  Player.dismount();
  Player.x = START_X;
  Player.y = COURSE_Y;
  Player.vx = 0;
  Player.vy = 0;
  Player.sleeping = false;
  Player.frozen = false;
  Player.rideWeatherFactor = weatherFactor;
  if (rideId) Player.mount(rideId);
}
function holdRight(seconds) {
  dispatch('keydown', { code: 'KeyD', repeat: false, preventDefault() {} });
  const steps = Math.round(seconds / DT);
  for (let i = 0; i < steps; i += 1) Player.update(DT);
  dispatch('keyup', { code: 'KeyD', preventDefault() {} });
}
const speed = () => Math.hypot(Player.vx, Player.vy);

// --- wheelchair: the pinned 0.5 m/s ----------------------
reset('wheelchair');
holdRight(10);
check('wheelchair settles at 0.5 m/s = 16 px/s (32 px/m)', Math.abs(speed() - 16) < 0.05, `speed=${speed()}`);
const chairDistance = Player.x - START_X;
check('wheelchair covers ~150 px in 10 s (1.25 s accel phase + cruise at 16 px/s)',
  chairDistance > 145 && chairDistance < 155, `distance=${chairDistance.toFixed(1)}`);

// --- BMX: the pinned 10.5 m/s, and it takes its time -----
reset('bmx');
dispatch('keydown', { code: 'KeyD', repeat: false, preventDefault() {} });
let timeToTop = null;
for (let i = 0; i < 600; i += 1) {
  Player.update(DT);
  if (timeToTop === null && speed() >= 335.9) timeToTop = (i + 1) * DT;
}
dispatch('keyup', { code: 'KeyD', preventDefault() {} });
check('BMX settles at 10.5 m/s = 336 px/s (32 px/m)', Math.abs(speed() - 336) < 0.1, `speed=${speed()}`);
check('BMX time-to-top is topSpeed/accel = 3.75 s (physics, not a snap)',
  timeToTop !== null && Math.abs(timeToTop - 10.5 / 2.8) < 0.05, `t=${timeToTop}`);
const bmxDistance = Player.x - START_X;
check('BMX covers >15x the wheelchair distance over the same 10 s',
  bmxDistance > chairDistance * 15, `bmx=${bmxDistance.toFixed(1)} chair=${chairDistance.toFixed(1)}`);

// --- braking costs the same rate --------------------------
dispatch('keydown', { code: 'KeyA', repeat: false, preventDefault() {} });
let brakeTime = null;
for (let i = 0; i < 600; i += 1) {
  Player.update(DT);
  // The stop is the frame vx crosses zero — at 32 px/m a
  // frame's accel step is ~1.49 px/s, so a |v| <= 0.1 test
  // can step clean over the crossing and never see it.
  if (brakeTime === null && Player.vx <= 0.05) brakeTime = (i + 1) * DT;
  if (brakeTime !== null) break;
}
dispatch('keyup', { code: 'KeyA', preventDefault() {} });
check('braking from full BMX speed takes the same ~3.75 s',
  brakeTime !== null && Math.abs(brakeTime - 10.5 / 2.8) < 0.35, `t=${brakeTime}`);

// --- the jam bicycle is the roster's bike -----------------
reset('bicycle');
holdRight(8);
check('bicycle settles at the roster 11 m/s = 352 px/s (32 px/m)', Math.abs(speed() - 352) < 0.1, `speed=${speed()}`);
check('bicycle does NOT ride at the old flat 310 px/s', Math.abs(speed() - 310) > 30, `speed=${speed()}`);

// --- weather (U-050): derived factor, wheeled only --------
reset('bmx', weatherFactorFor({ wheeled: true }, 1));
holdRight(10);
check('full measured rain slows the BMX to 336 x 0.65 = 218.4 px/s',
  Math.abs(speed() - 218.4) < 0.15, `speed=${speed()} factor=${weatherFactorFor({ wheeled: true }, 1)}`);
reset('crutches', weatherFactorFor({ wheeled: false }, 1));
holdRight(6);
check('crutches ignore the weather factor (not wheels): 0.4 m/s = 12.8 px/s',
  Math.abs(speed() - 12.8) < 0.05, `speed=${speed()}`);

// --- on foot: the shipped snap is untouched ---------------
reset(null);
holdRight(1);
check('on foot, velocity snaps to CONFIG.PLAYER.speed', Math.abs(speed() - CONFIG.PLAYER.speed) < 0.001,
  `speed=${speed()} config=${CONFIG.PLAYER.speed}`);

// --- the frozen gate ---------------------------------------
reset('bmx');
Player.frozen = true;
const fx = Player.x;
holdRight(2);
check('frozen body does not move and carries no velocity', Player.x === fx && speed() === 0,
  `x=${Player.x} speed=${speed()}`);
Player.frozen = false;

console.log(`\n${total - failures}/${total} rides physics checks passed`);
process.exit(failures ? 1 : 0);
