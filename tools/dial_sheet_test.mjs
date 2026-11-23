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
//           (receipts/CREDITS-DOOR-laneC.md, DOOR2-laneC.md);
//           the gap is now the one named registry in
//           EXPECTED_MISSING below, and goes to [] — a pure
//           closure assertion — when its module commits and
//           the door wires it. If the door's owner closes or
//           grows the gap, this test goes red until the
//           sheet + this expectation are updated — by design.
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
check('tree enumeration finds the 37 named registries', treeNames.length === 37, `${treeNames.length} found`);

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
const sheet = readFileSync(path.join(repoRoot, 'docs', 'DIAL-SHEET.md'), 'utf8');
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
check("door carries the live 'systems' getter", 'systems' in DIAL_REGISTRIES);
const doorValues = new Set(
  Object.entries(DIAL_REGISTRIES).filter(([k]) => k !== 'systems').map(([, v]) => v),
);
check('door has 36 static entries + systems', doorValues.size === 36, `${doorValues.size} static`);
const missing = allNames.filter((name) => name !== 'Dials' && !doorValues.has(live[name]));
// The 13 Addendum v2/v3 registries are wired (Lane C
// Waves 14–15), as is MERCH_DIALS. The one remaining gap
// is named in receipts/DOOR2-laneC.md §2: ZONE_DIALS,
// whose module (systems/zone-net.js, WO-301) is still
// uncommitted Lane B work — proposed door key 'zoneNet'.
// When it lands, this list goes to [] and the check
// below becomes a pure closure assertion.
const EXPECTED_MISSING = ['ZONE_DIALS'];
check(
  'door gap is exactly the one named registry (ZONE_DIALS, in-flight WO-301; the 13 of Addendum v2/v3 + MERCH_DIALS are wired)',
  JSON.stringify(missing) === JSON.stringify(EXPECTED_MISSING),
  `missing=${missing.join(', ')}`,
);

console.log(`\nDIAL SHEET ${failures === 0 ? 'OK' : 'FAILED'}: ${checks - failures}/${checks} checks pass`);
if (failures > 0) process.exitCode = 1;
