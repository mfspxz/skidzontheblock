// MEASURE THE BAKED GEOMETRY FRAME (G-55).
//
// client/js/dtes-geometry.js carries no meta block, so its projection
// frame can only be recovered from evidence. This joins every
// DTES_BUILDINGS centroid to its own OSM way geometry in
// data/osm-dtes-core-raw.json and least-squares fits
//   x = a*lon + b,  y = c*lat + d
// then reports the implied scale, the implied origin, and the offset
// from PROJ32 — the frame client/js/map.js actually projects with.
//
// Run from the repo root:  node tools/measure_geometry_frame.mjs
// Exit codes: 0 the fit is exact (residual under 1 px); 2 the join is
// too thin to fit anything, which is a GAP and not a result.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MPD = 111320;
const PPM = 32, OLA = 49.32, OLO = -123.17;          // PROJ32, per client/js/map.js
const LONK = MPD * Math.cos(OLA * Math.PI / 180) * PPM;
const LATK = MPD * PPM;

const src = readFileSync(join(ROOT, 'client/js/dtes-geometry.js'), 'utf8');
const arrayAt = (name) => {
  const i = src.indexOf('export const ' + name);
  if (i < 0) throw new Error(`missing export ${name}`);
  const j = src.indexOf('[', i);
  let depth = 0;
  for (let k = j; k < src.length; k++) {
    if (src[k] === '[') depth += 1;
    else if (src[k] === ']') { depth -= 1; if (!depth) return JSON.parse(src.slice(j, k + 1)); }
  }
  throw new Error(`unterminated array for ${name}`);
};
const buildings = arrayAt('DTES_BUILDINGS');
const alleys = arrayAt('DTES_ALLEYS');

const osm = JSON.parse(readFileSync(join(ROOT, 'data/osm-dtes-core-raw.json'), 'utf8')).elements;
const ways = new Map();
for (const e of osm) if (e.type === 'way' && e.geometry) ways.set(e.id, e.geometry);

const rows = [];
for (const b of buildings) {
  const g = ways.get(b.id);
  if (!g || !Array.isArray(b.points) || !b.points.length) continue;
  let x = 0, y = 0;
  for (const p of b.points) { x += p[0]; y += p[1]; }
  let la = 0, lo = 0;
  for (const q of g) { la += q.lat; lo += q.lon; }
  rows.push({
    x: x / b.points.length, y: y / b.points.length,
    lon: lo / g.length, lat: la / g.length,
  });
}

console.log(`dtes-geometry: ${buildings.length} buildings + ${alleys.length} alleys baked`);
console.log(`joined to OSM way geometry: ${rows.length} buildings (${ways.size} ways in the extract)`);
if (rows.length < 50) {
  console.log('GAP: too few joins to fit a frame — this is not a pass and not a failure, it is no evidence.');
  process.exit(2);
}

const fit = (vals, coords) => {
  const n = vals.length;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let i = 0; i < n; i++) { sx += coords[i]; sy += vals[i]; sxx += coords[i] * coords[i]; sxy += coords[i] * vals[i]; }
  const a = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const b = (sy - a * sx) / n;
  const res = vals.map((v, i) => Math.abs(v - (a * coords[i] + b)));
  return { a, b, max: Math.max(...res) };
};
const fx = fit(rows.map((r) => r.x), rows.map((r) => r.lon));
const fy = fit(rows.map((r) => r.y), rows.map((r) => r.lat));

let dxMin = Infinity, dxMax = -Infinity, dyMin = Infinity, dyMax = -Infinity, sx = 0, sy = 0;
for (const r of rows) {
  const dx = r.x - (r.lon - OLO) * LONK;
  const dy = r.y - (OLA - r.lat) * LATK;
  sx += dx; sy += dy;
  dxMin = Math.min(dxMin, dx); dxMax = Math.max(dxMax, dx);
  dyMin = Math.min(dyMin, dy); dyMax = Math.max(dyMax, dy);
}
const mx = sx / rows.length, my = sy / rows.length;

console.log(`fit: x = ${fx.a.toFixed(1)}*lon ${fx.b >= 0 ? '+' : '-'} ${Math.abs(fx.b).toFixed(1)}  |residual max ${fx.max.toFixed(2)} px|`);
console.log(`fit: y = ${fy.a.toFixed(1)}*lat ${fy.b >= 0 ? '+' : '-'} ${Math.abs(fy.b).toFixed(1)}  |residual max ${fy.max.toFixed(2)} px|`);
console.log(`implied scale: east-west ${(Math.abs(fx.a) / LONK * PPM).toFixed(4)} px/m, north-south ${(Math.abs(fy.a) / LATK * PPM).toFixed(4)} px/m`);
console.log(`implied origin: lat ${(-fy.b / fy.a).toFixed(6)}, lon ${(-fx.b / fx.a).toFixed(6)}`);
console.log(`offset from PROJ32: dx mean ${mx.toFixed(2)} px (spread ${(dxMax - dxMin).toFixed(2)}), dy mean ${my.toFixed(2)} px (spread ${(dyMax - dyMin).toFixed(2)})`);
console.log(`  = ${(mx / PPM).toFixed(4)} m west-east, ${(my / PPM).toFixed(4)} m north-south, magnitude ${(Math.hypot(mx, my) / PPM).toFixed(4)} m`);
const exact = Math.max(fx.max, fy.max) < 1 && (dxMax - dxMin) < 2 && (dyMax - dyMin) < 2;
console.log(exact
  ? 'RESULT: the bake is one exact affine frame plus a constant offset — the offset is a translation, not drift.'
  : 'RESULT: the offset is not constant across joins — treat the frame as UNKNOWN until the spread is explained.');
process.exit(Math.max(fx.max, fy.max) < 1 ? 0 : 2);
