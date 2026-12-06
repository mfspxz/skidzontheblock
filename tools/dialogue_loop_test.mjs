// DIALOGUE LOOP ACCEPTANCE (Lane C, Wave 20) — the
// U-043 hookup, proven on the loop side: v1-entities.js
// routes a spawner DEALER body into the authored
// 'dealer-approach' conversation (systems/dialogue.js)
// instead of the encounter runner's bare quote, folds
// the session context from live state (the zone the
// body stands in, the governor's tier, Factions.meters
// as plain numbers), renders node views through the
// jam context's showDialogue shape, and routes the
// conversation's buy effect back into the runner, which
// closes the deal. The package's U-043 acceptance is
// the spine: the same dealer body opens with
// "Boss says you been solid lately" at DEALERS +80 and
// "Watch yourself, rookie" at DEALERS −60.
//
// Driving method: the REAL module, Entities.init with a
// stubbed jam context (boot_test idiom for the DOM).
// The governor is a fold stub: totals() returns the
// tier + meters each scenario sets — Factions.meters
// and priceMultiplier read exactly that surface.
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'dialogue-loop-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const { Entities } = await import('../client/js/v1-entities.js');
const { gameBus } = await import('../client/js/systems/bus.js');
const { readFileSync } = await import('node:fs');
const bank = JSON.parse(readFileSync(new URL('../client/data/dialogue-street.json', import.meta.url), 'utf8'));

const busRecords = [];
gameBus.on('*', (r) => busRecords.push(r));

function fakeGovernor(dealersMeter) {
  return {
    totals: () => ({
      tier: 'T0', rep: 0, cashHandled: 0,
      meters: { DEALERS: dealersMeter, OUTREACH: 0, SECURITY: 0, LAW: 0 },
    }),
  };
}

const shown = [];
const notes = [];
const state = { time: 0, cash: 0, inventory: {}, merchCooldown: 0, slow: 0 };
const context = {
  game: { governor: fakeGovernor(80), hour: 12 },
  showDialogue: (name, text) => shown.push({ name, text }),
  notify: (msg) => notes.push(msg),
  getState: () => state,
  changeCash: () => {},
  damage: () => {},
};
Entities.init(context);

const lastShown = () => shown[shown.length - 1];
const blanketLine = bank.lines.find((l) => l.id === 'dlg-039').zones['merch-blanket'];
const waresLine = bank.lines.find((l) => l.id === 'dlg-040').line;

// A dealt dealer body standing on the merch blanket
// (the spawner's active-entry shape, U-028).
const dealer = {
  id: 'dusty_2023', npcId: 'dusty_2023', name: 'Dusty', type: 'dealer',
  faction: 'DEALERS', x: 163055, y: 137460, zoneId: 'merch_block_south',
  because: ['loop test cast'],
};
const dealerB = { ...dealer, id: 'dealer-b', npcId: null, name: 'Marla' };

// ---------- the prompt names the new verb ----------
console.log('prompt');
ok(Entities.populationPrompt(dealer) === 'E talk to Dusty',
  'a dealer body prompts talk — E opens the conversation now');

// ---------- DEALERS +80: the solid opening ----------
console.log('solid standing (+80)');
{
  const res = Entities.encounterInteract(dealer);
  ok(res.kind === 'dialogue' && res.outcome === 'started',
    'interacting with a dealer starts a conversation, not a runner quote');
  ok(lastShown().name === 'Dusty' && lastShown().text === 'Boss says you been solid lately',
    'the package test, loop side: at DEALERS +80 the dealer opens with "Boss says you been solid lately"');
  ok(res.view.via === 'faction:solid' && res.view.zoneId === 'merch_block_south',
    'the opening view names its cause (faction:solid) and the ground the body stands on');
  ok(Entities.getDebug().dialogue.active
    && Entities.getDebug().dialogue.active.nodeId === 'approach'
    && Entities.getDebug().dialogue.bodyName === 'Dusty',
    'the session is live on the entities surface, bound to the body');
  const startedRec = busRecords.find((r) => r.type === 'dialogue-started');
  ok(startedRec && startedRec.payload.npcId === 'dusty_2023',
    'the conversation is on the shared gameBus (the instance main.js owns)');

  const again = Entities.encounterInteract(dealer);
  ok(again.outcome === 'session-active' && lastShown().text === 'Boss says you been solid lately',
    'pressing E again on the same dealer re-shows the open conversation — nothing restarts or stacks');

  const wares = Entities.dialogueChoose('holding');
  ok(wares.ok && wares.session.nodeId === 'wares' && lastShown().text === waresLine,
    'the choice seam advances the walk: holding → the wares line, rendered through showDialogue');

  const ledgerBefore = Entities.getDebug().encounterLedger.length;
  const bought = Entities.dialogueChoose('buy');
  ok(bought.ok && bought.ended && bought.ended.effect
    && bought.ended.effect.kind === 'encounter' && bought.ended.effect.verb === 'buy',
    'the buy option ends the conversation with its effect on the ended record');
  const ledger = Entities.getDebug().encounterLedger;
  ok(ledger.length === ledgerBefore + 1 && ledger[ledger.length - 1].kind === 'negotiate'
    && ledger[ledger.length - 1].itemId === 'phone'
    && ledger[ledger.length - 1].outcome === 'deal-closed',
    'the effect EXECUTES through the runner: one negotiate entry, the phone deal closed at the band price');
  ok(notes.some((n) => n.includes('phone — $')), 'the closed deal surfaces through the jam context like any encounter');
  ok(Entities.getDebug().dialogue.active === null, 'the session is closed after the deal');
}

