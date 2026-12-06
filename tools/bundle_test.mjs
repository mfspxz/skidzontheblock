// WO-011 bundle test (Lane A, Wave 5): the dist/ offline bundle
// must play with networking disabled. A local static server
// serves dist/ over 127.0.0.1 HTTP; the client's fetch is
// intercepted at the harness level — same-origin requests go
// to the local server (or, for import.meta.url file paths, to
// the bundle on disk), and EVERY external request is blocked
// (recorded, then rejected) so no request can leave the
// machine. The real client boots from the bundle, pumps
// frames, and must land on its labelled fallbacks:
// weather = 'OFFLINE MODEL', transit = 'SIMULATED TRANSIT …'.
//
// Assertion contract, stated exactly: the two external
// dependencies (Open-Meteo, the TransLink repeater) are
// ATTEMPTED by the client and FAIL at the harness — that
// attempted-and-failing-honestly path is what drives the
// labelled fallbacks, and it is what this test asserts. No
// external request is ever passed to the real network stack.
import http from 'node:http';
import { deepStrictEqual } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distRoot = path.join(repoRoot, 'dist');

// `dist/` is a build product and is not carried in git, so on a bare clone
// this suite has nothing to boot. That is "a dependency was absent", which is
// exit 2 by the ledger contract in tools/tooling_status.mjs — never a crash
// that a reader mistakes for a failing game (docs/PHASE0-EXIT-STATUS.md, the
// bundle caveat).
if (!existsSync(path.join(distRoot, 'js', 'main.js'))) {
  console.log(`DEPENDENCY ABSENT: no bundle at ${path.join(distRoot, 'js', 'main.js')}`);
  console.log('dist/ is not in git — assemble it first, then re-run this suite.');
  console.log('This is exit 2 (dependency absent), not exit 1 (test failure).');
  process.exit(2);
}
const realFetch = globalThis.fetch.bind(globalThis);

// ---------- local static server over dist/ ----------
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml',
};
const serverLog = [];
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.join(distRoot, rel);
    if (!file.startsWith(distRoot)) { res.writeHead(403); res.end(); return; }
    const body = await readFile(file);
    serverLog.push({ path: rel, status: 200 });
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    serverLog.push({ path: req.url, status: 404 });
    res.writeHead(404); res.end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const pageBase = `${origin}/`;

// ---------- checks scaffolding ----------
let checks = 0;
let failures = 0;
function check(name, ok, detail = '') {
  checks += 1;
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

// Bundle inventory + server sanity, over the real network stack
// (localhost only) BEFORE the harness fetch stub is installed.
check('dist/index.html exists', existsSync(path.join(distRoot, 'index.html')));
check('dist/sw.js exists (U-018 service worker in bundle)', existsSync(path.join(distRoot, 'sw.js')));
check('dist/js/main.js exists', existsSync(path.join(distRoot, 'js/main.js')));
for (const p of ['/index.html', '/sw.js']) {
  const r = await realFetch(`${origin}${p}`);
  check(`server serves ${p} with 200`, r.status === 200, `status=${r.status}`);
}

// ---------- DOM/canvas stub harness (same surface as boot_test) ----------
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
globalThis.location = { href: pageBase, reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'bundle-test', maxTouchPoints: 0 }, configurable: true });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

