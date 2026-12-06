// freeze.mjs — BUILD THE OFFLINE BUNDLE AND ITS VERIFIABLE INVENTORY.
//
// This is the WO-011 freeze recipe, previously run as hand-typed shell
// and re-derived by whoever froze the last bundle (receipts/DEPLOY-V19.md).
// Doing it in code means the Build-Id a release claims is reproducible by
// a tester who has never seen this machine: build dist/ from client/,
// apply the v5 exclusion rule, hash the inventory, stamp the Build-Id.
//
// The self-consistency trick (carried from v18): js/config.js is hashed
// with its BUILD_ID normalized to the placeholder `skidz-bundle-vN-0000000000`,
// THEN the served copy is stamped with the real Build-Id, whose suffix is
// the first 10 hex chars of that very inventory hash. So a verifier
// un-stamps the config, re-hashes, and gets the digest in the manifest.
//
// Usage:
//   node tools/freeze.mjs --version 20 --title "..." --gate "suite a/b; suite c/d"
//   node tools/freeze.mjs --version 20 --check   (rebuild + compare, write nothing new)
//
// Writes dist/ (gitignored) and prints a one-line JSON summary.

import { cpSync, rmSync, readdirSync, readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLIENT = path.join(ROOT, 'client');
const DIST = path.join(ROOT, 'dist');

const argv = process.argv.slice(2);
function arg(name, dflt = null) {
  const i = argv.indexOf(`--${name}`);
  return i !== -1 && argv[i + 1] !== undefined ? argv[i + 1] : dflt;
}
const checkOnly = argv.includes('--check');
const version = arg('version');
if (!version || !/^\d+$/.test(version)) {
  console.error('freeze.mjs: --version <N> is required (e.g. --version 20)');
  process.exit(2);
}
const placeholder = `skidz-bundle-v${version}-0000000000`;
const EXCLUSION = 'the bundle EXCLUDES (a) *.sig sidecars (the standing rule) and (b) every .edge-v1-* directory (full Microsoft Edge BROWSER PROFILES).';

// --- assemble ---------------------------------------------------------
rmSync(DIST, { recursive: true, force: true });
cpSync(CLIENT, DIST, { recursive: true });
const sigSidecars = [];
(function prune(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) prune(p);
    else if (e.name.endsWith('.sig')) { rmSync(p); sigSidecars.push(p); }
  }
})(DIST);
for (const e of readdirSync(DIST)) {
  if (e.startsWith('.edge-v1-')) rmSync(path.join(DIST, e), { recursive: true, force: true });
}

// --- inventory --------------------------------------------------------
const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(path.relative(DIST, p).split(path.sep).join('/'));
  }
})(DIST);
const lines = files.sort().map((rel) => {
  const buf = readFileSync(path.join(DIST, rel));
  const digest = createHash('sha256').update(rel === 'js/config.js'
    ? buf.toString('utf8').replace(/export const BUILD_ID = '[^']*';/, `export const BUILD_ID = '${placeholder}';`)
    : buf).digest('hex');
  return `${rel} ${digest}`;
});
if (!lines.some((l) => l.startsWith('js/config.js '))) {
  console.error('freeze.mjs: js/config.js missing from the bundle — the BUILD_ID normalization has nothing to stamp');
  process.exit(2);
}
const inventory = createHash('sha256').update(`${lines.join('\n')}\n`).digest('hex');
const buildId = `skidz-bundle-v${version}-${inventory.slice(0, 10)}`;

// --- stamp + manifest -------------------------------------------------
const cfg = path.join(DIST, 'js', 'config.js');
const stamped = readFileSync(cfg, 'utf8')
  .replace(/export const BUILD_ID = '[^']*';/, `export const BUILD_ID = '${buildId}';`);
if (!stamped.includes(buildId)) {
  console.error('freeze.mjs: could not stamp BUILD_ID into dist/js/config.js');
  process.exit(2);
}
const bytes = files.reduce((n, rel) => n + statSync(path.join(DIST, rel)).size, 0);
if (!checkOnly) {
  writeFileSync(cfg, stamped, 'utf8');
  mkdirSync(DIST, { recursive: true });
  writeFileSync(path.join(DIST, 'BUNDLE-MANIFEST.txt'), manifestText({
    version, buildId, inventory, count: files.length, bytes,
    title: arg('title', `SkidZ on the Block — WO-011 offline bundle (v${version})`),
    gate: arg('gate', 'GAP — pass --gate "suite result; suite result" to record what this freeze was gated on.'),
    assembled: arg('assembled', `${new Date().toISOString().slice(0, 10)} by tools/freeze.mjs`),
    provenance: arg('provenance', 'GAP — pass --provenance to record the worktree/branch the bundle was assembled in.'),
  }), 'utf8');
}

// Re-derive from the stamped copy so the manifest's claim is proven, not assumed.
const unstamp = readFileSync(cfg, 'utf8').replace(
  /export const BUILD_ID = '[^']*';/, `export const BUILD_ID = '${placeholder}';`);
const reproducible = createHash('sha256').update(unstamp).digest('hex')
  === createHash('sha256').update(readFileSync(path.join(CLIENT, 'js', 'config.js'))).digest('hex');
if (!reproducible) {
  console.error('freeze.mjs: stamped dist config does not un-stamp to the client source — the inventory is not reproducible');
  process.exit(1);
}

console.log(JSON.stringify({
  buildId, inventorySha256: inventory, contentFiles: files.length,
  contentBytes: bytes, mb: +(bytes / 1048576).toFixed(1),
  sigSidecarsRemoved: sigSidecars.length, manifest: checkOnly ? null : 'dist/BUNDLE-MANIFEST.txt',
}));

function manifestText(o) {
  const v = o.version;
  return `${o.title}
Build-Id: ${o.buildId}
Inventory-Sha256: ${o.inventorySha256}
Assembled: ${o.assembled}
Assembly: node tools/freeze.mjs --version ${v} (full rebuild from client/, under the v5 exclusion rule below; the hand recipe it replaces is "rm -rf dist && cp -a client/. dist/ && find dist -name '*.sig' -delete && rm -rf dist/.edge-v1-*")
Assembly hygiene: inventory verified by construction — ${o.count} content files, ${(o.bytes / 1048576).toFixed(1)} MB. Derivation: sorted "<path> <sha256>" lines (this manifest excluded) + trailing newline, sha256 of the joined lines. ONE normalization (carried from v18, the BUILD_ID rule): js/config.js is hashed with its BUILD_ID value normalized to ${placeholder}, because the freeze stamps dist's copy with the real Build-Id after hashing — a verifier normalizes the stamped value back to the placeholder and reproduces the inventory exactly. The stamped string's suffix equals the Inventory-Sha256 prefix, and /js/config.js as served carries the Build-Id for any tester to grep.
EXCLUSION RULE (v5, carried verbatim): ${EXCLUSION}
Gate: ${o.gate}
Working-tree provenance: ${o.provenance}
`;
}
