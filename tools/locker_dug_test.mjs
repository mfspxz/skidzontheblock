// U-040 acceptance: log off carrying cash, return to
// the dealt night's partition — dug for what the
// simulation took (every loss named), the survivors
// swept to the account's safe-cash vault, the whole
// event logged as sealed dug events in the economy
// book. The package's flat "70% randomized" is
// superseded by the chance doctrine: the away night
// is dealt and simulated by sleep.js's simulateNight,
// never rolled.
// Run: node tools/locker_dug_test.mjs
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
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'locker-dug-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const { sleepAndDug } = await import(new URL('../client/js/player.js', import.meta.url));
const { createAccount, createCharacter, lockerDeposit } = await import(new URL('../client/js/stain.js', import.meta.url));
const {
  createSpotRegistry, createSpot, placementFor, NIGHT_WEATHER,
} = await import(new URL('../client/js/sleep.js', import.meta.url));
const { Economy } = await import(new URL('../client/js/v1-economy.js', import.meta.url));

let pass = 0; let fail = 0;
function ok(cond, label) {
  if (cond) { pass += 1; console.log(`  ok ${label}`); } else { fail += 1; console.log(`FAIL ${label}`); }
}

// The spot registry and the hand-dealt Shovel night are
// sleep_test's proven fixtures: Shovel on the Hastings
// crawl finds a street sleeper at (33, 44) and digs.
const registry = createSpotRegistry([
  createSpot({ id: 'spot-shelter-bed', zone: 'core', x: 100, y: 50, tier: 'shelter', label: 'Shelter bed' }),
  createSpot({ id: 'spot-trike-cab', zone: 'core', x: 140, y: 120, tier: 'lockup', label: 'Trike cab' }),
  createSpot({ id: 'spot-couch', zone: 'core', x: 500, y: 46, tier: 'couch', label: 'Couch' }),
]);
const shovelNight = {
  seed: 1, weather: NIGHT_WEATHER.clear, sweep: null,
  roster: [{
    diggerId: 'digger-shovel', name: 'Shovel', routeId: 'route-hastings',
    windowStart: 0, windowEnd: 7, perception: 1.3, barrierBudgetMin: 120,
    searchRadiusPx: 95, speedPxPerHour: 230,
  }],
  bag: { rosterCards: 5, rosterDraws: 3, weatherCards: 7, sweepCards: 4 },
};
const quietNight = {
  seed: 3, weather: NIGHT_WEATHER.clear, sweep: null, roster: [],
  bag: { rosterCards: 5, rosterDraws: 3, weatherCards: 7, sweepCards: 4 },
};
function streetChar(cash) {
  const character = createCharacter('away');
  character.cash = cash; character.zone = 'core'; character.x = 33; character.y = 44;
  return character;
}
function streetPlacement(character) { return placementFor(character, registry); }

console.log('U-040 the package scenario, doctrine-shaped: $50 on hand, Shovel dealt onto the block');
{
  const account = createAccount(0);
  account.rep = 30;
  lockerDeposit(account, { item: 'spare-key', qty: 1 });
  const lockerBefore = JSON.stringify(account.locker);
  const stainsBefore = account.dreamStains.length;
  const character = streetChar(50);
  const p = sleepAndDug({ account, character, placement: streetPlacement(character), night: shovelNight });
  ok(p.cashBefore === 50 && p.dug === true && p.digs.length >= 1, 'the dealt night dug the logged-off sleeper');
  ok(p.digs[0].diggerId === 'digger-shovel' && p.digs[0].routeId === 'route-hastings'
    && typeof p.digs[0].hour === 'number' && p.digs[0].cause.includes('Shovel'),
  'the loss is traceable: digger, route, hour, cause (doctrine rule 5)');
  ok(p.stolen > 0 && p.stolen + p.swept === 50, 'the partition conserves: stolen + swept = the $50 carried');
  ok(p.stolen === 20 && p.swept === 30,
    'the dealt outcome is pinned, not rolled: Shovel\'s hour-0 dig takes $20 (fraction 0.4172 of the purse), $30 survives — the package\'s 70/30 is one roll outcome, not a rate');
  ok(character.cash === 0, 'the character returns with empty pockets');
  ok(account.safeCash === p.swept && p.safeCash === 30, 'the survivors sit in the account safe-cash vault');
  ok(JSON.stringify(account.locker) === lockerBefore, 'the locker (items) is untouched by the cash partition');
  ok(account.rep === 30, 'rep is untouched — the night took cash, nothing else');
  ok(account.dreamStains.length > stainsBefore, 'the dig left its bloodstain on the account (digSleeper, unchanged)');
}