// ---------- the network gate ----------
// Every fetch the client attempts is classified and logged.
// Local (127.0.0.1) → the bundle's static server. file: under
// dist/ → read from disk (v1-merch resolves data via
// import.meta.url). Anything else is EXTERNAL: recorded and
// rejected here — realFetch is never called with it.
const attempts = [];
const realFetchUrls = [];
globalThis.fetch = async (input) => {
  const raw = typeof input === 'string' ? input : (input && input.url) || String(input);
  const url = new URL(raw, pageBase);
  if (url.protocol === 'file:') {
    const file = fileURLToPath(url);
    const inBundle = file.startsWith(distRoot);
    attempts.push({ url: raw, class: inBundle ? 'bundle-file' : 'file-outside-bundle' });
    if (!inBundle) throw new TypeError(`bundle_test: file outside bundle: ${raw}`);
    const body = await readFile(file, 'utf8');
    return { ok: true, status: 200, json: async () => JSON.parse(body), text: async () => body };
  }
  if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') {
    attempts.push({ url: url.href, class: 'local-http' });
    realFetchUrls.push(url.href);
    return realFetch(url.href);
  }
  attempts.push({ url: url.href, class: 'external-blocked', host: url.hostname });
  throw new TypeError(`bundle_test: external network blocked (${url.hostname})`);
};

// ---------- boot the real client FROM THE BUNDLE ----------
const distFile = (rel) => pathToFileURL(path.join(distRoot, rel)).href;
let bootError = null;
let frames = 0;
function pump(n) {
  const t0 = Date.now();
  for (let i = 0; i < n; i += 1) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    for (const cb of q) cb(t0 + i * 16.7);
    frames += 1;
  }
}
try {
  await import(distFile('js/main.js'));
  pump(180);
  // Let the fire-and-forget weather/transit refreshes settle
  // against the gate, then pump so the views refresh.
  await new Promise((resolve) => setTimeout(resolve, 150));
  pump(60);
} catch (e) {
  bootError = e;
}
check('BOOT OK: bundle main.js imported, game loop pumped without throwing',
  bootError === null && frames >= 180,
  bootError ? bootError.stack.split('\n').slice(0, 3).join(' | ') : `${frames} frames`);

const { Entities } = await import(distFile('js/v1-entities.js'));
const { Map } = await import(distFile('js/map.js'));
const debug = Entities.getDebug();

check('weather lands on the labelled OFFLINE MODEL fallback',
  debug.weather.mode === 'OFFLINE MODEL', `mode=${debug.weather.mode}`);
const label = Map.transitLabel();
check('transit lands on the labelled SIMULATED fallback',
  typeof label === 'string' && label.startsWith('SIMULATED TRANSIT'), `label=${label}`);

// ---------- curated hauntings layer (Lane C wave 7, in-bundle since Wave 7 refresh) ----------
// stain.js imports the JSON directly (no fetch), so the layer
// must be present in dist/ and loadable with the network dead.
const curatedPath = path.join(distRoot, 'data', 'hauntings-curated.json');
check('dist/data/hauntings-curated.json exists in bundle', existsSync(curatedPath));
let curatedFile = null;
try { curatedFile = JSON.parse(await readFile(curatedPath, 'utf8')); } catch { /* check below reports it */ }
check('curated hauntings file parses and ships 6 flagged, sourced stains',
  Array.isArray(curatedFile?.stains) && curatedFile.stains.length === 6
    && curatedFile.stains.every((s) => s.curated === true && typeof s.source === 'string' && s.source.length > 0),
  curatedFile ? `${curatedFile.stains.length} record(s)` : 'unparseable');
const Stain = await import(distFile('js/stain.js'));
const curated = Stain.curatedHauntings();
check('bundle stain.js loads the curated layer offline',
  curated.length === 6 && curated.every((s) => Stain.isCurated(s)),
  `${curated.length} curated stain(s) via the bundle module`);
const emptyStore = Stain.createStainStore();
const shippedGhosts = Stain.sampleGhosts({ stainStore: emptyStore, zone: 'pigeon-park', rng: () => 0.5, includeCurated: true });
check('ghost sampler draws the shipped haunts from the bundle',
  shippedGhosts.length === 3 && shippedGhosts.every((g) => g.curated === true && typeof g.source === 'string'),
  `${shippedGhosts.length} ghost(s) at pigeon-park, all flagged curated`);

