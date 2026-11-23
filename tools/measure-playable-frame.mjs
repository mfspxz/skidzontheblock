// Playable-frame measurement — Lane C, Wave 10 (ZONE-FRAME).
//
// The U-004 corner zones were compiled from data/world.json,
// whose projection the shipped client does not share (Wave 9
// STALL-RECONCILE receipt: the compiled merch_block_south
// lands inside the Dawson Building in playable coordinates).
// This tool measures the frame the game actually plays in —
// straight from the shipped modules, nothing hand-placed:
//
//   streets / cross-streets / places / world size
//       client/js/map.js (Map export: AVENUE_SPECS and
//       CROSS_SPECS projected through DTES_DATA's meta —
//       origin 49.2845,-123.112 at 8 px/m)
//   the mid-block alley east of Main
//       client/js/dtes-geometry.js (DTES_ALLEYS polylines)
//   the blanket row's extent and stall positions
//       client/data/merch-block.json layouts, positioned by
//       v1-merch.js's own positionFor() rule (road edge +
//       SIDEWALK_OFFSET 16), replicated here line for line
//
// Output: data/playable-anchors.json — the anchor record
// build-corners (tools/rust) compiles the corner zones from.
// Re-running it on an unchanged client yields the same file.
// Run: node tools/measure-playable-frame.mjs
import fs from 'node:fs';
import { Map } from '../client/js/map.js';
import { DTES_ALLEYS } from '../client/js/dtes-geometry.js';

const SIDEWALK_OFFSET = 16; // v1-merch.js SIDEWALK_OFFSET

const round2 = (n) => Math.round(n * 100) / 100;

const avenue = (name) => Map.streets.find((s) => s.name === name);
const cross = (name) => Map.crossStreets.find((s) => s.name === name);

const hastings = avenue('Hastings Street');
const pender = avenue('Pender Street');
const main = cross('Main Street');
const gore = cross('Gore Avenue');

const intersection = [Math.round(main.centerX), Math.round(hastings.centerY)];

// The mid-block alley east of Main: a near-vertical lane
// polyline crossing Hastings' centreline between Main's east
// edge and Gore's centre — the playable counterpart of the
// lane build-corners found in data/world.json (compiled
// x 7626, along-fraction 0.352 of Main→Gore; here 0.245 —
// the frames differ in scale, not just origin).
let alley = null;
for (const lane of DTES_ALLEYS) {
  const xs = lane.points.map((p) => p[0]);
  const ys = lane.points.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const vertical = maxX - minX < 60 && maxY - minY > 400;
  const crossesHastings = minY < hastings.centerY && maxY > hastings.centerY;
  if (vertical && crossesHastings && minX > main.x + main.width && maxX < gore.centerX) {
    const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
    if (!alley || meanX < alley.meanX) alley = { meanX, minX, maxX, minY, maxY };
  }
}
if (!alley) throw new Error('mid-block alley east of Main not found in DTES_ALLEYS');

// The blanket row, from the merch data's own layouts —
// v1-merch.js positionFor() replicated (it is the module
// that stands the stalls; its rule is the ground truth).
const merch = JSON.parse(fs.readFileSync(new URL('../client/data/merch-block.json', import.meta.url), 'utf8'));
function stallPosition(spec) {
  const layout = merch.layouts[spec.layout];
  if (spec.layout === 'hastings-south') {
    const from = cross(layout.from);
    const to = cross(layout.to);
    return {
      x: from.centerX + (to.centerX - from.centerX) * spec.along,
      y: hastings.centerY + hastings.height / 2 + SIDEWALK_OFFSET,
    };
  }
  if (spec.layout === 'main-east') {
    const street = cross(layout.crossStreet);
    const from = avenue(layout.from);
    const to = avenue(layout.to);
    return {
      x: street.centerX + street.width / 2 + SIDEWALK_OFFSET,
      y: from.centerY + (to.centerY - from.centerY) * spec.along,
    };
  }
  throw new Error(`unsupported layout ${spec.layout}`);
}
const stalls = merch.stalls.map((spec) => {
  const at = stallPosition(spec);
  return { id: spec.id, layout: spec.layout, at: [round2(at.x), round2(at.y)] };
});

// The row's defined east limit: the hastings-south layout's
// maximumAlong of the Main→Gore span, in playable px. (The
// compiled zone's alley edge never contained the shipped
// row in either frame — row runs to along 0.49; the alley
// sits at along 0.352 compiled / 0.245 playable.)
const rowEastLimit = Math.round(
  main.centerX + merch.layouts['hastings-south'].maximumAlong * (gore.centerX - main.centerX),
);

const carnegie = Map.places.find((p) => p.name === 'Carnegie Community Centre');
if (!carnegie) throw new Error('Carnegie Community Centre place not found');

const anchors = {
  frame: 'playable — client/js/map.js projection (DTES_DATA meta origin 49.2845,-123.112, 8 px/m); measured by tools/measure-playable-frame.mjs, never hand-placed',
  scale_px_per_m: Map.pixelsPerMeter,
  intersection_px: intersection,
  hastings_north_y: Math.round(hastings.y),
  hastings_south_y: Math.round(hastings.y + hastings.height),
  main_west_x: Math.round(main.x),
  main_east_x: Math.round(main.x + main.width),
  pender_center_y: Math.round(pender.centerY),
  gore_center_x: Math.round(gore.centerX),
  alley_midblock_x: Math.round(alley.meanX),
  blanket_row_east_limit_px: rowEastLimit,
  carnegie_at: [round2(carnegie.x), round2(carnegie.y)],
  stalls,
};

fs.writeFileSync(new URL('../data/playable-anchors.json', import.meta.url), `${JSON.stringify(anchors, null, 1)}\n`);
console.log('playable anchors written to data/playable-anchors.json');
console.log(`  Main × Hastings ${intersection.join(',')} · Hastings ${anchors.hastings_north_y}–${anchors.hastings_south_y} · Main ${anchors.main_west_x}–${anchors.main_east_x}`);
console.log(`  mid-block alley x ${anchors.alley_midblock_x} · blanket row east limit ${rowEastLimit} · Carnegie ${anchors.carnegie_at.join(',')}`);
for (const s of stalls) console.log(`  stall ${s.id} (${s.layout}) at ${s.at.join(', ')}`);
