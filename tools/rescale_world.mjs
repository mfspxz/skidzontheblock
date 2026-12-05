// WORLD RESCALE — the LIFE-SIZE migration tool (docs/WORLD-SCALE.md).
//
// Converts every baked-px cache of the world projection from the
// old frame (8 px/m, origin -123.112 / 49.2845) to the new frame
// (32 px/m, origin -123.170 / 49.320). The transform is the exact
// relationship between the two projections, computed with map.js's
// own float operations in the same order:
//
//   projectLon(lon) = (lon - ORIGIN_LON) * LON_SCALE * PPM
//   projectLat(lat) = (ORIGIN_LAT - lat) * 111320 * PPM
//   LON_SCALE       = 111320 * cos(ORIGIN_LAT)
//
// so x' = kx*x + tx and y' = ky*y + ty with kx != ky (the
// longitude scale follows the origin parallel — 0.08% apart).
// A converted point lands where the runtime projection of its
// lat/lon lands, to sub-millimetre. Files whose data is lat/lon
// (dtes-places places, parks bounds, GTFS shapes) are NOT touched
// here — they follow the meta, which this tool also updates.
//
// Asserts the Main x Hastings anchor both ways before writing:
// the old corners.json anchor (6983,2663) is the rounded old
// projection of the crossing; its transform must land within
// 3 px of the exact new projection, and the corners meta anchor
// is then SET to the exact new projection.
//
// Run from the repo root:  node tools/rescale_world.mjs [--dry]

import { readFileSync, writeFileSync } from 'node:fs';

const DRY = process.argv.includes('--dry');
const NEW_GUARD_PPM = 32;

// One-shot migration guard: the transform is not idempotent,
// so a second run over an already-migrated tree would double-
// apply it. The corners meta carries the frame's scale — if
// it already reads 32, this tree is migrated and we stop.
{
  const cornersMeta = JSON.parse(readFileSync('client/data/corners.json', 'utf8')).meta;
  if (cornersMeta.scale_px_per_m === NEW_GUARD_PPM) {
    console.log('already migrated (corners meta scale_px_per_m = 32) — nothing to do');
    process.exit(0);
  }
}
const MPD = 111320;
const OLD = { ppm: 8, originLat: 49.2845, originLon: -123.112 };
const NEW = { ppm: 32, originLat: 49.320, originLon: -123.170 };
const ls = (o) => MPD * Math.cos(o.originLat * Math.PI / 180);
const projX = (o, lon) => (lon - o.originLon) * ls(o) * o.ppm;
const projY = (o, lat) => (o.originLat - lat) * MPD * o.ppm;

const kx = (ls(NEW) * NEW.ppm) / (ls(OLD) * OLD.ppm);
const ky = NEW.ppm / OLD.ppm;
// TX derived cleanly: x' = projX(NEW, lon), lon = x/(ls(OLD)*OLD.ppm) + OLD.originLon
//   => x' = kx*x + (OLD.originLon - NEW.originLon) * ls(NEW) * NEW.ppm
const TX = (OLD.originLon - NEW.originLon) * ls(NEW) * NEW.ppm;
const TY = (NEW.originLat - OLD.originLat) * MPD * NEW.ppm;
const X = (x) => kx * x + TX;
const Y = (y) => ky * y + TY;
const DX = (dx) => kx * dx; // offsets/distances: scale, no translation
const DY = (dy) => ky * dy;

const r2 = (v) => Math.round(v * 100) / 100;
const ri = (v) => Math.round(v);

// --- anchor assertions -------------------------------------------
const anchorOld = [6983, 2663]; // corners.json meta, the rounded crossing
const exactOld = [projX(OLD, -123.09998), projY(OLD, 49.28151)];
const exactNew = [projX(NEW, -123.09998), projY(NEW, 49.28151)];
const moved = [X(anchorOld[0]), Y(anchorOld[1])];
const drift = Math.hypot(moved[0] - exactNew[0], moved[1] - exactNew[1]);
console.log(`transform: kx=${kx.toFixed(6)} ky=${ky} tx=${TX.toFixed(2)} ty=${TY.toFixed(2)}`);
console.log(`anchor: exact old projection ${exactOld.map(v => v.toFixed(1))} (file says ${anchorOld})`);
console.log(`anchor: transformed ${moved.map(v => v.toFixed(1))} vs exact new ${exactNew.map(v => v.toFixed(1))} — drift ${drift.toFixed(2)} px`);
if (Math.abs(exactOld[0] - anchorOld[0]) > 1 || Math.abs(exactOld[1] - anchorOld[1]) > 1) throw new Error('old anchor does not match the old projection — wrong frame, aborting');
if (drift > 3) throw new Error('anchor drift too large — aborting');
const NEW_ANCHOR = [ri(exactNew[0]), ri(exactNew[1])];
console.log(`new Main x Hastings anchor: ${NEW_ANCHOR}`);