// ---------- new systems in the bundle (Wave 11 refresh) ----------
// Since the Wave 7 bundle the tree gained the Phase 1 systems
// (sync, haunting, notes, papers, manuals, bus, the real day.js)
// and their data. Presence first, then behaviour — from the
// BUNDLE's own modules, under the same dead network.
const NEW_SYSTEM_FILES = [
  'js/systems/sync.js', 'js/systems/haunting.js',
  'js/systems/notes.js', 'js/systems/notes-grammar.js',
  'js/systems/papers.js', 'js/systems/manuals.js',
  'js/systems/bus.js', 'js/systems/day.js',
  'data/manual-index.json', 'data/npc-routines.json',
];
for (const rel of NEW_SYSTEM_FILES) {
  check(`dist/${rel} exists in bundle`, existsSync(path.join(distRoot, rel)));
}
let manualIndexFile = null;
let routinesFile = null;
try { manualIndexFile = JSON.parse(await readFile(path.join(distRoot, 'data', 'manual-index.json'), 'utf8')); } catch { /* reported below */ }
try { routinesFile = JSON.parse(await readFile(path.join(distRoot, 'data', 'npc-routines.json'), 'utf8')); } catch { /* reported below */ }
check('bundle manual-index.json parses with a section census',
  manualIndexFile !== null && Number.isInteger(manualIndexFile.sectionCount) && manualIndexFile.sectionCount > 0,
  manualIndexFile ? `sectionCount=${manualIndexFile.sectionCount}` : 'unparseable');
check('bundle npc-routines.json parses with an identity table',
  routinesFile !== null && Array.isArray(routinesFile.identities) && routinesFile.identities.length > 0,
  routinesFile ? `${routinesFile.identities.length} identit(ies)` : 'unparseable');

const Manuals = await import(distFile('js/systems/manuals.js'));
const manualSections = Manuals.sections();
check('bundle manuals.js reads the bundled snapshot (every section resolves)',
  manualIndexFile !== null && manualSections.length === manualIndexFile.sectionCount
    && manualSections.every((s) => Manuals.section(s.id)?.id === s.id),
  `${manualSections.length} section(s) via the bundle module`);
check('bundle manuals.js title search answers from the snapshot',
  Manuals.search('the books').length > 0,
  `${Manuals.search('the books').length} hit(s) for "the books"`);

const Bus = await import(distFile('js/systems/bus.js'));
const busSeen = [];
const bundleBus = Bus.createEventBus();
bundleBus.on(Bus.BUS_EVENTS.MOVEMENT, (rec) => busSeen.push(rec));
const busRec = bundleBus.emit(Bus.BUS_EVENTS.MOVEMENT, { dx: 1, dy: 0 });
check('bundle bus.js delivers a frozen sequenced record offline',
  busSeen.length === 1 && busSeen[0].seq === 1 && busSeen[0].type === 'movement'
    && Object.isFrozen(busSeen[0]) && busRec.seq === 1,
  `seq=${busSeen[0]?.seq}, type=${busSeen[0]?.type}`);

const NotesGrammar = await import(distFile('js/systems/notes-grammar.js'));
const Notes = await import(distFile('js/systems/notes.js'));
const noteParts = [NotesGrammar.NOTE_PARTS.opener[0], NotesGrammar.NOTE_PARTS.subject[0]];
const composed = Notes.composeNote({ zone: 'main-hastings', x: 7180, y: 2811, at: 0, parts: noteParts });
check('bundle notes.js composes a grammar-true note offline',
  composed.ok === true && composed.note.text === NotesGrammar.renderParts(noteParts),
  composed.ok ? `text="${composed.note.text}"` : `code=${composed.code}`);

const Papers = await import(distFile('js/systems/papers.js'));
check('bundle papers.js quotes print cost from its dials offline',
  Papers.printQuote({ pages: [{}, {}] }) === Papers.PRESS_DIALS.printBase + 2 * Papers.PRESS_DIALS.printPerPage
    && Papers.PRESS_DIALS.pageCap === 8,
  `2 pages -> ${Papers.printQuote({ pages: [{}, {}] })} (base ${Papers.PRESS_DIALS.printBase} + 2/page)`);

