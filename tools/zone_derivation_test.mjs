// Headless acceptance test — POPULATION PASS Unit 1: DERIVED ZONES
// (Lane C, Wave 13).
//
// The principal's order: the six corners are set pieces he
// filled out from memory — "that's ONE corner of many; figure
// out how to populate the REST of the fucking DTES
// appropriately." The corner compiler (build-corners.rs) now
// derives a zone for every qualifying block face across the
// whole map from the real place data, generalizing the set
// pieces' vocabulary. This test proves the derivation's
// contract against the shipped record and the runtime:
//
//   COVERAGE   every one of the 895 places stands inside some
//              zone (set piece or derived) through the runtime
//              (zoneAtAll), or is listed in the record's
//              openStreets with a reason — and every listed
//              open-street place stands in NO zone (the ledger
//              is exact both ways; covered + open == 895).
//   SUPREMACY  no derived zone overlaps a set piece, and no
//              two derived zones overlap (exact rect
//              arithmetic — every poly in the record is an
//              axis-aligned rect).
//   PROVENANCE every derived zone carries its derivation:
//              face, rule, trace, member places; its rules
//              text starts "derived:" (compiler sentences
//              never masquerade as the principal's words).
//   KINDS      every derived kind is present, named with its
//              zone count and member-place count.
//   SROs       all seven SRO sites stand in a zone, and the
//              runtime resolution matches the record's own
//              disposition ledger.
//   DETERMINISM recompiling from the committed anchors
//              reproduces client/data/corners.json byte for
//              byte (the prebuilt compiler binary is run from
//              the repo root; a missing binary fails loudly).
//
// Run: node tools/zone_derivation_test.mjs
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  CORNER_ZONES, DERIVED_ZONES, ALL_ZONES, OPEN_STREETS,
  zoneAt, zoneAtAll, zoneById, pointInPolygon,
} from '../client/js/v1-corners.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const record = JSON.parse(readFileSync(path.join(repoRoot, 'client/data/corners.json'), 'utf8'));
const anchors = JSON.parse(readFileSync(path.join(repoRoot, 'data/derived-anchors.json'), 'utf8'));

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// ---------- the layers load ----------
console.log('population pass: derived layer loads');
ok(CORNER_ZONES.length === 6, 'the six set pieces are untouched (6 zones)');
ok(DERIVED_ZONES.length > 0, `the derived layer loads (${DERIVED_ZONES.length} zones)`);
ok(ALL_ZONES.length === CORNER_ZONES.length + DERIVED_ZONES.length, 'ALL_ZONES is both layers');
ok(record.meta.derived && record.meta.derived.placesTotal === anchors.places.length,
  'the record accounts for every anchored place');

// ---------- coverage: the ledger is exact both ways ----------
console.log('coverage: every place zoned or named open, with its reason');
// place names repeat (six Tim Hortons); the ledger key is
// name + position
const keyOf = (p) => `${p.name}|${Math.round(p.x)}|${Math.round(p.y)}`;
const openByKey = new Map(OPEN_STREETS.map((o) => [keyOf(o), o]));
let covered = 0;
let ledgered = 0;
for (const p of anchors.places) {
  const zone = zoneAtAll(p.x, p.y);
  if (zone) {
    covered += 1;
    if (openByKey.has(keyOf(p))) {
      ok(false, `${p.name} is both covered (${zone.id}) and listed open`);
    }
  } else if (openByKey.has(keyOf(p))) {
    ledgered += 1;
    const entry = openByKey.get(keyOf(p));
    if (!(entry.reason && entry.reason.length > 0)) ok(false, `${p.name} is open without a reason`);
  } else {
    ok(false, `${p.name} (${p.kind}) at ${Math.round(p.x)},${Math.round(p.y)} is in no zone and not ledgered open`);
  }
}
ok(covered + ledgered === anchors.places.length,
  `covered (${covered}) + open (${ledgered}) == ${anchors.places.length} places exactly`);
ok(covered === record.meta.derived.placesCovered,
  `runtime coverage matches the compiler's ledger (${record.meta.derived.placesCovered})`);
ok(OPEN_STREETS.length === ledgered, 'every openStreets entry is a real uncovered place');
for (const o of OPEN_STREETS) {
  if (zoneAtAll(o.x, o.y)) ok(false, `open-street entry ${o.name} actually stands in ${zoneAtAll(o.x, o.y).id}`);
}
ok(true, 'no open-street entry stands inside a zone');

