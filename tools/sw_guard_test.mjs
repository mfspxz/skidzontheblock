// DEPLOY-V15 — SERVICE-WORKER TRANSITION GUARD (the black screen).
//
// Zack, on the live v14 bundle, phone in hand (2026-11-24):
// "What the FUCK still nonvideo game video asshole" — the world
// never rendered: live touch controls over a black canvas.
//
// Root cause (reproduced end-to-end, receipts/DEPLOY-V15.md):
// after the v14 deploy, a returning browser's still-active v3
// service worker served its precached shell cache-first —
// js/ui.js arrived as v13.1 bytes — while js/credits.js, which
// is NOT in the precache, arrived fresh from the network as v14
// bytes and imported DISPLAY_TEXT_DIALS from './ui.js'. The
// v13.1 ui.js has no such export, the ES module link error
// killed the whole graph, boot() never ran, and the canvas was
// never painted. The v4 worker installed but WAITING: sw.js had
// a SKIP_WAITING message handler and no caller, and install
// never called skipWaiting — so every load repeated the skew.
//
// The gate gap this suite exists to close: the 187-suite sweep
// is browserless and every embodied session booted a FRESH
// profile — no save, no prior service worker, no version
// transition. The returning-client transition now has an
// embodied session (tools/playtest/transition.mjs) that fails
// on the pre-fix bundle and passes on this one; THIS suite pins
// the fix's load-bearing parts in the sweep itself:
//   1. sw.js install calls skipWaiting (no waiting workers).
//   2. index.html carries the boot watchdog BEFORE the module
//      scripts: gameReady check, service-worker-controller
//      gate, once-per-session heal (unregister + cache purge +
//      reload), and the honest failure surface after a failed
//      heal.
//   3. Every precache (SHELL) path in sw.js exists in client/ —
//      a missing one rejects cache.addAll and the new worker
//      never installs at all.
//   4. The module graph is link-consistent IN TREE: every named
//      import in every client module names an export its
//      target actually provides — the in-tree form of the
//      DISPLAY_TEXT_DIALS break.
//
// Run: node tools/sw_guard_test.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLIENT = join(ROOT, 'client');

let checks = 0;
function ok(cond, label) {
  checks++;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
}

// --- 1. skipWaiting on install -------------------------------------
const sw = readFileSync(join(CLIENT, 'sw.js'), 'utf8');
const installBlock = sw.match(/addEventListener\('install'[\s\S]*?\n\}\);/);
ok(!!installBlock, 'sw.js has an install handler');
ok(!!installBlock && /skipWaiting\(\)/.test(installBlock[0]),
  'sw.js install calls self.skipWaiting() — a new worker activates immediately, never waits behind open clients');
