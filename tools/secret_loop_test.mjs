// THE NIGHT DEPOT, REACHED IN THE SHIPPED LOOP
// (Closure Lane D, Unit 4) — v1-secret.js was a complete
// module with zero importers; its opening state is now
// proven reachable through the loop's own events, driven
// headlessly against the real main.js: the soup run pays
// Eileen's favor, a dug-up phone goes back to Devon
// instead of Mira's resale, Rita's messages get carried,
// Mira's stock gets counted, Brisket's ball comes back —
// and only then do the office, the phrase, Jo's
// invitation and the two knocks exist. The scene is then
// played to its choice and out through the credits.
// No qaSeed: every rung is a shipped event.
// Run: node tools/secret_loop_test.mjs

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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'secret-loop-test', maxTouchPoints: 0 }, configurable: true });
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
const { Secret } = await import('../client/js/v1-secret.js');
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
const npc = (id) => V1.getDebugState().npcs.find((n) => n.id === id);
async function talkTo(id) {
  const target = npc(id);
  Player.x = target.x;
  Player.y = target.y;
  await pump(2);
  await press('KeyE', 'e');
}
const secret = () => Secret.getState();
const loopState = () => V1.getDebugState().state;

await pump(30);
check('the loop booted; the secret starts untouched',
  secret().phase === 'free-roam' && Object.keys(secret().favors).length === 0);

// --- the ladder, rung by rung ------------------------------
await talkTo('mira');
check('Mira starts the soup run', loopState().mission === 'deliver_soup' && loopState().inventory.soup === 1,
  `mission=${loopState().mission}`);
await talkTo('eileen');
check('the soup delivery lands Eileen\'s favor (basement-chord clue with it)',
  loopState().mission === 'soup_done' && secret().favors['eileen-basement'] === true && secret().clues['basement-chord'] === true,
  JSON.stringify(secret().favors));

const dig = V1.getDebugState().digs.find((d) => d.reward === 'phone');
Player.x = dig.x;
Player.y = dig.y;
await pump(2);
await press('Space', ' ');
check('digging turns up the fictional phone', loopState().inventory.phone === 1,
  `phone=${loopState().inventory.phone}`);
await talkTo('devon');
check('the phone goes back to Devon (favor + platform-phrase), not to resale',
  secret().favors['devon-phone'] === true && secret().clues['platform-phrase'] === true && loopState().inventory.phone === 0,
  JSON.stringify(secret().favors));
await talkTo('rita');
check('Rita hands over her messages', loopState().ritaMessages === true);
await talkTo('mira');
check('the messages reach Mira — Rita\'s favor lands',
  secret().favors['rita-messages'] === true && loopState().ritaMessages === false,
  JSON.stringify(secret().favors));
await talkTo('mira');
check('Mira\'s stock gets counted (receipt-door clue)',
  secret().favors['mira-stock'] === true && secret().clues['receipt-door'] === true,
  JSON.stringify(secret().favors));
check('all four relationships stand at the module\'s minimum of 2',
  Object.values(secret().relationships).every((v) => v >= 2), JSON.stringify(secret().relationships));

// Brisket: pick the ball up, throw it, wait for the return.
const { ball, dog } = V1.getDebugState();
Player.x = ball.x;
Player.y = ball.y;
await pump(2);
await press('KeyE', 'e');
check('the orange ball is picked up', loopState().hasBall === true);
await press('Space', ' ');
for (let i = 0; i < 90 && secret().dogTrust < 1; i += 1) await pump(10);
check('Brisket returns the ball — dog trust and the dog-tag-mark clue land',
  secret().dogTrust >= 1 && secret().clues['dog-tag-mark'] === true,
  `trust=${secret().dogTrust} clues=${JSON.stringify(secret().clues)}`);
void dog;

// --- the office, the phrase, the invitation ------------------
const office = secret().office;
Player.x = office.x + 40;
Player.y = office.y;
await pump(3);
check('walking up to the office discovers it', secret().officeDiscovered === true);
Player.x = office.x;
Player.y = office.y;
await pump(2);
await press('KeyE', 'e');
check('the clerk answers the phrase question', secret().phraseAsked === true,
  JSON.stringify(secret().eligibility));
check('the ladder is fully climbed — eligibility holds with nothing missing',
  secret().eligibility.eligible === true && secret().eligibility.missing.length === 0,
  JSON.stringify(secret().eligibility));
await talkTo('jo');
check('Jo hands over the invitation', secret().invitation === true);

// --- the opening state ----------------------------------------
Player.x = office.x;
Player.y = office.y;
await pump(2);
await press('KeyE', 'e');
check('TWO KNOCKS: the secret\'s opening state (arrival) is reached in the shipped loop',
  secret().phase === 'arrival' && secret().inScene === true, `phase=${secret().phase}`);
check('the arrival script opens on its first line',
  Array.isArray(secret().dialogue) && secret().dialogue[0] === 'EILEEN', JSON.stringify(secret().dialogue));

// --- play the scene out ----------------------------------------
for (let i = 0; i < 4; i += 1) await press('KeyE', 'e');
check('the arrival script advances to the host', secret().phase === 'host', `phase=${secret().phase}`);
for (let i = 0; i < 3; i += 1) await press('KeyE', 'e');
check('the host script advances to the choice', secret().phase === 'choice', `phase=${secret().phase}`);
await press('Digit1', '1');
check('choice 1 makes the keeper: credits roll, completed, the title lands',
  secret().phase === 'credits' && secret().completed === true && secret().title === 'Keeper of the Lost & Found' && secret().doorPin === true,
  `phase=${secret().phase} title=${secret().title}`);
await press('KeyE', 'e');
check('the credits finish back into free-roam, the completion kept',
  secret().phase === 'free-roam' && secret().completed === true, `phase=${secret().phase}`);

console.log(`\n${total - failures}/${total} secret loop checks passed`);
process.exit(failures ? 1 : 0);