function loadJson(path) { return JSON.parse(readFileSync(path, 'utf8')); }
function saveJson(path, data, indent) {
  const text = indent === null ? JSON.stringify(data) : JSON.stringify(data, null, indent);
  if (!DRY) writeFileSync(path, text + (indent === null ? '' : '\n'));
  console.log(`  ${DRY ? 'would write' : 'wrote'} ${path}`);
}

// --- 1. dtes-geometry.js: every points array ----------------------
{
  const path = 'client/js/dtes-geometry.js';
  let text = readFileSync(path, 'utf8');
  const bom = text.charCodeAt(0) === 0xFEFF ? '﻿' : '';
  text = text.slice(bom.length);
  const seam = ';\r\nexport const DTES_ALLEYS = ';
  const head = 'export const DTES_BUILDINGS = ';
  if (!text.startsWith(head) || !text.includes(seam)) throw new Error('geometry file shape not recognised — aborting');
  const [bText, aText] = text.slice(head.length).split(seam);
  const buildings = JSON.parse(bText);
  const alleys = JSON.parse(aText.replace(/;\s*$/, ''));
  let pts = 0;
  for (const coll of [buildings, alleys]) {
    for (const feat of coll) {
      feat.points = feat.points.map(([x, y]) => { pts += 1; return [r2(X(x)), r2(Y(y))]; });
    }
  }
  const out = `${bom}${head}${JSON.stringify(buildings)}${seam}${JSON.stringify(alleys)};\r\n`;
  if (!DRY) writeFileSync(path, out);
  console.log(`geometry: ${buildings.length} buildings + ${alleys.length} alleys, ${pts} points transformed`);
  const bc = buildings.find(b => b.id === 24705904);
  console.log(`  BC Place first point -> ${bc.points[0]} (was [-300.16, 7737.27])`);
}

// --- 2. bus-timetables.json: sim paths + world bbox ---------------
{
  const path = 'client/data/bus-timetables.json';
  const data = loadJson(path);
  let paths = 0; let pts = 0;
  for (const rec of Object.values(data.routes)) {
    if (!rec.sim) continue;
    for (const dir of ['a', 'b']) {
      const s = rec.sim[dir];
      if (s && Array.isArray(s.path)) {
        paths += 1;
        s.path = s.path.map(([x, y]) => { pts += 1; return [ri(X(x)), ri(Y(y))]; });
      }
    }
  }
  // Guard: no other numeric pair-arrays besides shape (lat/lon) and sim paths.
  data.meta.worldBbox = { latMin: 49.269, latMax: NEW.originLat, lonMin: NEW.originLon, lonMax: -123.075 };
  saveJson(path, data, null);
  console.log(`bus-timetables: ${paths} sim paths, ${pts} points transformed; worldBbox widened`);
}

// --- 3. corners.json ----------------------------------------------
{
  const path = 'client/data/corners.json';
  const data = loadJson(path);
  let polys = 0;
  for (const zone of [...(data.zones || []), ...(data.derivedZones || [])]) {
    if (Array.isArray(zone.poly)) { polys += 1; zone.poly = zone.poly.map(([x, y]) => [r2(X(x)), r2(Y(y))]); }
  }
  for (const s of data.openStreets || []) { s.x = r2(X(s.x)); s.y = r2(Y(s.y)); }
  data.meta.alley_east_edge_px = ri(X(data.meta.alley_east_edge_px));
  data.meta.blanket_row_east_edge_px = ri(X(data.meta.blanket_row_east_edge_px));
  data.meta.intersection_px = NEW_ANCHOR;
  data.meta.scale_px_per_m = NEW.ppm;
  saveJson(path, data, ' ');
  console.log(`corners: ${polys} zone polys, ${data.openStreets.length} open streets, meta anchor -> ${NEW_ANCHOR}`);
}

// --- 4. merch-block.json: vendorCycles[].laneY ---------------------
{
  const path = 'client/data/merch-block.json';
  const data = loadJson(path);
  let n = 0;
  for (const v of data.vendorCycles || []) {
    if (Number.isFinite(v.laneY)) { v.laneY = ri(Y(v.laneY)); n += 1; }
  }
  saveJson(path, data, 2);
  console.log(`merch-block: ${n} laneY values transformed`);
}

// --- 5. npc-routines.json: points + offsets ------------------------
{
  const path = 'client/data/npc-routines.json';
  const data = loadJson(path);
  let points = 0; let offsets = 0;
  const point = (p) => { p.x = ri(X(p.x)); p.y = ri(Y(p.y)); points += 1; };
  const off = (pair) => [ri(DX(pair[0])), ri(DY(pair[1]))];
  for (const b of data.barCrowds || []) if (b.entrance) point(b.entrance);
  for (const s of data.stallCrowds || []) {
    if (s.stall) point(s.stall);
    if (s.lookout) { s.lookout.dx = ri(DX(s.lookout.dx)); s.lookout.dy = ri(DY(s.lookout.dy)); offsets += 1; }
    if (s.queue) { s.queue.dx = ri(DX(s.queue.dx)); s.queue.dy = ri(DY(s.queue.dy)); s.queue.spacing = ri(DY(s.queue.spacing)); offsets += 1; }
    for (const spot of s.passersBy?.spots || []) { spot.dx = ri(DX(spot.dx)); spot.dy = ri(DY(spot.dy)); offsets += 1; }
  }
  for (const coll of ['dealerCourt', 'grandmothers', 'tribes']) {
    for (const rec of data[coll] || []) {
      if (Array.isArray(rec.offsets)) { rec.offsets = rec.offsets.map((p) => { offsets += 1; return off(p); }); }
    }
  }
  for (const idn of data.identities || []) {
    if (idn.offset !== null && idn.offset !== undefined && idn.offset !== 0) throw new Error(`identities offset ${idn.offset} not understood — aborting`);
  }
  saveJson(path, data, null);
  console.log(`npc-routines: ${points} points transformed, ${offsets} offsets scaled`);
}