// ---------- Wave 13 refresh (v3): walls, cognition, population ----------
// Since the v2 bundle the tree gained the WO-106 walls and
// WO-107 cognition clients, the U-036 merch registry data, and
// the post-Wave-10 population units (U-033 bar crowds, U-034
// vendor cycles, U-035 weather overrides). Presence first, then
// the population smoke — composed from the BUNDLE's npc.js and
// the BUNDLE's data, under the same dead network.
const V3_FILES = [
  'js/systems/walls.js', 'js/systems/cognition.js',
  'data/merch-block.json',
];
for (const rel of V3_FILES) {
  check(`dist/${rel} exists in bundle (v3)`, existsSync(path.join(distRoot, rel)));
}
// SUPERSEDED 2026-11-23 (Lane A W23, bundle v5): the table carries FOUR
// identities — Eli (eli_2018, U-037 train vendor, Lane C W16) joined
// Dusty/June/Tina after this check was pinned at 3. Count re-pinned to
// current client truth; the check's shape (exact count + the crowd) is unchanged.
check('bundle npc-routines.json carries the full population table (4 identities + the Lamplighter crowd)',
  routinesFile !== null && routinesFile.identities.length === 4
    && Array.isArray(routinesFile.barCrowds) && routinesFile.barCrowds.length === 1
    && routinesFile.barCrowds[0].id === 'lamplighter-friday',
  routinesFile ? `${routinesFile.identities.length} identities, ${routinesFile.barCrowds?.length} bar crowd(s)` : 'unparseable');

const BundleNpc = await import(distFile('js/npc.js'));
const friKids = BundleNpc.dealBarCrowds({ weekday: 5, minuteOfDay: 1380 });
check('bundle population: Friday 23:00 deals the Lamplighter pair from bundle data',
  friKids.length === 2 && friKids.every((b) => b.role === 'student'
    && b.place === 'The Lamplighter Public House'
    && b.dialogueTag === 'dialogue-street.json#uni-group'
    && b.movement.leavesAtMinute === 60),
  `${friKids.length} kid(s) at ${friKids[0]?.place ?? '(none)'}`);
check('bundle population: the pair shares one dialogue group, resolved from bundle data',
  friKids.length === 2 && friKids[0].dialogueTag === friKids[1].dialogueTag
    && (BundleNpc.dialogueGroupFor(friKids[0].dialogueTag)?.resolvedLines.length ?? 0) > 0,
  `${BundleNpc.dialogueGroupFor('dialogue-street.json#uni-group')?.resolvedLines.length ?? 0} shared line(s)`);
check('bundle population: no bar crowd on a Tuesday night',
  BundleNpc.dealBarCrowds({ weekday: 2, minuteOfDay: 1380 }).length === 0);

const popById = (states, id) => states.find((s) => s.identityId === id);
const dry840 = BundleNpc.populationStatesAt(840);
const rain840 = BundleNpc.populationStatesAt(840, { weather: { condition: 'rain', raining: true } });
const rain830 = BundleNpc.populationStatesAt(830, { weather: { condition: 'rain', raining: true } });
check('bundle population: dry 14:00 baseline deals Dusty selling on the blanket, no override marks',
  popById(dry840, 'dusty_2023')?.zoneId === 'merch_block_south'
    && popById(dry840, 'dusty_2023')?.activity === 'selling'
    && !('weatherOverride' in popById(dry840, 'dusty_2023')));
