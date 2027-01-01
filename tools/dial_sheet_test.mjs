// Dial-sheet reconciliation test (Lane A, Wave 12 — Addendum v2).
//
// The WO-X01 audit, made re-runnable. Three lists must reconcile:
//   TREE  — every exported dial registry in client/js, found by
//           scanning the sources and importing the live objects;
//   SHEET — docs/DIAL-SHEET.md must name every tree registry, and
//           its machine-readable snapshot (canonical JSON) must
//           equal the live values exactly;
//   DOOR  — credits.js DIAL_REGISTRIES, checked by object identity:
//           the registries NOT reachable through the door must be
//           exactly the gap the sheet names. The 13 of
//           Addendum v3 closed in Lane C Waves 14–15
//           (receipts/CREDITS-DOOR-laneC.md, DOOR2-laneC.md),
//           EPISODE_DIALS with them, and ZONE_DIALS — the
//           last one — in Wave 16 (receipts/DOOR3-laneC.md):
//           the gap reached [] and the check below became
//           the pure closure assertion (Lane A Wave 18,
//           receipts/DIALS4-laneA.md). It did not stay
//           empty: Lane B's in-flight party.js (WO-302)
//           grew PARTY_DIALS in the tree before its module
//           committed, so EXPECTED_MISSING named it alone
//           — the designed bell, working as designed.
//           party.js has since committed (d4d6ab0) and
//           Lane C's Wave 17 wired it as `party`
//           (receipts/DOOR4-laneC.md, bc8e47f); Lane A
//           Wave 19 flipped the door count to 38 and the
//           DOOR3+PARTY set stands closed, asserted
//           outright (receipts/DIALS5-laneA.md). The tree
//           grew again in the same wave: Lane B's
//           in-flight federation.js (WO-402) exports
//           FEDERATION_DIALS uncommitted, so
//           EXPECTED_MISSING names it alone until it
//           lands and the door wires it — the designed
//           bell, working as designed. federation.js
//           has since committed (0d1daad) with values
//           equal to the sheeted capture, and U-045's
//           DIALOGUE_UI_DIALS (client/js/ui.js) arrived
//           doored by its own creating unit as
//           `dialogueUi` (Lane C Wave 19); Lane A
//           Wave 21 sheets it and flips the counts to
//           tree 40 / door 39 (receipts/DIALS6-laneA.md).
//           FEDERATION_DIALS was the last named gap:
//           Lane C Wave 20 wired it as `federation`
//           (receipts/DOOR5-laneC.md, fa3fed1) and
//           Lane A Wave 24 flips the door count to 40
//           and the expectation to [] — FULL CLOSURE:
//           every registry in the tree is sheeted AND
//           doored, and the check below is the pure
//           closure assertion outright
//           (receipts/DIALS7-laneA.md, Addendum v8).
//           If a future module grows a new registry,
//           this test goes red until the sheet + door
//           + this expectation are updated — by design.
//           The closure wave grew it again: WITNESS_DIALS
//           + STEALTH_DIALS arrived doored by their
//           creating unit (Closure G), and four closure
//           registries landed undoored (DEALING_DIALS,
//           HEAT_DIALS, LIGHTING_DIALS, QUEST_DIALS —
//           named by MANIFEST REFRESH 5). S6b's DIALS8
//           pass doors the four, re-captures the snapshot
//           over all 47 names (the moved JOBS_DIALS /
//           SURVIVAL_DIALS values included), and flips
//           the counts to tree 46 / door 46 with the gap
//           expectation still [] (receipts/S6B-FIXES.md,
//           Addendum v10). The tree grew again with the
//           Wave B/C systems (WO-2/6/7/12/13/13b/14/15):
//           eight registries landed unsheeted and undoored
//           — BATHHOUSE_DIALS, GENDER_DIALS, LONSDALE_DIALS,
//           SEWER_DIALS, TEAMJERKS_DIALS, TRAIN_DIALS,
//           WASHROOM_DIALS, WATERFRONT_DIALS — and this test
//           went red on exactly those names (169/180, the
//           DEAD-FRAME-SWEEP remainder) until the
//           DIAL-SHEET-BACKLOG pass sheeted + doored all
//           eight and flipped the counts to tree 60 /
//           door 60, the gap expectation still []
//           (receipts/DIAL-SHEET-BACKLOG.md, Addendum v15).
//           The tree grew once more by export, not by new
//           systems: the REGISTRY-EXPORTS pass
//           (receipts/REGISTRY-EXPORTS.md) gave the four
//           systems Addendum v15 named as non-registries —
//           pigs, dial, furniture, spritegen — exported
//           registry consts holding their existing values
//           by reference, and this test went red on exactly
//           those four names (189/196) until the
//           SHEET-THE-FOUR pass sheeted + doored all four
//           and flipped the counts to tree 64 / door 64,
//           the gap expectation still []
//           (receipts/SHEET-THE-FOUR.md, Addendum v16).
//           A fifth name landed mid-pass: CITY_RECORD_DIALS
//           (systems/cityrecords.js, RFC-004 001-020,
//           committed 425d7d1 unsheeted and undoored) — the
//           bell named it in that pass's own runs, so the
//           same pass sheeted + doored it too and the
//           counts stand at tree 65 / door 65, the gap
//           expectation still [] (receipts/SHEET-THE-FOUR.md,
//           Addendum v16).
// PERF_DIALS lives in tools/perf_probe.mjs (a harness registry)
// and is sheeted but out of this test's tree scope.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// --- DOM stubs (same harness as tools/wo004_wiring_test.mjs) ---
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
  addEventListener() {}, body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'dial-sheet-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