// --- 6. the corners compiler's anchor files -----------------------
// data/playable-anchors.json + data/derived-anchors.json are
// the measured inputs build-corners compiles corners.json
// from; they carry the same baked px and convert by the same
// rules (points transform, sizes scale, dials scale, counts
// and names untouched).
{
  const FRAME = 'playable — client/js/map.js projection (DTES_DATA meta origin 49.320,-123.170, 32 px/m); measured at the 8 px/m frame, converted by tools/rescale_world.mjs (docs/WORLD-SCALE.md)';
  const p = loadJson('data/playable-anchors.json');
  p.frame = FRAME; p.scale_px_per_m = NEW.ppm; p.intersection_px = NEW_ANCHOR;
  for (const k of ['hastings_north_y', 'hastings_south_y', 'pender_center_y']) p[k] = r2(Y(p[k]));
  for (const k of ['main_west_x', 'main_east_x', 'gore_center_x', 'alley_midblock_x', 'blanket_row_east_limit_px']) p[k] = r2(X(p[k]));
  p.carnegie_at = [r2(X(p.carnegie_at[0])), r2(Y(p.carnegie_at[1]))];
  for (const s of p.stalls) s.at = [r2(X(s.at[0])), r2(Y(s.at[1]))];
  saveJson('data/playable-anchors.json', p, ' ');
  const d = loadJson('data/derived-anchors.json');
  d.frame = FRAME; d.scale_px_per_m = NEW.ppm;
  d.world = { width: 220589, height: 181675 };
  for (const a of d.avenues) { a.y = r2(Y(a.y)); a.centerY = r2(Y(a.centerY)); a.height = r2(a.height * ky); }
  for (const c of d.crossStreets) { c.x = r2(X(c.x)); c.centerX = r2(X(c.centerX)); c.width = r2(c.width * kx); }
  for (const pl of d.places) { pl.x = r2(X(pl.x)); pl.y = r2(Y(pl.y)); }
  for (const s of d.sros) { s.x = r2(X(s.x)); s.y = r2(Y(s.y)); }
  for (const k of ['maxFaceDepthPx', 'blockGapMaxPx', 'fringeDepthPx', 'memberMaxDistancePx', 'minPieceSpanPx']) d.dials[k] *= 4;
  d.dials.minPieceAreaPx *= 16;
  saveJson('data/derived-anchors.json', d, ' ');
  console.log(`anchors: playable (${p.stalls.length} stalls) + derived (${d.places.length} places, ${d.sros.length} sros) converted`);
}

// --- constants for code files (printed for the lane to apply) -----
{
  const gate = { cx: 3497, groundY: 3340 };
  console.log(`landmarks MILLENNIUM_GATE: cx ${ri(X(gate.cx))}, groundY ${ri(Y(gate.groundY))}, width ${264 * 4}, height ${300 * 4}, basePx ${34 * 4}`);
  for (const card of [{ k: 'funky', x: 3416, y: 2308 }, { k: 'the-44', x: 1776, y: 2484 }]) {
    console.log(`storefront ${card.k}: x ${ri(X(card.x))}, y ${ri(Y(card.y))}, w ${168 * 4}, h ${120 * 4}`);
  }
  const blood = { from: [2620, 1621], to: [3508, 1885] };
  const invLon = (x) => x / (ls(OLD) * OLD.ppm) + OLD.originLon;
  const invLat = (y) => OLD.originLat - y / (MPD * OLD.ppm);
  console.log(`blood alley lat/lon: from [${invLat(blood.from[1]).toFixed(5)}, ${invLon(blood.from[0]).toFixed(5)}] to [${invLat(blood.to[1]).toFixed(5)}, ${invLon(blood.to[0]).toFixed(5)}], width ${200 / OLD.ppm} m`);
  const piss = { x1: 6250, x2: 7600, y: 2770 };
  const ash = { x1: 1400, x2: 2350, y: 2980 };
  console.log(`named alleys: piss x ${ri(X(piss.x1))}..${ri(X(piss.x2))} y ${ri(Y(piss.y))}; ashtrey x ${ri(X(ash.x1))}..${ri(X(ash.x2))} y ${ri(Y(ash.y))}`);
}
console.log(DRY ? 'DRY RUN — nothing written' : 'done');
