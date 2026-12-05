// Derived-frame measurement — Lane C, Wave 13 (POPULATION
// PASS, Unit 1: derived zones).
//
// The six corner zones are set pieces the principal authored
// from memory (FACTORY-QUEUE: POPULATION PASS). The rest of
// the DTES gets its zones DERIVED from the real data by the
// corner compiler — and, exactly as Wave 10 measured the
// playable frame before recompiling, this tool measures the
// derivation's inputs straight from the shipped modules,
// nothing hand-placed:
//
//   streets / cross-streets / world size / snapped places
//       client/js/map.js (Map export: the avenue and cross
//       specs projected through DTES_DATA's meta, and the
//       places AFTER map.js's own snapToStreet — the game's
//       street-side ground truth, ZONE-FRAME doctrine)
//   SRO sites
//       client/data/sros.json (lat/lon), projected through
//       the same meta and snapped by map.js's snapToStreet
//       rule, replicated here line for line (map.js does not
//       export it; the replication is the measurement)
//
// Output: data/derived-anchors.json — the anchor record the
// extended build-corners (tools/rust) derives the zone layer
// from, dials included (G3: the derivation's numbers live in
// this data, not in compiler code). Re-running it on an
// unchanged client yields the same file.
// Run: node tools/measure-derived-frame.mjs
import fs from 'node:fs';
import { Map } from '../client/js/map.js';
import { DTES_DATA } from '../client/js/dtes-places.js';

const round2 = (n) => Math.round(n * 100) / 100;

// --- the projection, map.js's own (METERS_PER_DEGREE and the
// longitude scale it derives from DTES_DATA's meta) ---
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos((DTES_DATA.meta.originLat * Math.PI) / 180);
const projectLon = (lon) => (lon - DTES_DATA.meta.originLon) * LON_SCALE * DTES_DATA.meta.pixelsPerMeter;
const projectLat = (lat) => (DTES_DATA.meta.originLat - lat) * METERS_PER_DEGREE * DTES_DATA.meta.pixelsPerMeter;

// --- snapToStreet, replicated from client/js/map.js ---
// Avenues first (in spec order), then cross streets; a cross
// candidate is built from the ORIGINAL y (map.js discards the
// avenue snap when a cross street wins); strictly-less-than
// keeps the earliest candidate on ties.
function snapToStreet(x, y) {
  let best = { x, y, distance: Infinity };
  for (const road of Map.streets) {
    const dy = y - road.centerY;
    if (Math.abs(dy) > 180) continue;
    const candidateY = road.centerY + Math.sign(dy || 1) * (road.height / 2 + 16);
    const candidate = { x, y: candidateY, distance: Math.abs(y - candidateY) };
    if (candidate.distance < best.distance) best = candidate;
  }
  for (const road of Map.crossStreets) {
    const dx = x - road.centerX;
    if (Math.abs(dx) > 180) continue;
    const candidateX = road.centerX + Math.sign(dx || 1) * (road.width / 2 + 16);
    const candidate = { x: candidateX, y, distance: Math.abs(x - candidateX) };
    if (candidate.distance < best.distance) best = candidate;
  }
  return best;
}

// --- the SRO sites, projected + snapped like places ---
const sroData = JSON.parse(fs.readFileSync(new URL('../client/data/sros.json', import.meta.url), 'utf8'));
const sros = sroData.sites.map((site) => {
  const snapped = snapToStreet(projectLon(site.lon), projectLat(site.lat));
  return { id: site.id, name: site.name, x: round2(snapped.x), y: round2(snapped.y) };
});

