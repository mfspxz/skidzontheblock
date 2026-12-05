#!/usr/bin/env node
// WO-401 — TWIN-DATA IMPORTER (operator kit; spec 8.1,
// dev plan WO-401). Any neighbourhood's OSM box becomes a
// block: this tool reads an Overpass-shaped OSM extract
// (the fetch-osm output shape) for an operator-named
// bounding box and emits the block package the reference
// server + shell consume:
//
//   <out>/world.json     the compiler-shaped world data
//   <out>/collision.bin  the 1 m building raster
//   <out>/block.json     the block manifest (id, name,
//                        bbox, counts, source provenance)
//
// The compiler semantics are compile-world.rs's, ported
// faithfully (same projection formulas and evaluation
// order, same element classification, same scanline
// collision fill, round-half-even pixel rounding, the
// sha256 roof derivation) — generalized from the frozen
// DTES constants to any bbox. The flagship proves the
// port: run against data/osm-dtes-core-raw.json with the
// DTES box, the package reproduces the flagship's own
// world (2157 buildings / 2490 roads / 1489 pois / 4647
// surfaces / 869199 blocked cells) — asserted in
// tools/wo401_operator_kit_test.mjs. The Rust compiler
// remains the flagship's byte-exact builder; this is the
// operator's general tool, with structural parity.
//
// Usage:
//   node tools/twin_import.mjs --osm <extract.json> \
//     --bbox <south,west,north,east> --id <blockId> \
//     --name "<block name>" --out <dir>
// --bbox may be omitted: the box is then the extent of
// the extract's own geometry (the operator's fetch
// already chose it). OSM data is ODbL — attribution
// ships in block.json and in the game (data/PROVENANCE).
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const PX = 8; // pixels per metre (the render scale)

const ROOF_PALETTE = [
  '#6b4a3a', '#59504c', '#715c46', '#4e4a52', '#7a4f42',
  '#5d6650', '#66584a', '#54423e', '#707a80', '#826550',
];

function roadW(hw) {
  switch (hw) {
    case 'motorway': return 14;
    case 'trunk': case 'primary': return 12;
    case 'secondary': return 10;
    case 'tertiary': return 9;
    case 'residential': case 'unclassified': return 8;
    case 'service': return 5;
    case 'footway': case 'path': case 'cycleway': case 'steps': case 'corridor': return 2;
    case 'pedestrian': return 6;
    case 'living_street': return 7;
    default: return 6;
  }
}

// Python round(): round-half-even on the exact value.
function roundTiesEven(x) {
  const a = Math.abs(x);
  const f = Math.floor(a);
  const diff = a - f;
  let r;
  if (diff > 0.5) r = f + 1;
  else if (diff < 0.5) r = f;
  else r = f % 2 === 0 ? f : f + 1;
  return x < 0 ? -r : r;
}

function roofFor(osmId) {
  const h = createHash('sha256').update(`osm-way-${osmId}`).digest();
  return {
    roof: ROOF_PALETTE[h[0] % ROOF_PALETTE.length],
    detailSeed: h.readUInt32BE(1),
  };
}