// ---------- DEALERS −60: the rookie opening ----------
console.log('rookie standing (−60)');
{
  context.game.governor = fakeGovernor(-60);
  const res = Entities.encounterInteract(dealer);
  ok(res.outcome === 'started' && lastShown().text === 'Watch yourself, rookie',
    'the package test, loop side: at DEALERS −60 the same dealer opens with "Watch yourself, rookie"');
  ok(res.view.factionBand === 'rookie', 'the view names the standing it was coloured by');
  const off = Entities.dialogueChoose('good');
  ok(off.ok && off.session && off.session.nodeId === 'brush-off'
    && lastShown().text === 'Suit yourself. Corner\'ll be here.'
    && off.ended && off.ended.reason === 'node-end',
    'the brush-off shows its line, then the session ends on the terminal node');
  ok(Entities.getDebug().dialogue.active === null, 'no session leaks past the brush-off');
}

// ---------- walking away is named ----------
console.log('walked-away');
{
  context.game.governor = fakeGovernor(80);
  Entities.encounterInteract(dealer);
  const before = busRecords.length;
  const res = Entities.encounterInteract(dealerB);
  const newRecs = busRecords.slice(before);
  ok(res.outcome === 'started' && Entities.getDebug().dialogue.bodyName === 'Marla',
    'interacting with a second dealer starts her conversation');
  ok(newRecs.some((r) => r.type === 'dialogue-ended' && r.payload.reason === 'walked-away'),
    'the abandoned conversation ends on the bus, named walked-away — never silently discarded');
  Entities.dialogueChoose('good');
  ok(Entities.getDebug().dialogue.active === null, 'cleanup: the second conversation closes');
}

// ---------- no governor: neutral, the shipped behaviour ----------
console.log('no governor');
{
  context.game.governor = null;
  const res = Entities.encounterInteract(dealer);
  ok(res.outcome === 'started' && lastShown().text === blanketLine,
    'with no governor the opening falls through standing to the blanket variant — warmth never granted by omission');
  Entities.dialogueChoose('good');
}

// ---------- only dealers changed ----------
console.log('neighbours untouched');
{
  context.game.governor = fakeGovernor(80);
  const vendor = {
    id: 'vendor-1', npcId: null, name: 'Tina', type: 'vendor',
    faction: null, x: 163135, y: 137500, zoneId: 'merch_block_south', because: [],
  };
  const res = Entities.encounterInteract(vendor);
  ok(res.kind === 'buy' && res.outcome === 'bought',
    'a vendor body still runs the runner buy path, unchanged');
  ok(Entities.getDebug().dialogue.active === null, 'no conversation opens for a vendor');
  const orphan = Entities.dialogueChoose('buy');
  ok(!orphan.ok && orphan.reason === 'no-session', 'the choice seam refuses by name with nothing open');
}

// ---------- source discipline ----------
console.log('source discipline');
{
  const src = readFileSync(new URL('../client/js/v1-entities.js', import.meta.url), 'utf8');
  // Comments are prose, not code: a sentence saying "nothing here touches
  // Math.random()" must not read as a call to it. Block comments and
  // whole-line `//` comments are dropped; an inline trailing comment on a
  // live statement is still matched, which is the conservative direction.
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  ok(!/Math\.random/.test(code), 'no Math.random in v1-entities.js — the conversation is folded, never rolled');
  ok(/createDialogueEngine\(\{ bus: gameBus \}\)/.test(src),
    'the engine is built on the shared gameBus, per the hookup spec');
}

console.log(`\ndialogue_loop_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