// ---------- supremacy: derived ground never touches set pieces ----------
console.log('supremacy: no derived zone overlaps a set piece or another derived zone');
function rectOf(poly) {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
function overlapArea(a, b) {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  return w > 0 && h > 0 ? w * h : 0;
}
ok(ALL_ZONES.every((z) => z.poly.length === 4), 'every zone poly is a rect (4 points)');
const setRects = CORNER_ZONES.map((z) => ({ id: z.id, r: rectOf(z.poly) }));
const derRects = DERIVED_ZONES.map((z) => ({ id: z.id, r: rectOf(z.poly) }));
let overlaps = 0;
for (const d of derRects) {
  for (const s of setRects) if (overlapArea(d.r, s.r) > 0) { overlaps += 1; console.error(`  overlap: ${d.id} × ${s.id}`); }
}
ok(overlaps === 0, 'no derived zone overlaps any set piece');
overlaps = 0;
for (let i = 0; i < derRects.length; i += 1) {
  for (let j = i + 1; j < derRects.length; j += 1) {
    if (overlapArea(derRects[i].r, derRects[j].r) > 0) { overlaps += 1; console.error(`  overlap: ${derRects[i].id} × ${derRects[j].id}`); }
  }
}
ok(overlaps === 0, 'no two derived zones overlap');

// ---------- provenance ----------
console.log('provenance: every derived zone is data with a derivation');
const RULES = ['R1', 'R2', 'R3', 'R4', 'R5', 'R5b', 'R6'];
ok(DERIVED_ZONES.every((z) => z.derived
  && z.derived.face && RULES.includes(z.derived.rule)
  && z.derived.trace && z.derived.trace.length > 0
  && Array.isArray(z.derived.members)
  && z.derived.memberCount === z.derived.members.length),
  'every derived zone carries face, rule, trace and its member places');
ok(DERIVED_ZONES.every((z) => z.rules.length === 1 && z.rules[0].startsWith('derived:')),
  'every derived zone\'s rules text is the compiler\'s sentence, marked "derived:"');
ok(DERIVED_ZONES.every((z) => zoneById(z.id) === z), 'zoneById resolves every derived zone');
ok(CORNER_ZONES.every((z) => !z.derived), 'set pieces carry no derivation (they are authored)');

// ---------- kinds present, named with counts ----------
console.log('kinds: each derived kind present on the map');
const byKind = new Map();
for (const z of DERIVED_ZONES) {
  const e = byKind.get(z.kind) || { zones: 0, members: 0 };
  e.zones += 1;
  e.members += z.memberCount;
  byKind.set(z.kind, e);
}
for (const kind of ['retail-frontage', 'bar-frontage', 'service-ground', 'anchored-retail', 'doorway-ground', 'bench-ground']) {
  const e = byKind.get(kind);
  ok(!!e, `${kind}: ${e ? e.zones : 0} zones, ${e ? e.members : 0} member places`);
}

// ---------- SROs ----------
console.log('SROs: every site stands in a zone, matching the disposition ledger');
const disposition = new Map((record.meta.derived.sroDisposition || []).map((s) => [s.id, s.ground]));
ok(disposition.size === anchors.sros.length, 'the record dispositions every SRO site');
for (const s of anchors.sros) {
  const zone = zoneAtAll(s.x, s.y);
  ok(!!zone, `${s.id} (${s.name}) stands in a zone`);
  // the disposition ground reads "set piece <id>" / "derived zone <id>"
  const groundId = (disposition.get(s.id) || '').replace(/^(set piece|derived zone) /, '');
  if (zone) ok(groundId === zone.id, `${s.id} resolves to its disposition ground (${zone.id})`);
}

// ---------- the set-piece frame assertions still hold ----------
console.log('set pieces: the Wave 10 frame assertions still hold');
ok(zoneAt(162363, 138488)?.id === 'carnegie_sw', 'the Carnegie Centre place stands in carnegie_sw');
ok(zoneAt(162586, 137111) === null, 'the intersection itself belongs to no set piece');
ok(zoneAt(165053, 137528)?.id === 'merch_block_south', 'the blanket row ground is merch_block_south');
ok(pointInPolygon(162811, 137096, zoneById('hastings-street_e_cordova-street-hastings-street')?.poly || [])
  || !!zoneAtAll(162811, 137096), 'Owl Drugs stands in zoned ground (its corner square is claimed)');

// ---------- determinism ----------
console.log('determinism: two compiles byte-identical');
const recordPath = path.join(repoRoot, 'client/data/corners.json');
const before = createHash('sha256').update(readFileSync(recordPath)).digest('hex');
// Absent compiler is a named BLOCKER, not a FAIL: a suite that cannot
// run its determinism leg must never be quotable as green. Exit 2 is the
// sweep's "not run" code — distinct from 1 ("ran, something broke").
const EXE = process.platform === 'win32' ? '.exe' : '';
const compilerPath = path.join(repoRoot, 'tools/rust/target/release/build-corners' + EXE);
const nativeDep = path.join(repoRoot, '..', 'organelles', 'crates', 'ref-https-transport');
if (!existsSync(compilerPath)) {
  console.log(`\nzone_derivation_test: ${checks} checks, BLOCKER — determinism leg NOT RUN.`);
  console.log('  missing binary: tools/rust/target/release/build-corners' + EXE);
  console.log('  build it:     cd tools/rust && cargo build --release');
  if (!existsSync(nativeDep)) {
    console.log('  why it cannot build here: tools/rust/Cargo.toml:94 declares'
      + ' ref-https-transport = { path = "../../../organelles/crates/ref-https-transport" }'
      + ` and that sibling workspace is absent on this machine (${nativeDep}).`);
    console.log('  GAP — the Rust anchors were not compiled or compared on this host.');
  }
  process.exit(2);
}
let compiled = true;
try {
  execFileSync(compilerPath, [], { cwd: repoRoot, stdio: 'pipe' });
} catch (e) {
  compiled = false;
  console.error('  compiler run failed:', e.message.split('\n')[0]);
}
ok(compiled, 'the corner compiler runs from the committed anchors');
if (compiled) {
  const after = createHash('sha256').update(readFileSync(recordPath)).digest('hex');
  ok(before === after, 'recompiling reproduces the shipped record byte for byte');
}

console.log(`\nzone_derivation_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