ok(/addEventListener\('activate'/.test(sw) && /caches\.delete/.test(sw) && /clients\.claim\(\)/.test(sw),
  'sw.js activate still purges non-current caches and claims clients');

// --- 2. The boot watchdog in index.html -----------------------------
const html = readFileSync(join(CLIENT, 'index.html'), 'utf8');
const watchdogAt = html.indexOf('skidz.bootHeal.v1');
const mainModuleAt = html.indexOf('src="js/main.js"');
ok(watchdogAt !== -1, 'index.html carries the boot watchdog (heal flag skidz.bootHeal.v1)');
ok(watchdogAt !== -1 && mainModuleAt !== -1 && watchdogAt < mainModuleAt,
  'the watchdog script stands BEFORE the js/main.js module tag — it must run even when the module graph dies');
const watchdog = watchdogAt !== -1 ? html.slice(Math.max(0, watchdogAt - 2000), watchdogAt + 3500) : '';
ok(/gameReady/.test(watchdog), 'watchdog keys on the boot flag main.js sets (body dataset gameReady)');
ok(/serviceWorker\.controller/.test(watchdog),
  'watchdog only heals service-worker-controlled pages — an uncontrolled slow first boot is left alone');
ok(/unregister\(\)/.test(watchdog) && /caches\.delete/.test(watchdog) && /location\.reload\(\)/.test(watchdog),
  'watchdog heal = unregister every worker + delete every cache + reload once (one consistent network bundle)');
ok(/boot-failure/.test(watchdog) && /SKIDZ FAILED TO START/.test(watchdog),
  'watchdog shows the honest failure surface after a failed heal instead of looping or sitting black');
ok(!/<script[^>]*type="module"[^>]*>[^<]*skidz\.bootHeal/.test(html),
  'the watchdog is a classic script, not a module — a dead module graph cannot take it down with it');

// --- 3. Every precache path exists, and every reachable module is precached
const shellBlock = sw.match(/const SHELL = \[([\s\S]*?)\]/);
ok(!!shellBlock, 'sw.js declares the SHELL precache list');
ok(/import \{ SHELL_MODULES \} from '\.\/js\/shell-modules\.js'/.test(sw),
  'sw.js takes the module list from the generated js/shell-modules.js (typed lists rot)');
const generatedSrc = readFileSync(join(CLIENT, 'js', 'shell-modules.js'), 'utf8');
const generatedBlock = generatedSrc.match(/export const SHELL_MODULES = \[([\s\S]*?)\];/);
ok(!!generatedBlock, 'js/shell-modules.js declares SHELL_MODULES');
const shellPaths = [
  ...[...shellBlock[1].matchAll(/'([^']+)'/g)].map(m => m[1]),
  ...[...generatedBlock[1].matchAll(/'([^']+)'/g)].map(m => m[1]),
]
  .map(p => p.replace(/^\.\//, '')).filter(p => p.length > 0);
ok(shellPaths.length >= 100, `SHELL precache list parsed (${shellPaths.length} entries)`);
for (const p of shellPaths) {
  ok(existsSync(join(CLIENT, p)) && statSync(join(CLIENT, p)).isFile(),
    `precache path exists in client/: ${p} (a miss rejects cache.addAll and the new worker never installs)`);
}

// The direction the v14 black screen needed: a module the page imports
// but the worker never caches is invisible online and fatal offline.
const shellSet = new Set(shellPaths);
const bootSpecs = [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map(m => m[1]);
const reachSpec = /(?:\bfrom|^\s*import|\bimport)\s*\(?\s*['"](\.{1,2}\/[^'"]+\.js)['"]/gm;
const reached = new Set();
const walk = [...bootSpecs];
while (walk.length) {
  const rel = walk.shift().replace(/^\.\//, '');
  if (reached.has(rel)) continue;
  reached.add(rel);
  const abs = join(CLIENT, rel);
  if (!existsSync(abs)) continue; // reported by the check above
  for (const m of readFileSync(abs, 'utf8').matchAll(reachSpec)) {
    const norm = relative(CLIENT, resolve(join(CLIENT, dirname(rel)), m[1])).split(sep).join('/');
    if (!reached.has(norm)) walk.push(norm);
  }
}
const uncached = [...reached].filter(p => !shellSet.has(p));
ok(reached.size >= 90, `boot module graph walked (${reached.size} modules from ${bootSpecs.join(', ')})`);
ok(uncached.length === 0,
  `every module reachable from index.html is precached (offline play links the graph)` +
  (uncached.length ? ` — MISSING: ${uncached.join(', ')}` : ''));
ok(shellSet.has('js/shell-modules.js'),
  'js/shell-modules.js precaches itself — sw.js imports it, and the graph walked from index.html never reaches it');

// 3b. Runtime asset cache covers every media extension actually shipped.
// The precache list is hand-curated per file, so new art formats arrive
// through the runtime path (sw.js staticResponse). isCacheableAsset +
// hasExpectedType are that path's whole gate: an extension missing there
// is fetched from the network every single time and never cached, which
// is how the 2026-12 webp art boards shipped uncacheable (the wall was
// text-only offline).
const MEDIA = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'mp3', 'ogg', 'wav', 'm4a']);
function* walkAssets(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walkAssets(p);
    else yield p;
  }
}
const shippedMediaExt = new Set();
for (const f of walkAssets(join(CLIENT, 'assets'))) {
  const ext = f.slice(f.lastIndexOf('.') + 1).toLowerCase();
  if (MEDIA.has(ext) && !f.endsWith('.sig')) shippedMediaExt.add(ext);
}
// Evaluate the worker's own extension regexes instead of parsing them, so
// `jpe?g` and `(?:png|webp)` alternations are covered the way a browser
// would actually see them.
function fnBody(name) {
  const m = sw.match(new RegExp('function ' + name + '\\([\\s\\S]*?\\n\\}'));
  return m ? m[0] : '';
}
function handledExts(body) {
  const out = new Set();
  for (const m of body.matchAll(/\/\\\.([^/]+?)\$\/([a-z]*)/g)) {
    const alt = m[1].replace(/^\(\?:/, '').replace(/\)$/, '');
    let re;
    try { re = new RegExp('^\\.(?:' + alt + ')$', m[2] || ''); } catch (_bad) { continue; }
    for (const e of MEDIA) if (re.test('.' + e)) out.add(e);
  }
  return out;
}
const cacheableExts = handledExts(fnBody('isCacheableAsset'));
const mimeExts = handledExts(fnBody('hasExpectedType'));
ok(shippedMediaExt.size >= 4, `media extensions shipped under client/assets: ${[...shippedMediaExt].sort().join(', ')}`);
for (const ext of [...shippedMediaExt].sort()) {
  ok(cacheableExts.has(ext),
    `sw.js isCacheableAsset caches .${ext} — a format in assets/ that its regex omits is refetched from the network forever, so it is network-only offline`);
  ok(mimeExts.has(ext),
    `sw.js hasExpectedType has a content-type branch for .${ext} — without one cache.put is skipped even when the extension passes`);
}

// --- 4. In-tree module link consistency ------------------------------
function* jsFiles(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* jsFiles(p);
    else if (e.name.endsWith('.js')) yield p;
  }
}
function exportsOf(src) {
  const names = new Set();
  for (const m of src.matchAll(/^\s*export\s+(?:async\s+)?(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm)) names.add(m[1]);
  for (const m of src.matchAll(/^\s*export\s*\{([^}]*)\}/gm)) {
    for (const part of m[1].split(',')) {
      const t = part.trim();
      if (!t) continue;
      const as = t.match(/\bas\s+([A-Za-z_$][\w$]*)$/);
      names.add(as ? as[1] : t.split(/\s+/)[0]);
    }
  }
  if (/^\s*export\s+default\b/m.test(src)) names.add('default');
  return names;
}
const modules = new Map();
for (const f of jsFiles(join(CLIENT, 'js'))) modules.set(resolve(f), readFileSync(f, 'utf8'));
const exportCache = new Map();
function exportsFor(path) {
  if (!exportCache.has(path)) exportCache.set(path, exportsOf(modules.get(path) || ''));
  return exportCache.get(path);
}
let importEdges = 0;
for (const [file, src] of modules) {
  for (const m of src.matchAll(/^\s*import\s+([\s\S]*?)\s+from\s+'([^']+)'/gm)) {
    const clause = m[1].trim();
    const spec = m[2];
    if (!spec.startsWith('.')) continue;
    const target = resolve(dirname(file), spec);
    if (!spec.endsWith('.js')) { // JSON data imports: existence is the whole contract
      ok(existsSync(target), `${file.slice(CLIENT.length)} imports ${spec} — target file exists`);
      continue;
    }
    ok(modules.has(target), `${file.slice(CLIENT.length)} imports ${spec} — target module exists`);
    if (!modules.has(target)) continue;
    const targetExports = exportsFor(target);
    const named = clause.match(/\{([^}]*)\}/);
    if (named) {
      for (const part of named[1].split(',')) {
        const t = part.trim();
        if (!t) continue;
        const name = t.split(/\s+as\s+/)[0].trim();
        importEdges++;
        ok(targetExports.has(name),
          `${file.slice(CLIENT.length)} imports { ${name} } from ${spec} — the export exists (the DISPLAY_TEXT_DIALS break was this check failing across versions)`);
      }
    }
    const defaultPart = clause.replace(/\{[^}]*\}/, '').replace(/^\*\s+as\s+\w+$/, '').trim().replace(/,$/, '');
    if (defaultPart && !clause.startsWith('*')) {
      importEdges++;
      ok(targetExports.has('default'), `${file.slice(CLIENT.length)} default-imports from ${spec} — a default export exists`);
    }
  }
}
ok(importEdges > 200, `link check covered the graph (${importEdges} named/default import edges)`);

console.log(`\nsw_guard_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