// --- checks ------------------------------------------------------
let checks = 0;
let failures = 0;
function check(name, ok, detail = '') {
  checks += 1;
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const jsRoot = path.join(repoRoot, 'client', 'js');

// TREE: scan sources for exported registry names.
function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (entry.endsWith('.js')) yield full;
  }
}
const treeByFile = new Map(); // relFile -> [names]
const NAME_RE = /export const (\w*(?:DIALS|CONFIG|TUNING))\s*=/g;
for (const full of walk(jsRoot)) {
  const src = readFileSync(full, 'utf8');
  const names = [...src.matchAll(NAME_RE)].map((m) => m[1]);
  if (names.length) treeByFile.set(path.relative(repoRoot, full), names);
}
const treeNames = [...treeByFile.values()].flat().sort();
// (v13 integration, 2026-11-24: the tree grew by two —
// LABEL_DIALS (map.js, LIVE-DEFECTS) and START_SCREEN_DIALS
// (start-screen.js, WO-START) — sheeted and doored in the
// same pass, counts flipped 50 → 52, the gap expectation
// still [] (receipts/V13-INTEGRATION.md).)
// (Phone playtest, 2026-11-24: the tree grew by one —
// DISPLAY_TEXT_DIALS (ui.js, the display-fit text boost) —
// sheeted and doored by its creating pass, counts flipped
// 65 → 66, the gap expectation still []
// (receipts/PLAYTEST-HUD-READABILITY.md).)
// (Percy-wire, 2026-12-06: the tree grew by one —
// PERCY_WIRE_DIALS (systems/percyphon-wire.js) committed with
// the wire block unsheeted and undoored — the bell named it,
// and the Addendum v18 pass sheeted + doored it, counts
// flipped 66 → 67, the gap expectation still []
// (receipts/DIAL-SHEET-PERCY-WIRE-2026-12-06.md).)
// Addendum v19 adds five Night Bus exports to the 67 in v18.
const EXPECTED_REGISTRIES = 72;
check(`tree enumeration finds the ${EXPECTED_REGISTRIES} named registries`, treeNames.length === EXPECTED_REGISTRIES, `${treeNames.length} found`);

// Import the live objects.
const live = {}; // name -> object
for (const [relFile, names] of treeByFile) {
  const mod = await import(new URL(`../${relFile.split(path.sep).join('/')}`, import.meta.url));
  for (const name of names) {
    check(`${name} is exported by ${relFile}`, name in mod);
    live[name] = mod[name];
  }
}
const { Dials } = await import(new URL('../client/js/systems/dials.js', import.meta.url));
live.Dials = Dials.shipped();
const allNames = [...treeNames, 'Dials'].sort();

