// SRO INTERIORS (Closure Lane D, Unit 3a) — v1-sros.js
// walked through its own door: entering a site loads an
// interior whose rooms are DERIVED from the site's cast
// (one door per resident, numbered in cast order) with
// presence read off the same rotation rule the stoop
// uses. Driven on the real bundled data/sros.json. The
// honesty contract is pinned too: rooms carry exactly
// the derived fields — the data holds no floor plans,
// so the interior invents none.
// Run: node tools/sro_interior_test.mjs
import { readFileSync } from 'node:fs';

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
  addEventListener() {}, removeEventListener() {},
  body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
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

const { SROS } = await import('../client/js/v1-sros.js');
const data = JSON.parse(readFileSync(new URL('../client/data/sros.json', import.meta.url), 'utf8'));
const status = await SROS.init({ notify() {}, showDialogue() {} }, { data });
check('real sros.json loads and validates', status.ready === true, JSON.stringify(status));
const debug = SROS.getDebug();
check('at least six verified sites stand in the data', debug.sites.length >= 6, `sites=${debug.sites.length}`);
const site = debug.sites.find((s) => s.available);
check('at least one site has a runtime entrance (OSM footprint found)', Boolean(site),
  `available=${debug.status.available}/${debug.status.loaded}`);
const castSize = data.sites.find((s) => s.id === site.id).cast.length;

// --- entering loads the interior --------------------------
const entered = SROS.enterInterior(site.id);
check('entering an available site succeeds', entered.ok === true, JSON.stringify(entered));
check('interior is active after entry', SROS.interiorActive() === true);
const interior = SROS.interiorState();
check('the interior is the site (name + address ride along)',
  interior.siteId === site.id && interior.name === site.name && interior.address === site.address);
check('one room per cast resident, numbered in cast order',
  interior.rooms.length === castSize && interior.rooms.every((room, i) => room.n === i + 1),
  `rooms=${interior.rooms.length} cast=${castSize}`);
check('rooms carry exactly the derived fields (no invented floor plan)',
  interior.rooms.every((room) => Object.keys(room).sort().join(',')
    === ['color', 'line', 'n', 'name', 'present', 'residentId'].join(',')),
  JSON.stringify(Object.keys(interior.rooms[0] || {})));

// --- presence is the rotation rule, not a roll ------------
const activeHere = debug.activeResidents.filter((r) => r.siteId === site.id).map((r) => r.id).sort();
const presentHere = interior.rooms.filter((room) => room.present).map((room) => room.residentId).sort();
check('presence inside == the stoop rotation rule for this site, name for name',
  JSON.stringify(presentHere) === JSON.stringify(activeHere),
  `inside=${presentHere} stoop=${activeHere}`);
SROS.setHour(23); // night rotation
const night = SROS.interiorState();
const nightActive = SROS.getDebug().activeResidents.filter((r) => r.siteId === site.id).map((r) => r.id).sort();
const nightPresent = night.rooms.filter((room) => room.present).map((room) => room.residentId).sort();
check('presence follows the hour when it changes inside (night rotation)',
  JSON.stringify(nightPresent) === JSON.stringify(nightActive) && night.rotation === 'night',
  `inside=${nightPresent} stoop=${nightActive} rotation=${night.rotation}`);

// --- refusals are named ------------------------------------
check('an unknown site refuses by name', SROS.enterInterior('no-such-site').reason === 'unknown-site');

// --- the corridor view draws --------------------------------
const texts = [];
const ctx = new Proxy({ canvas: { width: 960, height: 540 } }, {
  get: (t, k) => {
    if (k === 'canvas') return t.canvas;
    if (k === 'fillText') return (text) => texts.push(String(text));
    return typeof k === 'string' ? (() => {}) : undefined;
  },
  set: () => true,
});
SROS.drawInterior(ctx, { width: 960, height: 540 });
check('the corridor view draws the site and its rooms',
  texts.some((t) => t.includes(site.name.toUpperCase())) && texts.some((t) => t.startsWith('ROOM 1')),
  texts.slice(0, 4).join(' | '));

// --- exit ---------------------------------------------------
const was = SROS.exitInterior();
check('exit returns the interior and clears it', was?.siteId === site.id && SROS.interiorActive() === false);

console.log(`\n${total - failures}/${total} SRO interior checks passed`);
process.exit(failures ? 1 : 0);
