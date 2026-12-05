// SHORE-PULL proof — the true Coal Harbour / Burrard Inlet
// shoreline from OpenStreetMap (client/data/coal-harbour-shore.json,
// Overpass pull 2026-11-24; the extract receipts/HELIJET-HUNT.md
// named as the unblocker for the UNKNOWN shoreline). Proves:
//   - provenance: OSM way ids + retrieval date ride in the data.
//   - every polyline projects into the world frame (32 px/m,
//     origin 49.320/-123.170) with the waterfront module's own
//     formula — the same formula that reproduces Waterfront
//     Station's known projection (135202, 122231).
//   - the OSM line JOINS PORT_GEO's shore at Cambie: where the
//     port band's flat waterline (PORT_DIALS.shoreLat 49.28430)
//     takes over at lon -123.10984, the real line passes within
//     JOIN_TOLERANCE_M of the join point. Measured: 220 m — the
//     real shore at Cambie is lat ~49.2863, north of the game's
//     flat line. The tolerance states that gap, not a hope.
//   - waterfront.js's 'derived' Granville foot (-123.12072,
//     49.28610) sits within GRANVILLE_TOLERANCE_M of the real
//     line. Measured: 433 m — the derived foot is well inland of
//     the true Coal Harbour shore, which is exactly what the
//     'derived' label was warning about. Receipts/SHORE-PULL.md
//     states both numbers at full strength.
// Run: node tools/shore_test.mjs
import SHORE from '../client/data/coal-harbour-shore.json' with { type: 'json' };
import { DTES_DATA } from '../client/js/dtes-places.js';
import { WATERLINE, WATERFRONT_STATION } from '../client/js/systems/waterfront.js';
import { PORT_GEO } from '../client/js/systems/port.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; } else console.log('  ok', label);
}

const { pixelsPerMeter: PPM, originLat: OLAT, originLon: OLON } = DTES_DATA.meta;
const LS = 111320 * Math.cos(OLAT * Math.PI / 180);
const project = (lat, lon) => ({
  x: (lon - OLON) * LS * PPM,
  y: (OLAT - lat) * 111320 * PPM,
});
const distPtSegM = (p, a, b) => {
  const abx = b.x - a.x; const aby = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.y - a.y) * aby) / (abx * abx + aby * aby || 1)));
  const dx = p.x - (a.x + abx * t); const dy = p.y - (a.y + aby * t);
  return Math.hypot(dx, dy) / PPM;
};
const SEGS = [];
for (const w of SHORE.polylines) {
  const px = w.points.map(([lon, lat]) => project(lat, lon));
  for (let i = 1; i < px.length; i += 1) SEGS.push([px[i - 1], px[i]]);
}
const distToShoreM = (lat, lon) => {
  const p = project(lat, lon);
  return Math.min(...SEGS.map(([a, b]) => distPtSegM(p, a, b)));
};
// The real line's latitude where it crosses a longitude (the
// crossing nearest a reference latitude wins — piers cross too).
const shoreLatAtLon = (lon, nearLat) => {
  let best = null;
  for (const w of SHORE.polylines) {
    for (let i = 1; i < w.points.length; i += 1) {
      const [lo1, la1] = w.points[i - 1]; const [lo2, la2] = w.points[i];
      if ((lo1 - lon) * (lo2 - lon) <= 0 && lo1 !== lo2) {
        const lat = la1 + (la2 - la1) * ((lon - lo1) / (lo2 - lo1));
        if (best === null || Math.abs(lat - nearLat) < Math.abs(best - nearLat)) best = lat;
      }
    }
  }
  return best;
};

console.log('SHORE: provenance');
ok(/OpenStreetMap/.test(SHORE.meta.source) && /Overpass/.test(SHORE.meta.source), 'source is OpenStreetMap via the Overpass API');
ok(SHORE.meta.retrieved === '2026-11-24', 'retrieval date recorded (2026-11-24)');
ok(Array.isArray(SHORE.meta.osmBaseTimestamps) && SHORE.meta.osmBaseTimestamps.length >= 1, 'OSM base timestamp(s) recorded');
ok(SHORE.polylines.every((w) => Number.isInteger(w.wayId) && w.points.length >= 2), 'every polyline carries its OSM way id and >= 2 points');
ok(SHORE.stats.ways === SHORE.polylines.length
  && SHORE.stats.points === SHORE.polylines.reduce((n, w) => n + w.points.length, 0), 'stats agree with the polylines carried');
