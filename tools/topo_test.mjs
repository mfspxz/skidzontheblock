// Headless acceptance test — TOPOGRAPHY (Zack's order,
// 2026-11-23: real topography, visibility to real elevation,
// topo physics). Proves, against the shipped grid
// (client/data/elevation.json, baked by tools/build_elevation.py
// from the NRCan HRDEM Mosaic DTM with terrain-tile fill):
//
//   1. the grid installs and matches its meta (345x284 @ 20 m,
//      32 px/m — the WORLD-SCALE frame);
//   2. spot elevations: the inlet and Siwash Rock at sea level,
//      Main x Hastings and Victory Square on the DTES bench,
//      the False Creek flats low, the bench standing >10 m over
//      the water, Stanley Park's high ground in the published
//      band (park high 64 m; the grid max over the park bounds
//      is a bounds statistic, not the lookout post), the frame's
//      north-east shoulder genuinely mountain;
//   3. slope physics: at the steepest ground in the park (the
//      Prospect Point bluff face) the speed factor hits its
//      clamps in the right directions — uphill floored,
//      downhill capped — while the Oppenheimer bench stays
//      within a few percent of flat, and the factor never
//      escapes its bounds anywhere in the frame;
//   4. sight lines: standing on the bench earns a reveal bonus
//      looking down to the inlet; looking uphill earns none.
//
// Run: node tools/topo_test.mjs

import { readFileSync } from 'node:fs';

let failures = 0;
function check(name, ok, detail = '') {
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

const doc = JSON.parse(readFileSync(new URL('../client/data/elevation.json', import.meta.url), 'utf8'));
const E = await import(new URL('../client/js/elevation.js', import.meta.url));

// --- 1. The grid --------------------------------------------------
check('grid installs', E.installElevationGrid(doc) && E.elevationReady());
const meta = E.elevationMeta();
check('grid matches the WORLD-SCALE frame',
  meta.cols === 345 && meta.rows === 284 && meta.cellM === 20 && meta.pixelsPerMeter === 32,
  `${meta.cols}x${meta.rows} @ ${meta.cellM} m, ${meta.pixelsPerMeter} px/m`);

// --- 2. Spot elevations -------------------------------------------
const inlet = E.heightAtLatLon(49.2925, -123.1080);
check('Burrard Inlet is sea level', Math.abs(inlet) <= 3, `${inlet.toFixed(1)} m`);
const siwash = E.heightAtLatLon(49.30857, -123.15675);
check('Siwash Rock is sea level', Math.abs(siwash) <= 3, `${siwash.toFixed(1)} m`);
const mainHastings = E.heightAtLatLon(49.28072, -123.09948);
check('Main x Hastings stands on the bench', mainHastings >= 8 && mainHastings <= 18,
  `${mainHastings.toFixed(1)} m`);
const victory = E.heightAtLatLon(49.28236, -123.11057);
check('Victory Square stands on the bench', victory >= 12 && victory <= 28,
  `${victory.toFixed(1)} m`);
const flats = E.heightAtLatLon(49.27250, -123.07850);
check('False Creek flats are low', flats <= 8 && flats < mainHastings - 4,
  `${flats.toFixed(1)} m`);
const oppenheimer = E.heightAtLatLon(49.28220, -123.09450);
check('the DTES bench stands over the water', oppenheimer - inlet >= 10,
  `bench ${oppenheimer.toFixed(1)} m vs inlet ${inlet.toFixed(1)} m`);

let parkMax = -Infinity;
for (let lat = 49.29350; lat <= 49.31122; lat += 0.0005) {
  for (let lon = -123.15549; lon <= -123.11994; lon += 0.0005) {
    parkMax = Math.max(parkMax, E.heightAtLatLon(lat, lon));
  }
}
check('Stanley Park high ground in the published band (park high: 64 m)',
  parkMax >= 55 && parkMax <= 90, `grid max over park bounds ${parkMax.toFixed(1)} m`);
const shoulder = E.heightAtLatLon(49.31800, -123.08000);
check('the frame NE shoulder is mountain', shoulder >= 40, `${shoulder.toFixed(1)} m`);

// --- 3. Slope physics ----------------------------------------------
const MPD = 111320;
const LS = MPD * Math.cos((49.320 * Math.PI) / 180);
const toPx = (lat, lon) => [(lon + 123.170) * LS * 32, (49.320 - lat) * MPD * 32];

// The bluff face north of Prospect Point: the steepest ground
// the grid holds inside the park (grade ~0.78, found by sweep).
const [bx, by] = toPx(49.31000, -123.15250);
const bluff = E.slopeAt(bx, by);
check('bluff grade is steep', bluff.grade >= 0.4, `grade ${bluff.grade.toFixed(2)}`);
const gl = Math.hypot(bluff.gx, bluff.gy);
const upX = bluff.gx / gl;
const upY = bluff.gy / gl;
const fUp = E.slopeSpeedFactor(bx, by, upX, upY);
const fDown = E.slopeSpeedFactor(bx, by, -upX, -upY);
check('uphill is floored', fUp <= 0.55, `factor ${fUp.toFixed(2)}`);
check('downhill is capped', fDown >= 1.30, `factor ${fDown.toFixed(2)}`);
check('the same run differs by direction', fDown - fUp >= 0.7,
  `down ${fDown.toFixed(2)} vs up ${fUp.toFixed(2)}`);

// The bench: near-flat, factors within a few percent of 1.
const [ox, oy] = toPx(49.28220, -123.09450);
const fE = E.slopeSpeedFactor(ox, oy, 1, 0);
const fS = E.slopeSpeedFactor(ox, oy, 0, 1);
check('bench factors stay near flat',
  fE >= 0.88 && fE <= 1.06 && fS >= 0.88 && fS <= 1.06,
  `east ${fE.toFixed(2)}, south ${fS.toFixed(2)}`);

let lo = Infinity;
let hi = -Infinity;
for (let i = 0; i < 3000; i += 1) {
  const f = E.slopeSpeedFactor(
    Math.random() * 220589, Math.random() * 181675,
    Math.random() - 0.5, Math.random() - 0.5,
  );
  lo = Math.min(lo, f);
  hi = Math.max(hi, f);
}
check('factor never escapes its bounds', lo >= E.SLOPE_PHYSICS.min && hi <= E.SLOPE_PHYSICS.max,
  `sweep [${lo.toFixed(2)}, ${hi.toFixed(2)}] vs [${E.SLOPE_PHYSICS.min}, ${E.SLOPE_PHYSICS.max}]`);

// --- 4. Sight lines --------------------------------------------------
const bonusDown = E.sightBonusM(oppenheimer, inlet);
check('standing high earns sight over the low ground', bonusDown >= 10,
  `bonus ${bonusDown.toFixed(1)} m bench->inlet`);
check('looking uphill earns nothing', E.sightBonusM(inlet, oppenheimer) === 0);

console.log(failures === 0 ? 'TOPO OK' : `TOPO FAILURES: ${failures}`);
process.exit(failures === 0 ? 0 : 1);
