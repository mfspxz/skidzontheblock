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
//   node tools/freeze.mjs --version 20 --check   (rebuild in a scratch tree,
//     recompute the inventory, compare it against the shipped manifest, write
//     nothing and touch nothing under dist/)
// Exit: 0 verified, 1 inventory mismatch, 2 the tool itself could not run.
//
// Writes dist/, which is gitignored EXCEPT for dist/BUNDLE-MANIFEST.txt —
// that one file is force-tracked on purpose, so the integrity claim a release
// makes travels with the repo and is publicly diffable. Prints a one-line
// JSON summary.

import { cpSync, rmSync, readdirSync, readFileSync, writeFileSync, statSync, mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLIENT = path.join(ROOT, 'client');

const argv = process.argv.slice(2);
function arg(name, dflt = null) {
  const i = argv.indexOf(`--${name}`);
  return i !== -1 && argv[i + 1] !== undefined ? argv[i + 1] : dflt;
}
const checkOnly = argv.includes('--check');
// --check builds into a scratch tree. It used to rebuild dist/ in place
// before honouring its own flag, so the act of verifying a release deleted
// the release — and dist/BUNDLE-MANIFEST.txt is tracked, so it deleted a
// committed file.
const DIST = checkOnly
  ? mkdtempSync(path.join(tmpdir(), 'skidz-freeze-check-'))
  : path.join(ROOT, 'dist');
const SHIPPED_MANIFEST = path.join(ROOT, 'dist', 'BUNDLE-MANIFEST.txt');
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

// The manifest carries which legs could run on THIS host. A suite that
// exits 2 because a dependency was absent is not a pass, and the only
// honest place to say so is beside the Build-Id that quotes the suites:
// otherwise a copied manifest reads green on a machine where half the
// gates never ran. Probed live at assembly by tools/tooling_status.mjs.
function toolingLedger() {
  let out = '';
  let code = 0;
  try {
    out = execFileSync(process.execPath, [path.join(ROOT, 'tools', 'tooling_status.mjs')],
      { encoding: 'utf8', stdio: 'pipe', timeout: 600000 });
  } catch (err) {
    out = String(err.stdout || '');
    code = typeof err.status === 'number' ? err.status : 1;
  }
  // The ledger pads its tag ("ok  id:", "GAP id:") — one space would
  // silently drop every passing row and print a manifest of gaps.
  const rows = [...out.matchAll(/^ {2}(ok|GAP|opt)\s+(\S+):\s+(.*)$/gm)]
    .map((m) => `${m[1] === 'ok' ? 'present' : m[1] === 'GAP' ? 'GAP' : 'optional-absent'} ${m[2]} — ${m[3]}`);
  const summary = (out.match(/tooling_status: .*$/m) || ['probe produced no summary line'])[0];
  return { rows, code, summary };
}
let tooling = { rows: [], code: 0, summary: 'not probed' };
const fields = {
  version, buildId, inventorySha256: inventory, count: files.length, bytes,
  title: arg('title', `SkidZ on the Block — WO-011 offline bundle (v${version})`),
  gate: arg('gate', 'GAP — pass --gate "suite result; suite result" to record what this freeze was gated on.'),
  assembled: arg('assembled', `${new Date().toISOString().slice(0, 10)} by tools/freeze.mjs`),
  provenance: arg('provenance', 'GAP — pass --provenance to record the worktree/branch the bundle was assembled in.'),
};
// manifestText interpolates these by name. A key that does not exist on the
// object used to print the word "undefined" into the integrity field of a
// shipped bundle (v20 shipped `Inventory-Sha256: undefined`), because nothing
// compared the resolved value against the field list. Now the field list is
// declared and every one of them has to resolve.
const MANIFEST_FIELDS = ['title', 'buildId', 'inventorySha256', 'assembled', 'gate',
  'provenance', 'count', 'bytes', 'version'];
const unresolved = MANIFEST_FIELDS.filter((k) => fields[k] === undefined
  || fields[k] === null || fields[k] === '');
if (unresolved.length) {
  console.error(`freeze.mjs: manifest field(s) unresolved: ${unresolved.join(', ')} — refusing to write a manifest with a hole in it`);
  process.exit(2);
}
if (!checkOnly) {
  writeFileSync(cfg, stamped, 'utf8');
  mkdirSync(DIST, { recursive: true });
  const manifestPath = path.join(DIST, 'BUNDLE-MANIFEST.txt');
  // Two writes, one manifest. The ledger probes dist/js/config.js and
  // dist/BUNDLE-MANIFEST.txt, so it can only run after dist exists —
  // probing mid-rebuild reported "GAP bundle-frozen: nothing is frozen"
  // about the freeze that was in progress. Pass one writes the manifest
  // with a stub block, the probe runs against the finished dist, pass two
  // rewrites it with the ledger. Deterministic either way: the inventory
  // excludes the manifest, so the Build-Id cannot move between passes.
  writeFileSync(manifestPath, manifestText({ ...fields, tooling }), 'utf8');
  tooling = toolingLedger();
  writeFileSync(manifestPath, manifestText({ ...fields, tooling }), 'utf8');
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

if (checkOnly) {
  // This is the gate the freeze never had: recompute the digest from client/
  // and compare it against the value the tracked manifest claims. Prose in the
  // manifest that says "inventory verified by construction" is only worth the
  // bytes once something actually re-derives it.
  let recorded = null;
  try {
    recorded = (readFileSync(SHIPPED_MANIFEST, 'utf8').match(/^Inventory-Sha256: (\S+)$/m) || [])[1] || null;
  } catch {
    recorded = null;
  }
  rmSync(DIST, { recursive: true, force: true });
  if (!recorded) {
    console.error('freeze.mjs --check: dist/BUNDLE-MANIFEST.txt is absent or declares no Inventory-Sha256 — nothing to verify against');
    process.exit(2);
  }
  if (recorded !== inventory) {
    console.error(`freeze.mjs --check: INVENTORY MISMATCH — shipped manifest says ${recorded}, this tree recomputes to ${inventory}`);
    process.exit(1);
  }
  console.log(JSON.stringify({
    check: 'PASS', buildId, inventorySha256: inventory,
    matchesShippedManifest: true, contentFiles: files.length, contentBytes: bytes,
    mb: +(bytes / 1048576).toFixed(1), sigSidecarsRemoved: sigSidecars.length,
    scratch: 'dist/ untouched',
  }));
  process.exit(0);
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
Tooling at assembly (host=${process.platform}, node=${process.version}): ${o.tooling.summary}. Re-derive with "node tools/tooling_status.mjs". A leg listed GAP here did not run on this host, whatever the Gate line above quotes for it.
${o.tooling.rows.map((r) => `  - ${r}`).join('\n')}
Working-tree provenance: ${o.provenance}
`;
}