export function importTwin({ extract, bbox, blockId, blockName }) {
  const { south, west, north, east } = bbox;
  const phi = ((south + north) / 2) * (Math.PI / 180);
  const mPerDegLat = 111132.92 - 559.82 * Math.cos(2 * phi) + 1.175 * Math.cos(4 * phi);
  const mPerDegLon = 111412.84 * Math.cos(phi) - 93.5 * Math.cos(3 * phi);
  const wM = (east - west) * mPerDegLon;
  const hM = (north - south) * mPerDegLat;
  const toM = (lon, lat) => [(lon - west) * mPerDegLon, (north - lat) * mPerDegLat];
  const toPx = (lon, lat) => {
    const [x, y] = toM(lon, lat);
    return [roundTiesEven(x * PX), roundTiesEven(y * PX)];
  };

  // The box defines the block: an element belongs when
  // any of its points falls inside it (the flagship
  // extract is fetched for its box, so the rule is a
  // no-op there and parity holds; a sub-box of a larger
  // extract clips to the operator's neighbourhood).
  const inBox = (lon, lat) => lon >= west && lon <= east && lat >= south && lat <= north;
  const belongs = (e) => {
    if (e.type === 'node') return inBox(e.lon ?? 0, e.lat ?? 0);
    return (e.geometry || []).some(g => inBox(g.lon ?? 0, g.lat ?? 0));
  };
  const els = [...(extract.elements || [])].filter(belongs).sort((a, b) => {
    const t = String(a.type || '').localeCompare(String(b.type || ''));
    return t !== 0 ? t : (a.id || 0) - (b.id || 0);
  });

  const gw = Math.trunc(wM);
  const gh = Math.trunc(hM);
  const grid = new Uint8Array(gw * gh);
  const buildings = [];
  const roads = [];
  const pois = [];
  const surfaces = [];

  const fillPoly = (ptsM) => {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of ptsM) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(Math.trunc(minY), 0);
    const y1 = Math.min(Math.trunc(maxY), gh - 1);
    const n = ptsM.length;
    for (let row = y0; row <= y1; row += 1) {
      const yc = row + 0.5;
      const xs = [];
      for (let i = 0; i < n; i += 1) {
        const [x1, y1p] = ptsM[i];
        const [x2, y2p] = ptsM[(i + 1) % n];
        if ((y1p <= yc && yc < y2p) || (y2p <= yc && yc < y1p)) {
          xs.push(x1 + ((yc - y1p) * (x2 - x1)) / (y2p - y1p));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(Math.trunc(xs[k]), 0);
        const xb = Math.min(Math.trunc(xs[k + 1]), gw - 1);
        for (let cx = xa; cx <= xb; cx += 1) grid[row * gw + cx] = 1;
      }
    }
  };

  for (const e of els) {
    const tags = e.tags || {};
    const geom = Array.isArray(e.geometry) && e.geometry.length ? e.geometry : null;
    const truthy = (v) => (typeof v === 'string' && v ? v : undefined);
    if (e.type === 'way' && 'building' in tags) {
      if (geom) {
        const { roof, detailSeed } = roofFor(e.id);
        const b = { detail_seed: detailSeed, id: e.id };
        if (truthy(tags.name)) b.name = tags.name;
        b.poly = geom.map(g => toPx(g.lon ?? 0, g.lat ?? 0));
        b.roof = roof;
        buildings.push(b);
        surfaces.push({ kind: 'building', ref: e.id, surface_id: `surf-b${e.id}` });
        fillPoly(geom.map(g => toM(g.lon ?? 0, g.lat ?? 0)));
      }
    } else if (e.type === 'way' && 'highway' in tags) {
      if (geom) {
        const hw = tags.highway || '';
        const r = { highway: hw, id: e.id, line: geom.map(g => toPx(g.lon ?? 0, g.lat ?? 0)) };
        if (truthy(tags.name)) r.name = tags.name;
        if (truthy(tags.service)) r.service = tags.service;
        r.width_m = roadW(hw);
        roads.push(r);
        surfaces.push({ kind: 'street', ref: e.id, surface_id: `surf-r${e.id}` });
      }
    }
    const kind = truthy(tags.amenity) || truthy(tags.shop);
    if (kind) {
      if (e.type === 'node' || geom) {
        let at;
        if (e.type === 'node') {
          at = toPx(e.lon ?? 0, e.lat ?? 0);
        } else {
          let sx = 0;
          let sy = 0;
          for (const g of geom) { sx += g.lon ?? 0; sy += g.lat ?? 0; }
          at = toPx(sx / geom.length, sy / geom.length);
        }
        const p = { at, id: e.id, kind };
        if (truthy(tags.name)) p.name = tags.name;
        pois.push(p);
      }
    }
  }

  let blocked = 0;
  for (const cell of grid) blocked += cell;
  const round1 = (v) => Math.round(v * 10) / 10;
  const world = {
    buildings,
    meta: {
      collision: { blocked, cell_m: 1, file: 'collision.bin', h: gh, w: gw },
      height_m: round1(hM),
      height_px: roundTiesEven(hM * PX),
      origin: { lat: south, lon: west },
      scale_px_per_m: PX,
      width_m: round1(wM),
      width_px: roundTiesEven(wM * PX),
    },
    pois,
    roads,
    surfaces,
  };
  const manifest = {
    blockId,
    name: blockName,
    bbox: { south, west, north, east },
    zones: [],
    counts: {
      elements: els.length,
      buildings: buildings.length,
      roads: roads.length,
      pois: pois.length,
      surfaces: surfaces.length,
      collisionBlocked: blocked,
    },
    source: {
      generator: 'tools/twin_import.mjs (WO-401)',
      osmElementsSha256: createHash('sha256')
        .update(JSON.stringify(extract.elements || [])).digest('hex'),
      licence: 'ODbL — © OpenStreetMap contributors',
    },
  };
  return { world, collision: Buffer.from(grid), manifest };
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    args[argv[i].replace(/^--/, '')] = argv[i + 1];
  }
  return args;
}

function extentOf(extract) {
  let south = Infinity;
  let west = Infinity;
  let north = -Infinity;
  let east = -Infinity;
  const see = (lon, lat) => {
    if (lat < south) south = lat;
    if (lat > north) north = lat;
    if (lon < west) west = lon;
    if (lon > east) east = lon;
  };
  for (const e of extract.elements || []) {
    if (e.type === 'node') see(e.lon ?? 0, e.lat ?? 0);
    for (const g of e.geometry || []) see(g.lon ?? 0, g.lat ?? 0);
  }
  return { south, west, north, east };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.osm || !args.id || !args.out) {
    console.error('usage: twin_import.mjs --osm <extract.json> --id <blockId> --out <dir> [--bbox s,w,n,e] [--name "<name>"]');
    process.exit(2);
  }
  const extract = JSON.parse(readFileSync(args.osm, 'utf8'));
  let bbox;
  if (args.bbox) {
    const [south, west, north, east] = args.bbox.split(',').map(Number);
    bbox = { south, west, north, east };
  } else {
    bbox = extentOf(extract);
  }
  const { world, collision, manifest } = importTwin({
    extract, bbox, blockId: args.id, blockName: args.name || args.id,
  });
  mkdirSync(args.out, { recursive: true });
  writeFileSync(join(args.out, 'world.json'), JSON.stringify(world));
  writeFileSync(join(args.out, 'collision.bin'), collision);
  writeFileSync(join(args.out, 'block.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`block ${manifest.blockId}: ${manifest.counts.buildings} buildings, `
    + `${manifest.counts.roads} roads, ${manifest.counts.pois} pois, `
    + `${manifest.counts.collisionBlocked} blocked cells -> ${args.out}`);
}
