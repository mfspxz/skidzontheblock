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
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distRoot = path.join(repoRoot, 'dist');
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

// ---------- network verdicts ----------
const external = attempts.filter((a) => a.class === 'external-blocked');
const externalHosts = [...new Set(external.map((a) => a.host))];
const KNOWN_EXTERNAL = new Set(['api.open-meteo.com', 'translink-repeater.cutecity.workers.dev']);
check('Open-Meteo was attempted and blocked (weather fallback exercised)',
  external.some((a) => a.host === 'api.open-meteo.com'),
  `${external.filter((a) => a.host === 'api.open-meteo.com').length} attempt(s)`);
check('TransLink repeater was attempted and blocked (transit fallback exercised)',
  external.some((a) => a.host === 'translink-repeater.cutecity.workers.dev'),
  `${external.filter((a) => a.host === 'translink-repeater.cutecity.workers.dev').length} attempt(s)`);
check('no external host beyond the two labelled dependencies was attempted',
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