check('bundle population: rain at 14:00 huddles Dusty to the benches and covers Tina at Carnegie',
  popById(rain840, 'dusty_2023')?.weatherOverride?.action === 'huddle'
    && popById(rain840, 'dusty_2023')?.weatherOverride?.from.zoneId === 'merch_block_south'
    && popById(rain840, 'dusty_2023')?.weatherOverride?.destinationZoneId === 'benches_south'
    && popById(rain840, 'tina_2010')?.weatherOverride?.action === 'cover'
    && popById(rain840, 'tina_2010')?.zoneId === 'carnegie_sw',
  `dusty->${popById(rain840, 'dusty_2023')?.zoneId}, tina->${popById(rain840, 'tina_2010')?.zoneId}`);
check('bundle population: rain at 13:50 vacates Tina\'s alley stop, named on the override',
  popById(rain830, 'tina_2010')?.weatherOverride?.alleyVacated === true
    && rain830.every((s) => s.activity !== 'restocking'));
check('bundle population: rain conserves the population (same people, moved — none created or destroyed)',
  rain840.length === dry840.length
    && rain840.every((s) => dry840.some((d) => d.identityId === s.identityId)),
  `${dry840.length} dealt -> ${rain840.length} in the rain`);

// ---------- Wave 17 refresh (v4): store, episodes, derived zones ----------
// Since the v3 bundle the tree gained the WO-201/WO-202 store
// (catalog + client), the WO-203 episode framework, and Lane
// C's population pass: corners.json grew a derived layer — 74
// zones compiler-generalized from the principal's six set
// pieces over the real place data — plus the open-streets
// ledger (184 places in no zone, each with its reason). The
// set-piece smoke above proves the corner; this section
// proves the REST of the map ships in the bundle: the derived
// record is in the bundled data, the bundle's own corners
// runtime resolves it, and the bundle's npc.js deals casts
// for derived ground under the same row law Lane C's suites
// pin against the client tree.
//
// SUPERSEDED 2026-11-24 (receipts/CORNERS-DRIFT.md): the
// derived count below was 74 (anchored-retail 15, all-zones
// 80) as written against 65196b7. The WORLD-SCALE recompile
// (cff6297, 8 -> 32 px/m) merged the two kept pieces of
// pender-street_n_main-street-gore-avenue into one zone —
// members conserved (3 + 5 = 8, Garlane Pharmacy face),
// ground conserved, no other kind moved, open streets
// still 184. The compiler is unchanged and reproduces the
// shipped 73-entry record byte for byte, so the pins now
// read 73 derived / 14 anchored / 79 all-zones.
const V4_FILES = [
  'js/systems/store.js', 'js/systems/store-catalog.js',
  'js/systems/episodes.js',
];
for (const rel of V4_FILES) {
  check(`dist/${rel} exists in bundle (v4)`, existsSync(path.join(distRoot, rel)));
}
let cornersFile = null;
try { cornersFile = JSON.parse(await readFile(path.join(distRoot, 'data', 'corners.json'), 'utf8')); } catch { /* reported below */ }
check('bundle corners.json carries the full zone record (6 set pieces + 73 derived + 184 open streets, each with its reason)',
  cornersFile !== null && cornersFile.zones.length === 6
    && cornersFile.derivedZones.length === 73
    && cornersFile.openStreets.length === 184
    && cornersFile.openStreets.every((s) => typeof s.reason === 'string' && s.reason.length > 0),
  cornersFile ? `${cornersFile.zones.length} set + ${cornersFile.derivedZones.length} derived + ${cornersFile.openStreets.length} open` : 'unparseable');

const BundleCorners = await import(distFile('js/v1-corners.js'));
const derivedKinds = {};
for (const z of BundleCorners.DERIVED_ZONES) derivedKinds[z.kind] = (derivedKinds[z.kind] || 0) + 1;
check('bundle corners runtime loads the derived layer (73 zones: 20 bar, 17 retail, 14 anchored, 9 bench, 8 service, 5 doorway)',
  BundleCorners.DERIVED_ZONES.length === 73 && BundleCorners.ALL_ZONES.length === 79
    && BundleCorners.OPEN_STREETS.length === 184
    && derivedKinds['bar-frontage'] === 20 && derivedKinds['retail-frontage'] === 17
    && derivedKinds['anchored-retail'] === 14 && derivedKinds['bench-ground'] === 9
    && derivedKinds['service-ground'] === 8 && derivedKinds['doorway-ground'] === 5,
  `derived=${BundleCorners.DERIVED_ZONES.length}, all=${BundleCorners.ALL_ZONES.length}`);