console.log('U-040 a quiet dealt night loses nothing');
{
  const account = createAccount(0);
  const character = streetChar(50);
  const p = sleepAndDug({ account, character, placement: streetPlacement(character), night: quietNight });
  ok(p.stolen === 0 && p.dug === false && p.digs.length === 0, 'nobody dealt onto the block, nobody digs');
  ok(p.swept === 50 && account.safeCash === 50 && character.cash === 0,
    'everything survives into the vault — safety is the dealt night, not a percentage');
}

console.log('U-040 determinism: the same dealt night replays to the same partition');
{
  const run = () => {
    const account = createAccount(0);
    const character = streetChar(50);
    return sleepAndDug({ account, character, placement: streetPlacement(character), night: shovelNight });
  };
  const a = run(); const b = run();
  ok(a.stolen === b.stolen && a.swept === b.swept
    && JSON.stringify(a.digs) === JSON.stringify(b.digs),
  'same night + same spot = same partition, byte-identical digs');
}

console.log('U-040 the vault cannot be dug, and it accumulates');
{
  const account = createAccount(0);
  const c1 = streetChar(50);
  sleepAndDug({ account, character: c1, placement: streetPlacement(c1), night: shovelNight });
  const vaultAfterFirst = account.safeCash;
  const c2 = streetChar(0); // pockets empty; everything kept is in the vault
  const p2 = sleepAndDug({ account, character: c2, placement: streetPlacement(c2), night: shovelNight });
  ok(p2.stolen === 0 && p2.swept === 0 && account.safeCash === vaultAfterFirst,
    'a second Shovel night takes nothing: digs receive the character, never the account vault');
  const c3 = streetChar(30);
  const p3 = sleepAndDug({ account, character: c3, placement: streetPlacement(c3), night: quietNight });
  ok(p3.swept === 30 && account.safeCash === vaultAfterFirst + 30, 'later nights sweep into the same vault');
}

console.log('U-040 the economy book logs the event, hash-sealed');
{
  Economy.reset();
  const poolBefore = Economy.getState().cash;
  const account = createAccount(0);
  const character = streetChar(50);
  const p = sleepAndDug({
    account, character, placement: streetPlacement(character), night: shovelNight, economy: Economy,
  });
  const history = Economy.getHistory();
  const dugEntries = history.filter((e) => e.reason === 'dug');
  const sweepEntries = history.filter((e) => e.reason === 'safe-cash');
  ok(dugEntries.length === p.digs.length && dugEntries.length >= 1, 'one sealed dug entry per dig');
  ok(dugEntries[0].dug.diggerId === 'digger-shovel' && dugEntries[0].dug.routeId === 'route-hastings'
    && dugEntries[0].dug.stolen === p.stolen && dugEntries[0].dug.purseBefore === 50
    && dugEntries[0].dug.purseAfter === 50 - p.stolen,
  'the dug entry carries the partition figures: digger, route, haul, purse before/after');
  ok(sweepEntries.length === 1 && sweepEntries[0].dug.swept === p.swept
    && sweepEntries[0].dug.safeCashAfter === account.safeCash, 'the sweep is logged with the vault after');
  ok(dugEntries.every((e) => e.cashDelta === 0) && Economy.getState().cash === poolBefore,
    'dug events move nothing in the pool — the book speaks, the purse figures ride the sealed record');
  ok(Economy.verifyHistory().ok, 'the seal chain verifies over dug entries');
  const tampered = Economy.getHistory();
  const victim = tampered.find((e) => e.reason === 'dug');
  victim.dug.stolen += 1;
  const bad = Economy.verifyHistory(tampered);
  ok(!bad.ok && bad.code === 'seal-mismatch' && bad.failId === victim.id,
    'tamper with a dug figure and verifyHistory names the entry');
  const refused = Economy.recordDugEvent({});
  ok(!refused.ok && refused.code === 'invalid-dug-event', 'a dug event without a dug record is refused');
  const stripped = Economy.getHistory();
  delete stripped.find((e) => e.reason === 'safe-cash').seal;
  ok(Economy.verifyHistory(stripped).code === 'unsealed-entry', 'a stripped seal on a sweep entry is named');
}

console.log('U-040 input discipline');
{
  let threw = false;
  try { sleepAndDug({}); } catch { threw = true; }
  ok(threw, 'sleepAndDug without account/character/placement throws — no silent partition');
  let threw2 = false;
  try { sleepAndDug({ account: createAccount(0) }); } catch { threw2 = true; }
  ok(threw2, 'partial input throws the same way');
}

console.log(`\nlocker_dug_test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