ok(SHORE.polylines.length >= 50 && SHORE.stats.points >= 3000, `the pull is the full frame span (${SHORE.polylines.length} ways, ${SHORE.stats.points} points)`);

console.log('SHORE: projection into the world frame');
{
  const st = project(WATERFRONT_STATION.station.lat, WATERFRONT_STATION.station.lon);
  ok(Math.round(st.x) === 135202 && Math.round(st.y) === 122231, 'the shared formula reproduces Waterfront Station at (135202, 122231)');
  // The pull bbox is larger than the compiled world; points that
  // fall in the world's lon/lat window must project inside it.
  const worldLonEast = OLON + PORT_GEO.water.width / (LS * PPM);
  const worldLatSouth = OLAT - 181675 / (111320 * PPM);
  let inWindow = 0; let inside = 0; let spanWays = 0; let spanInside = 0; let spanTotal = 0;
  for (const w of SHORE.polylines) {
    const touchesSpan = w.points.some(([lon, lat]) => lon >= -123.125 && lon <= -123.105 && lat >= 49.283 && lat <= 49.292);
    if (touchesSpan) spanWays += 1;
    for (const [lon, lat] of w.points) {
      const p = project(lat, lon);
      if (lon >= OLON && lon <= worldLonEast && lat >= worldLatSouth && lat <= OLAT) {
        inWindow += 1;
        if (p.x >= 0 && p.x <= PORT_GEO.water.width && p.y >= 0 && p.y <= 181675) inside += 1;
      }
      if (touchesSpan) { spanTotal += 1; if (p.x >= 0 && p.x <= PORT_GEO.water.width && p.y >= 0 && p.y <= 181675) spanInside += 1; }
    }
  }
  ok(inside === inWindow, `all ${inWindow} in-window shoreline points project inside the compiled world (220589 x 181675 px)`);
  ok(spanWays >= 3 && spanInside === spanTotal, `the Coal Harbour span ways (${spanWays}) project fully inside the world (${spanInside}/${spanTotal} points)`);
}

console.log('SHORE: the Cambie join');
const JOIN_TOLERANCE_M = 250;
{
  const join = WATERLINE[WATERLINE.length - 1];
  ok(join[0] === -123.10984 && join[1] === 49.28430 && join[2] === 'estate', 'the join point is waterfront.js\'s Cambie point (-123.10984, 49.28430, PORT_DIALS.shoreLat)');
  const d = distToShoreM(join[1], join[0]);
  const realLat = shoreLatAtLon(join[0], join[1]);
  console.log(`  measured: real line passes ${d.toFixed(1)} m from the Cambie join point; the real shore at Cambie's longitude is lat ${realLat.toFixed(5)} vs the game's flat ${join[1]}`);
  ok(d <= JOIN_TOLERANCE_M, `the real line joins PORT_GEO's shore within ${JOIN_TOLERANCE_M} m of the Cambie point`);
  ok(realLat > join[1], 'the real shore at Cambie is north of the flat waterline (the gap is the port band\'s simplification, stated not smoothed)');
}

console.log('SHORE: the derived Granville foot against the real line');
const GRANVILLE_TOLERANCE_M = 500;
{
  const g = WATERLINE[0];
  ok(g[0] === -123.12072 && g[1] === 49.28610 && g[2] === 'derived', 'the Granville foot is the point waterfront.js marks derived (-123.12072, 49.28610)');
  const d = distToShoreM(g[1], g[0]);
  const realLat = shoreLatAtLon(g[0], g[1]);
  console.log(`  measured: derived Granville foot is ${d.toFixed(1)} m from the real shoreline; the real shore at Granville's longitude is lat ${realLat.toFixed(5)} vs the derived ${g[1]}`);
  ok(d <= GRANVILLE_TOLERANCE_M, `the derived Granville foot sits within ${GRANVILLE_TOLERANCE_M} m of the real line`);
}

console.log(`SHORE: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
