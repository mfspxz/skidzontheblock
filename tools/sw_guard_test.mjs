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
import { join, dirname, resolve } from 'node:path';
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

// --- 3. Every precache path exists ----------------------------------
const shellBlock = sw.match(/const SHELL = \[([\s\S]*?)\]/);
ok(!!shellBlock, 'sw.js declares the SHELL precache list');
const shellPaths = [...shellBlock[1].matchAll(/'([^']+)'/g)]
  .map(m => m[1].replace(/^\.\//, '')).filter(p => p.length > 0);
ok(shellPaths.length >= 30, `SHELL precache list parsed (${shellPaths.length} entries)`);
for (const p of shellPaths) {
  ok(existsSync(join(CLIENT, p)) && statSync(join(CLIENT, p)).isFile(),
    `precache path exists in client/: ${p} (a miss rejects cache.addAll and the new worker never installs)`);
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