const centroidHits = BundleCorners.DERIVED_ZONES.filter(
  (z) => BundleCorners.zoneAtAll(z.centroid.x, z.centroid.y)?.id === z.id,
).length;
check('bundle corners runtime resolves every derived zone at its own centroid',
  centroidHits === BundleCorners.DERIVED_ZONES.length,
  `${centroidHits}/${BundleCorners.DERIVED_ZONES.length} centroids resolve to their own zone`);

const derivedOf = (kind) => BundleCorners.DERIVED_ZONES.filter((z) => z.kind === kind);
const thickBar = derivedOf('bar-frontage').sort((a, b) => b.memberCount - a.memberCount)[0];
const barDay = BundleNpc.dealCast(thickBar, 9, null);
const barNight = BundleNpc.dealCast(thickBar, 21, null);
check('bundle population: no 09:00 crowd on derived bar ground, a cast by 21:00 (pub hours by kind)',
  barDay.length === 0 && barNight.length > 0
    && barNight.every((s) => ['regular', 'security', 'dealer'].includes(s.type)),
  `${thickBar.id}: ${barDay.length} body(ies) at 09:00, ${barNight.length} at 21:00`);
const svcZone = derivedOf('service-ground')[0];
check('bundle population: derived service ground deals its morning queue and no regulars at 23:00',
  BundleNpc.dealCast(svcZone, 9, null).some((s) => s.type === 'regular')
    && BundleNpc.dealCast(svcZone, 23, null).every((s) => s.type !== 'regular'),
  svcZone.id);
const anchZone = derivedOf('anchored-retail')[0];
check('bundle population: derived anchored-retail never deals a regular or a dealer (the NW-corner law, map-wide)',
  [0, 8, 14, 21].every((h) => BundleNpc.dealCast(anchZone, h, null)
    .every((s) => s.type !== 'regular' && s.type !== 'dealer')),
  anchZone.id);
const retailByMembers = derivedOf('retail-frontage').sort((a, b) => b.memberCount - a.memberCount);
const thickRetailCast = BundleNpc.dealCast(retailByMembers[0], 14, null);
const thinRetailCast = BundleNpc.dealCast(retailByMembers[retailByMembers.length - 1], 14, null);
check('bundle population: derived cast density scales with member places (thick retail face out-deals the thin one at 14:00)',
  thickRetailCast.length > thinRetailCast.length,
  `${retailByMembers[0].id} (${retailByMembers[0].memberCount} places) ${thickRetailCast.length} vs ${retailByMembers[retailByMembers.length - 1].id} (${retailByMembers[retailByMembers.length - 1].memberCount} places) ${thinRetailCast.length}`);

const BundleStoreCatalog = await import(distFile('js/systems/store-catalog.js'));
const catalogAudit = BundleStoreCatalog.auditCatalog();
check('bundle store catalog audits clean against the never-list (15 launch SKUs)',
  catalogAudit.ok === true && BundleStoreCatalog.STORE_SKUS.length === 15,
  `${BundleStoreCatalog.STORE_SKUS.length} SKU(s), failures=${catalogAudit.failures.length}`);