// SHEET: every registry named; snapshot equals live values.
// Read as the index stores it (LF): the snapshot fence is matched on
// '```json\n', and a CRLF checkout makes an existing block read as absent.
const sheet = readFileSync(path.join(repoRoot, 'docs', 'DIAL-SHEET.md'), 'utf8').replace(/\r\n/g, '\n');
for (const name of allNames) {
  check(`sheet names ${name}`, new RegExp(`\\b${name}\\b`).test(sheet));
}
const { canonical } = await import(new URL('../client/js/credits.js', import.meta.url));
const snapMatch = sheet.match(/Machine-readable snapshot[\s\S]*?```json\n([\s\S]*?)\n```/);
check('sheet carries the machine-readable snapshot block', !!snapMatch);
let snapshot = {};
if (snapMatch) {
  try { snapshot = JSON.parse(snapMatch[1]); } catch (e) { check('snapshot block parses as JSON', false, e.message); }
}
const snapNames = Object.keys(snapshot).sort();
check(
  'snapshot covers exactly the tree registries + Dials',
  JSON.stringify(snapNames) === JSON.stringify(allNames),
  `snapshot=${snapNames.length} tree=${allNames.length}`,
);
for (const name of allNames) {
  if (!(name in snapshot)) continue;
  check(
    `snapshot value == live value for ${name}`,
    canonical(snapshot[name]) === canonical(live[name]),
  );
}

// DOOR: identity coverage; the gap is exactly the named remainder.
const { DIAL_REGISTRIES } = await import(new URL('../client/js/credits.js', import.meta.url));
check("door carries the live 'systems' getter",
  typeof Object.getOwnPropertyDescriptor(DIAL_REGISTRIES, 'systems')?.get === 'function'
  && canonical(DIAL_REGISTRIES.systems) === canonical(Dials.get()));
const doorKeys = Object.keys(DIAL_REGISTRIES).filter(key => key !== 'systems');
const doorValues = new Set(doorKeys.map(key => DIAL_REGISTRIES[key]));
check(`door has ${EXPECTED_REGISTRIES} distinct static entries + systems`,
  doorKeys.length === EXPECTED_REGISTRIES && doorValues.size === EXPECTED_REGISTRIES,
  `${doorKeys.length} static keys, ${doorValues.size} distinct objects`);
const missing = allNames.filter((name) => name !== 'Dials' && !doorValues.has(live[name]));
// The DOOR3+PARTY gap is CLOSED (Lane A Wave 19,
// receipts/DIALS5-laneA.md): the 13 Addendum v2/v3
// registries, MERCH_DIALS and EPISODE_DIALS were wired
// in Lane C Waves 14–15 (receipts/CREDITS-DOOR-laneC.md,
// DOOR2-laneC.md); ZONE_DIALS (systems/zone-net.js,
// WO-301, committed 6d198a7) was wired as 'zoneNet' in
// Lane C Wave 16 (receipts/DOOR3-laneC.md, e1af06b);
// and PARTY_DIALS (systems/party.js, WO-302, committed
// d4d6ab0) was wired as 'party' in Lane C Wave 17
// (receipts/DOOR4-laneC.md, bc8e47f). DIALOGUE_UI_DIALS
// (ui.js, U-045) arrived doored by its creating unit
// as 'dialogueUi' (Lane C Wave 19) and is sheeted in
// Lane A Wave 21 (receipts/DIALS6-laneA.md) — no gap
// ever opened for it at the door. FEDERATION_DIALS,
// whose module (systems/federation.js, WO-402) has
// committed (0d1daad) with values equal to the sheeted
// capture, was wired as 'federation' in Lane C Wave 20
// (receipts/DOOR5-laneC.md, fa3fed1) — the last named
// gap. The list is [] and the assertion below is the
// full-closure assertion outright: every registry in
// the tree is sheeted AND doored (Lane A Wave 24,
// receipts/DIALS7-laneA.md, Addendum v8). If a future
// module grows a new registry, `missing` names it and
// this check goes red until it is sheeted and doored
// — the designed bell, working as designed.
const EXPECTED_MISSING = [];
check(
  'door gap is empty — FULL CLOSURE: every tree registry is reachable through the door (the Addendum v2/v3 13 + MERCH_DIALS + EPISODE_DIALS + ZONE_DIALS + PARTY_DIALS + DIALOGUE_UI_DIALS + FEDERATION_DIALS are wired)',
  JSON.stringify(missing) === JSON.stringify(EXPECTED_MISSING),
  `missing=${missing.join(', ')}`,
);

console.log(`\nDIAL SHEET ${failures === 0 ? 'OK' : 'FAILED'}: ${checks - failures}/${checks} checks pass`);
if (failures > 0) process.exitCode = 1;
