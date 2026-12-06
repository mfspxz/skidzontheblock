#!/usr/bin/env node
// Re-derives the corner-zone coverage claim from the shipped files alone.
//
//   client/data/corners.json   the compiled zone record (authored + derived)
//   data/derived-anchors.json  the place rows the record was compiled from
//   client/js/dtes-places.js   the place rows the game ships
//
// Coverage is what the compiler says it is (tools/rust/src/bin/build-corners.rs,
// "coverage: the ledger must be exact"): a place is covered when its point is
// inside a set-piece rect, otherwise inside an emitted derived rect. The
// per-zone `derived.members` lists are a different relation — the nearest-face
// dealing band — so they are reported separately and never summed as coverage.
//
// Exits 0 when the recomputation reproduces meta.derived exactly, 1 when it
// does not, 2 when an input file is absent.

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MISSING = [];

function loadJson(rel) {
  const p = join(ROOT, rel);
  if (!existsSync(p)) { MISSING.push(rel); return null; }
  return JSON.parse(readFileSync(p, 'utf8'));
}

const corners = loadJson('client/data/corners.json');
const anchors = loadJson('data/derived-anchors.json');
if (MISSING.length) {
  console.error('GAP — input absent from this tree: ' + MISSING.join(', '));
  console.error('Coverage cannot be re-derived here. Exit 2 (dependency absent), not a pass.');
  process.exit(2);
}

function inside(poly, x, y) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

const authored = (corners.zones || []).filter((z) => Array.isArray(z.poly) && z.poly.length >= 3);
const derived = (corners.derivedZones || []).filter((z) => Array.isArray(z.poly) && z.poly.length >= 3);
const openList = corners.openStreets || [];

let inSet = 0;
let inDerived = 0;
let uncovered = 0;
for (const p of anchors.places) {
  const set = authored.some((z) => inside(z.poly, p.x, p.y));
  const der = !set && derived.some((z) => inside(z.poly, p.x, p.y));
  if (set) inSet += 1;
  if (der) inDerived += 1;
  if (!set && !der) uncovered += 1;
}
const covered = inSet + inDerived;

// The members lists, measured for what they are.
const memberRows = derived.reduce((a, z) => a + (((z.derived || {}).members) || []).length, 0);
const memberNames = new Set(derived.flatMap((z) => ((z.derived || {}).members) || []));

// A place is honestly accounted for if it is inside a rect or named in
// openStreets at its own coordinates.
const openAt = (p) => openList.some((o) => o.name === p.name
  && Math.abs(o.x - p.x) < 0.6 && Math.abs(o.y - p.y) < 0.6);
const unaccounted = anchors.places.filter((p) => !openAt(p))
  .filter((p) => !(authored.some((z) => inside(z.poly, p.x, p.y))
    || derived.some((z) => inside(z.poly, p.x, p.y))))
  .map((p) => p.name);

const stamp = (corners.meta && corners.meta.derived) || {};
console.log('rects in the record       : ' + authored.length + ' authored set pieces + ' +
  derived.length + ' derived zones');
console.log('point-in-rect covered     : ' + covered +
  '  (set pieces ' + inSet + ' + derived zones ' + inDerived + ')');
console.log('openStreets entries       : ' + openList.length);
console.log('anchor rows               : ' + anchors.places.length + ' at ' +
  anchors.scale_px_per_m + ' px/m, world ' + anchors.world.width + ' x ' + anchors.world.height + ' px');
console.log('ledger covered + open     : ' + (covered + openList.length) +
  (covered + openList.length === anchors.places.length ? ' == total (exact)' : ' != total'));
console.log('places in neither         : ' + unaccounted.length +
  (unaccounted.length ? ' -> ' + unaccounted.join(', ') : ''));
console.log('--- separately, the dealing band (not coverage) ---');
console.log('derived member rows       : ' + memberRows + ' entries, ' +
  memberNames.size + ' distinct names — nearest-face membership, so a place inside a');
console.log('                            rect with no band link is covered but not a member');
console.log("--- the record's own stamp ---");
console.log('stamp                     : ' + stamp.placesCovered + ' of ' + stamp.placesTotal +
  ', openStreet ' + stamp.openStreet + ', derivedZones ' + stamp.derivedZones +
  ', facesClassified ' + stamp.facesClassified + ', facesBuilt ' + stamp.facesBuilt);

const agrees = stamp.placesCovered === covered && stamp.placesTotal === anchors.places.length
  && stamp.openStreet === openList.length;
console.log(agrees
  ? 'RESULT: coverage reproduces the stamp exactly — the claim is measured, not quoted.'
  : 'RESULT: recomputation does NOT reproduce the stamp — treat the stamped figure as unverified.');

const places = join(ROOT, 'client/js/dtes-places.js');
if (existsSync(places)) {
  const mod = await import(pathToFileURL(places).href);
  const shipped = ((mod.DTES_DATA || (mod.default || {}).DTES_DATA || {}).places) || [];
  console.log('--- anchor file vs the shipped game ---');
  console.log('dtes-places.js          : ' + shipped.length + ' places; the zone record was compiled over ' +
    anchors.places.length + ' — a drift of ' + (shipped.length - anchors.places.length) +
    ' places the record has never seen');
}

process.exit(agrees && !unaccounted.length ? 0 : 1);