// --- the derivation dials (G3: data, not compiler code) ---
const dials = {
  // a derived zone is a BLOCK FACE: it runs from the street
  // edge to the block's midline (halfway to the next street
  // — or to the world edge, treated as the next street).
  // A gap at/under blockGapMaxPx is a block and its faces
  // meet at the midline; a wider gap is open lands (the
  // Georgia–Prior Expo gap, east of Clark) and its faces
  // cap at maxFaceDepthPx, the interior honestly open
  maxFaceDepthPx: 512,
  blockGapMaxPx: 1600,
  // a fringe gap (street edge to the world edge) has no
  // opposing face: the fringe face extends this deep
  // (Powell's north side reaches the waterfront at 1010;
  // the Prior fringe caps here and stays open lands)
  fringeDepthPx: 1024,
  // a place joins its nearest face inside this distance;
  // beyond it the place is open street, named isolated
  memberMaxDistancePx: 384,
  // a face needs this many member places to be a zone at all,
  // unless an anchor rule (pharmacy / SRO) defines it alone
  minFaceMembers: 2,
  // classification thresholds (see build-corners.rs header)
  serviceMin: 2, // services+civic at/above this (and >= food) → service ground
  retailMin: 3, // food+convenience at/above this → retail frontage
  mixedRetailMin: 2, // food+convenience at/above this AND
  mixedRetailMembers: 5, // this many total members → mixed retail frontage
  benchPlaceMin: 4, // generic places at/above this → bench ground
  // a place whose name carries one of these words as a whole
  // word marks its face as park ground — but only in the
  // un-categorised kinds: DTES_DATA carries no park POIs at
  // all (no Oppenheimer, no Pigeon Park in the 895), and the
  // raw name matches are parking lots ('Impark', 'Bike
  // Parking' — whole words, never 'park') and one housing
  // building ('Maple Square Lofts', a services listing). The
  // one true hit is Maple Tree Square, a public square,
  // kind 'place'. Bench ground otherwise derives from
  // generic-place clusters (benchPlaceMin below).
  parkNameWords: ['park', 'square'],
  parkKinds: ['place', 'civic'],
  // clipping keeps pieces at least this wide/tall and this
  // big; slivers are open street, not zones
  minPieceSpanPx: 48,
  minPieceAreaPx: 6144,
};

const anchors = {
  frame: 'playable — client/js/map.js projection (DTES_DATA meta origin 49.2845,-123.112, 8 px/m); measured by tools/measure-derived-frame.mjs, never hand-placed',
  scale_px_per_m: Map.pixelsPerMeter,
  world: { width: Map.width, height: Map.height },
  avenues: Map.streets.map((s) => ({
    name: s.name, y: round2(s.y), height: round2(s.height), centerY: round2(s.centerY),
  })),
  crossStreets: Map.crossStreets.map((s) => ({
    name: s.name, x: round2(s.x), width: round2(s.width), centerX: round2(s.centerX),
  })),
  places: Map.places.map((p) => ({
    name: p.name, kind: p.kind, x: round2(p.x), y: round2(p.y),
  })),
  sros,
  dials,
};

fs.writeFileSync(new URL('../data/derived-anchors.json', import.meta.url), `${JSON.stringify(anchors, null, 1)}\n`);
console.log('derived anchors written to data/derived-anchors.json');
console.log(`  world ${Map.width}×${Map.height} · ${anchors.avenues.length} avenues · ${anchors.crossStreets.length} cross streets`);
console.log(`  ${anchors.places.length} snapped places · ${sros.length} SRO sites`);
for (const s of sros) console.log(`  SRO ${s.id} (${s.name}) at ${s.x}, ${s.y}`);
const kinds = {};
for (const p of anchors.places) kinds[p.kind] = (kinds[p.kind] || 0) + 1;
console.log('  place kinds:', JSON.stringify(kinds));
const parkNamed = anchors.places.filter((p) => dials.parkKinds.includes(p.kind)
  && p.name.toLowerCase().split(/[^a-z]+/).some((w) => dials.parkNameWords.includes(w)));
console.log(`  park-flagged places (${parkNamed.length}):`, parkNamed.map((p) => `${p.name} [${p.kind}]`).join(' · '));
