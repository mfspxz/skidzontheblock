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
// was absent from that precache, arrived fresh from the network as v14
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
//   2. The classic failure UI survives a broken module graph without
//      erasing origin-wide caches or registrations.
//   3. The precache covers the full static game startup graph.
//   4. The module graph is link-consistent IN TREE: every named
//      import in every client module names an export its
//      target actually provides — the in-tree form of the
//      DISPLAY_TEXT_DIALS break.
//
// Run: node tools/sw_guard_test.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve, sep } from 'node:path';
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
const watchdogAt = html.indexOf('id="skidz-paint-watch"');
const mainModuleAt = html.indexOf('src="js/main.js"');
ok(watchdogAt >= 0 && mainModuleAt > watchdogAt, 'the watchdog precedes the module loader');
const watchdog = html.slice(html.lastIndexOf('<script', watchdogAt), html.indexOf('</script>', watchdogAt));
ok(!/type="module"/.test(watchdog) && /gameReady/.test(watchdog) && /getImageData/.test(watchdog),
  'classic watchdog checks rendered pixels independently of module linking');
ok(html.includes('id="boot-failure"') && html.includes('id="boot-retry"') && /location\.reload\(/.test(watchdog),
  'watchdog exposes a visible failure and explicit retry');
ok(!/\.unregister\(|caches\.delete\(|getRegistrations\(/.test(html),
  'a broken page cannot purge registrations or shared storage');

// --- 3. Trace the boot graph, including static JSON imports -----------------
const shellBlock = sw.match(/const SHELL = \[([\s\S]*?)\]/);
ok(!!shellBlock, 'sw.js declares the SHELL precache list');
const shellPaths = [...shellBlock[1].matchAll(/'([^']+)'/g)].map(m => m[1].replace(/^\.\//, ''));
const shell = new Set(shellPaths.map(p => resolve(CLIENT, p)));
ok(shell.size === shellPaths.length, 'no duplicate precache paths');
for (const p of shell) {
  ok(p.startsWith(CLIENT + sep) && existsSync(p) && statSync(p).isFile(), 'local precache member ' + p);
}
const boot = new Set(['index.html', 'data/elevation.json'].map(p => join(CLIENT, p)));
for (const m of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"']+)["']/g)) {
  if (!m[1].startsWith('http')) boot.add(resolve(CLIENT, m[1].replace(/^\//, '')));
}
for (const file of boot) {
  ok(shell.has(file), 'offline startup includes ' + file.slice(CLIENT.length));
  if (!existsSync(file)) continue;
  const source = readFileSync(file, 'utf8');
  if (file.endsWith('.json')) JSON.parse(source);
  if (!file.endsWith('.js')) continue;
  for (const m of source.matchAll(/^\s*(?:import|export)\s+(?:[^;"']*?\bfrom\s*)?["'](\.[^"']+)["']/gm)) {
    boot.add(resolve(dirname(file), m[1]));
  }
}
ok(boot.size > 100, 'traced static client entry points and imports');
console.log(`Offline graph covers ${boot.size} files, including ${[...boot].filter(p => p.endsWith('.json')).length} JSON files`);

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