const BundleEpisodes = await import(distFile('js/systems/episodes.js'));
const gastownPkg = BundleEpisodes.EPISODE_PACKAGES[0];
const accessDenied = BundleEpisodes.episodeAccess([], gastownPkg?.skuId);
const accessGranted = BundleEpisodes.episodeAccess([{ skuId: gastownPkg?.skuId, refs: ['bundle-smoke'] }], gastownPkg?.skuId);
check('bundle episodes: the sealed Gastown package verifies, refuses the unentitled naming the store, and opens for an owner',
  BundleEpisodes.EPISODE_PACKAGES.length === 1
    && BundleEpisodes.verifyPackage(gastownPkg).ok === true
    && accessDenied.ok === false && accessDenied.code === 'episode-not-entitled'
    && accessDenied.store?.skuId === gastownPkg.skuId
    && accessGranted.ok === true && accessGranted.district === 'gastown'
    && BundleEpisodes.baseAccess('the-base-box').ok === true,
  `pkg=${gastownPkg?.skuId}, denied=${accessDenied.code}, granted district=${accessGranted.district}`);

// ---------- the U-025 offline chain, from the bundle ----------
// The chain surfaces composed from the BUNDLE's modules under
// the harness gate (every external fetch already blocked):
// weather -> day clock -> U-022 save -> WO-102 sync queue.
// Transit's labelled simulation is asserted above from the
// booted bundle (Map.transitLabel). Every degradation must
// stay labelled here too.
const BundleWeather = await import(distFile('js/weather.js'));
const bundleWeatherClient = BundleWeather.createWeatherClient({ refreshMs: Number.MAX_SAFE_INTEGER });
await BundleWeather.refreshWeather(bundleWeatherClient, globalThis.fetch);
check('chain (bundle): weather lands on the labelled OFFLINE MODEL',
  bundleWeatherClient.mode === 'OFFLINE MODEL', `mode=${bundleWeatherClient.mode}`);

const { createDayCycle } = await import(distFile('js/systems/day.js'));
const bundleDay = createDayCycle({ weatherClient: bundleWeatherClient });
const chainMs = Date.UTC(2026, 10, 23, 11, 0, 0);
bundleDay.update(chainMs);
const bundleSnap = bundleDay.snapshot();
check('chain (bundle): day cycle keeps Vancouver time and carries the weather label',
  bundleSnap.now.hourFloat === BundleWeather.vancouverNow(chainMs).hourFloat
    && bundleSnap.text === BundleWeather.vancouverNow(chainMs).text
    && bundleSnap.weatherMode === 'OFFLINE MODEL',
  `${bundleSnap.text} on ${bundleDay.dayKey()}, weatherMode=${bundleSnap.weatherMode}`);

const BundlePlayer = await import(distFile('js/player.js'));
// NB: this file already binds the game's `Map` module to the
// name Map above — the storage map uses the global constructor.
const chainStorageMap = new globalThis.Map();
const chainStorage = {
  get: (k) => (chainStorageMap.has(k) ? chainStorageMap.get(k) : null),
  set: (k, v) => { chainStorageMap.set(k, String(v)); },
  remove: (k) => { chainStorageMap.delete(k); },
};
const chainState = {
  position: { x: 7180, y: 2811 },
  facing: 'left',
  status: { health: 76, sanity: 88, sleep: 41, battery: 63 },
  inventory: { cash: 488, items: [{ id: 'side', count: 3 }] },
};
BundlePlayer.savePlayerState(chainStorage, chainState, { now: chainMs });
const chainLoaded = BundlePlayer.loadPlayerState(chainStorage);
let chainSaveEqual = false;
try {
  deepStrictEqual(chainLoaded?.state, BundlePlayer.normalizePlayerState(chainState));
  chainSaveEqual = true;
} catch { /* reported below */ }
check('chain (bundle): the U-022 save loads from the bundle, deep-equal', chainSaveEqual);

