// Proves the SVG purge holds: no SVG art anywhere, every manifest asset ref
// resolves, and no Godot import sidecar points at a deleted source.
// No dependencies, so it runs from any checkout: node tools/svg_purge_audit.mjs
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SKIP = new Set(['.git', 'node_modules', 'dist', '.godot']);
const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP.has(e.name)) walk(join(dir, e.name));
    } else if (e.isFile()) {
      files.push(join(dir, e.name));
    }
  }
})(ROOT);
const rel = (p) => p.slice(ROOT.length + 1).replace(/\\/g, '/');
const exists = (p) => { try { return statSync(join(ROOT, p)).isFile(); } catch { return false; } };

const svgs = files.filter((p) => p.toLowerCase().endsWith('.svg')).map(rel);
const pngs = files.filter((p) => p.toLowerCase().endsWith('.png')).map(rel);
const imports = files.map(rel).filter((p) => p.endsWith('.import'));
const staleImports = imports.filter((p) => !exists(p.slice(0, -'.import'.length)));
const orphanUids = files.map(rel).filter((p) => p.endsWith('.uid') && !exists(p.slice(0, -4)));

// Manifest refs are written "assets/<rest>" and live under godot/, godot-assets/ or client/.
const REF = /"((?:res:\/\/)?assets\/[A-Za-z0-9_./-]+\.(?:png|svg|jpg|jpeg|wav))"/g;
function resolve(ref) {
  const clean = ref.replace('res://', '');
  if (!clean.startsWith('assets/')) return exists(clean) ? clean : null;
  const rest = clean.slice('assets/'.length);
  for (const c of [`godot/assets/${rest}`, `godot/${rest}`, `godot-assets/${rest}`, `client/${clean}`, clean]) {
    if (exists(c)) return c;
  }
  return null;
}
const manifests = files.map(rel).filter((p) => p.endsWith('.json') && (p.startsWith('godot/') || p.startsWith('godot-assets/')));
const refs = new Map();
for (const m of manifests) {
  for (const x of readFileSync(join(ROOT, m), 'utf8').matchAll(REF)) {
    if (!refs.has(x[1])) refs.set(x[1], m);
  }
}
const svgRefs = [...refs.keys()].filter((r) => r.endsWith('.svg'));
const unresolved = [...refs.keys()].filter((r) => !resolve(r));

const jsonErrors = [];
const bomFiles = [];
for (const m of manifests) {
  const raw = readFileSync(join(ROOT, m), 'utf8');
  if (raw.charCodeAt(0) === 0xfeff) bomFiles.push(m);
  try { JSON.parse(raw); } catch (e) {
    try { JSON.parse(raw.replace(/^\uFEFF/, '')); } catch { jsonErrors.push(`${m}: ${e.message}`); }
  }
}

const report = {
  root: ROOT.replace(/\\/g, '/'),
  files: files.length,
  svgArtFiles: svgs.length,
  pngFiles: pngs.length,
  godotManifests: manifests.length,
  manifestRefs: refs.size,
  svgRefsRemaining: svgRefs.length,
  unresolvedRefs: unresolved.length,
  staleImportSidecars: staleImports.length,
  orphanUidSidecars: orphanUids.length,
  invalidJson: jsonErrors.length,
  bomManifests: bomFiles.length,
};
console.log(JSON.stringify(report, null, 1));
for (const [k, v] of [['svg', svgs], ['unresolved', unresolved], ['staleSidecar', staleImports], ['orphanUid', orphanUids], ['badJson', jsonErrors], ['bomOnly', bomFiles]]) {
  for (const x of v.slice(0, 10)) console.log(`  ${k}: ${x}`);
}
// A zero-hit report from a broken scan looks identical to a clean tree, so the
// scan itself is gated: too few files or too few refs means it did not see the repo.
const MIN_FILES = Number(process.env.AUDIT_MIN_FILES || 4000);
const MIN_REFS = Number(process.env.AUDIT_MIN_REFS || 100);
const coverage = files.length >= MIN_FILES && refs.size >= MIN_REFS;
console.log(`coverage floor: files>=${MIN_FILES} got ${files.length}; refs>=${MIN_REFS} got ${refs.size} -> ${coverage ? 'OK' : 'SCAN TOO SMALL'}`);
const ok = coverage && !svgs.length && !svgRefs.length && !unresolved.length && !staleImports.length && !orphanUids.length && !jsonErrors.length;
console.log(ok ? 'SVG PURGE AUDIT: ALL PASS' : 'SVG PURGE AUDIT: FAIL');
process.exit(ok ? 0 : 1);