const BundleSync = await import(distFile('js/systems/sync.js'));
const { createGovernor } = await import(distFile('js/systems/governor.js'));
const { createMemoryStorage } = await import(distFile('js/replay.js'));
const bundleIdentity = await BundleSync.generateIdentity();
const bundleGovernor = createGovernor();
const bundleSync = BundleSync.createSyncClient({
  identity: bundleIdentity.identity,
  governor: bundleGovernor,
  transport: async () => { throw new Error('link down'); },
  storage: createMemoryStorage(),
});
const bp1 = bundleSync.propose({ type: 'rep-grant', amount: 30, source: 'bundle-chain' });
const bp2 = bundleSync.propose({ type: 'cash-handled', amount: 488, source: 'bundle-chain' });
const bundleSyncResult = await bundleSync.sync();
check('chain (bundle): WO-102 proposals queue offline and sync reports offline, labelled',
  bundleIdentity.ok === true && bp1.ok && bp1.queued && bp2.ok && bp2.queued
    && bundleSyncResult.ok === false && bundleSyncResult.code === 'offline'
    && bundleSync.status().pending === 2
    && bundleGovernor.totals().rep === 30 && bundleGovernor.totals().cashHandled === 488,
  `pending=${bundleSync.status().pending}, rep=${bundleGovernor.totals().rep}, cash=${bundleGovernor.totals().cashHandled}`);

// ---------- network verdicts ----------
const external = attempts.filter((a) => a.class === 'external-blocked');
const externalHosts = [...new Set(external.map((a) => a.host))];
// SUPERSEDED 2026-11-23 (Lane A W23, bundle v5): a third labelled
// dependency joins the set — skidz-governor.cutecity.workers.dev, the
// WO-102 sync service. Integration Stream 1 boots the sync client in the
// shipped loop, so the governor is attempted at boot and, blocked here,
// degrades to its labelled local-only path (RFC-001 C3) exactly like the
// other two. The invariant is unchanged: no UNLABELLED host may appear.
const KNOWN_EXTERNAL = new Set(['api.open-meteo.com', 'translink-repeater.cutecity.workers.dev', 'skidz-governor.cutecity.workers.dev']);
check('Open-Meteo was attempted and blocked (weather fallback exercised)',
  external.some((a) => a.host === 'api.open-meteo.com'),
  `${external.filter((a) => a.host === 'api.open-meteo.com').length} attempt(s)`);
check('TransLink repeater was attempted and blocked (transit fallback exercised)',
  external.some((a) => a.host === 'translink-repeater.cutecity.workers.dev'),
  `${external.filter((a) => a.host === 'translink-repeater.cutecity.workers.dev').length} attempt(s)`);
check('no external host beyond the labelled dependencies was attempted',
  externalHosts.every((h) => KNOWN_EXTERNAL.has(h)), `hosts=${externalHosts.join(', ') || '(none)'}`);
check('the real network stack only ever saw 127.0.0.1',
  realFetchUrls.every((u) => new URL(u).hostname === '127.0.0.1'),
  `${realFetchUrls.length} real fetch(es), all localhost`);
const localOk = attempts.filter((a) => a.class === 'bundle-file' || a.class === 'local-http');
check('bundle data files were read from the bundle itself',
  localOk.length > 0, `${localOk.length} local read(s): ${localOk.slice(0, 4).map((a) => a.url.split('/').pop()).join(', ')}`);
check('no file outside the bundle was read',
  !attempts.some((a) => a.class === 'file-outside-bundle'));
const server404 = serverLog.filter((r) => r.status === 404);
check('static server answered every request (no 404s)',
  server404.length === 0, server404.length ? `404: ${server404.map((r) => r.path).join(', ')}` : `${serverLog.length} request(s) served`);

console.log(`\nAttempt log: ${attempts.length} fetch attempt(s) — `
  + `${attempts.filter((a) => a.class === 'local-http').length} local-http, `
  + `${attempts.filter((a) => a.class === 'bundle-file').length} bundle-file, `
  + `${external.length} external-blocked`);
console.log(`BUNDLE ${failures === 0 ? 'OK' : 'FAILED'}: ${checks - failures}/${checks} checks pass`);
server.close();
if (failures > 0) process.exitCode = 1;
