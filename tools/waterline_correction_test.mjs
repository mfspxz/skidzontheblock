// WATERLINE RECONCILIATION proof — client/data/
// waterline-correction.json against its three sources:
// client/data/coal-harbour-shore.json (the OSM true shore),
// client/data/helijet.json (the CFS heliport), and the game
// modules waterfront.js / port.js (the lines being measured).
// Every number in the correction file is recomputed here from
// the sources and compared — nothing is taken on the file's
// word. Method follows tools/shore_test.mjs: the true shore's
// latitude at a longitude is the coastline crossing nearest
// the game line's latitude; deviationM is the vertical
// separation, perpendicularM the shortest distance from the
// game-line point to the true shore (SHORE-PULL's measure).
// Run: node tools/waterline_correction_test.mjs
import SHORE from '../client/data/coal-harbour-shore.json' with { type: 'json' };
import HELIJET from '../client/data/helijet.json' with { type: 'json' };
import WF from '../client/data/waterfront.json' with { type: 'json' };
import CORR from '../client/data/waterline-correction.json' with { type: 'json' };
import { DTES_DATA } from '../client/js/dtes-places.js';
import { WATERLINE, WATERFRONT_STATION, LONSDALE_TERMINAL, isWaterPoint, waterlineYAt } from '../client/js/systems/waterfront.js';
import { PORT_GEO, PORT_DIALS } from '../client/js/systems/port.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; } else console.log('  ok', label);
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;

const { pixelsPerMeter: PPM, originLat: OLAT, originLon: OLON } = DTES_DATA.meta;
const LS = 111320 * Math.cos(OLAT * Math.PI / 180);
const project = (lat, lon) => ({ x: (lon - OLON) * LS * PPM, y: (OLAT - lat) * 111320 * PPM });
const unproject = (x, y) => ({ lon: OLON + x / (LS * PPM), lat: OLAT - y / (111320 * PPM) });
const SEGS = [];
for (const w of SHORE.polylines) {
  const px = w.points.map(([lon, lat]) => project(lat, lon));
  for (let i = 1; i < px.length; i += 1) SEGS.push([px[i - 1], px[i]]);
}
const distPtSegM = (p, a, b) => {
  const abx = b.x - a.x; const aby = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.y - a.y) * aby) / (abx * abx + aby * aby || 1)));
  return Math.hypot(p.x - (a.x + abx * t), p.y - (a.y + aby * t)) / PPM;
};
const distToShoreM = (lat, lon) => {
  const p = project(lat, lon);
  return Math.min(...SEGS.map(([a, b]) => distPtSegM(p, a, b)));
};
const shoreLatAtLonFrom = (segs, lon, nearLat) => {
  let best = null;
  for (const [a, b] of segs) {
    const lo1 = unproject(a.x, a.y).lon; const lo2 = unproject(b.x, b.y).lon;
    if ((lo1 - lon) * (lo2 - lon) <= 0 && lo1 !== lo2) {
      const la1 = unproject(a.x, a.y).lat; const la2 = unproject(b.x, b.y).lat;
      const lat = la1 + (la2 - la1) * ((lon - lo1) / (lo2 - lo1));
      if (best === null || Math.abs(lat - nearLat) < Math.abs(best - nearLat)) best = lat;
    }
  }
  return best;
};
const shoreLatAtLon = (lon, nearLat) => shoreLatAtLonFrom(SEGS, lon, nearLat);
const gameLatAtLon = (lon) => OLAT - waterlineYAt(project(0, lon).x) / (111320 * PPM);
function classify(lat, lon, shore) {
  const p = project(lat, lon);
  const gameWater = isWaterPoint(p.x, p.y);
  const trueLat = shoreLatAtLon(lon, shore === 'south' ? gameLatAtLon(lon) : lat);
  const trueWater = shore === 'south' ? lat > trueLat : lat < trueLat;
  return {
    gameClass: gameWater ? 'water' : 'land',
    trueClass: trueWater ? 'water' : 'land',
    flipped: gameWater !== trueWater,
    distanceToTrueShoreM: distToShoreM(lat, lon),
  };
}

console.log('CORRECTION: provenance + frame');
ok(/coal-harbour-shore/.test(CORR.meta.sources.trueShore) && /helijet/.test(CORR.meta.sources.heliport), 'sources name the shore pull and the heliport file');
ok(CORR.meta.frame.pixelsPerMeter === PPM && CORR.meta.frame.originLat === OLAT && CORR.meta.frame.originLon === OLON, 'frame matches DTES_DATA.meta');
ok(PORT_DIALS.shoreLat === 49.28430, 'premise intact: PORT_DIALS.shoreLat is still the flat 49.28430 (no game line was moved)');

console.log('CORRECTION: the carried true-shore polyline');
{
  const span = CORR.trueShoreSpan;
  ok(span.span.westLon === WATERLINE[0][0] && span.span.eastLon === -123.075, 'span = Granville foot to the PORT_GEO east edge (−123.075)');
  const main = span.polylines.find((p) => p.role === 'main-south-shore');
  ok(main && main.pointCount === main.points.length && main.points.length >= 200, `main polyline carried whole (${main.points.length} points)`);
  const srcPts = new Set();
  for (const w of SHORE.polylines) for (const [lon, lat] of w.points) srcPts.add(`${lon},${lat}`);
  let verbatim = 0; let clippedOk = 0; let bad = 0;
  for (const [lon, lat, prov] of main.points) {
    if (prov === 'osm-verbatim') {
      if (srcPts.has(`${lon},${lat}`)) verbatim += 1; else bad += 1;
    } else {
      // a clip point must lie on a source segment (distance ~0)
      if (distToShoreM(lat, lon) <= 1.0) clippedOk += 1; else bad += 1;
    }
  }
  ok(bad === 0 && verbatim >= 200, `every carried point is verbatim OSM (${verbatim}) or a true boundary clip (${clippedOk})`);
  ok(near(main.points[0][0], span.span.westLon, 1e-6) && near(main.points[main.points.length - 1][0], span.span.eastLon, 1e-6), 'polyline starts and ends exactly on the span boundaries');
  const waySet = new Set(SHORE.polylines.map((w) => w.wayId));
  ok(main.assembledFromWayIds.every((id) => waySet.has(id)) && main.assembledFromWayIds.includes(1216968926) && main.assembledFromWayIds.includes(5455071), 'assembled from real OSM ways, incl. the Coal Harbour (1216968926) and port (5455071) lines');
  // the carried line's own crossings agree with the table's
  const chainSegs = [];
  const px = main.points.map(([lon, lat]) => project(lat, lon));
  for (let i = 1; i < px.length; i += 1) chainSegs.push([px[i - 1], px[i]]);
  let maxDis = 0;
  for (const row of CORR.deviationTable) {
    const c = shoreLatAtLonFrom(chainSegs, row.lon, row.gameLat);
    if (c !== null) maxDis = Math.max(maxDis, Math.abs((c - row.trueLat) * 111320));
  }
  ok(maxDis <= CORR.trueShoreSpan.chainCrossCheckMaxDisagreementM + 0.6, `carried line reproduces the table's crossings (max disagreement ${maxDis.toFixed(1)} m)`);
}

console.log('CORRECTION: deviation table recomputed');
{
  ok(CORR.deviationTable.length >= 20, `${CORR.deviationTable.length} sampled longitudes`);
  let bad = 0;
  for (const row of CORR.deviationTable) {
    const g = gameLatAtLon(row.lon);
    const t = shoreLatAtLon(row.lon, g);
    if (!near(row.gameLat, g, 1e-5) || !near(row.trueLat, t, 1e-5)
      || !near(row.deviationM, (t - g) * 111320, 0.6)
      || !near(row.perpendicularM, distToShoreM(g, row.lon), 0.6)) bad += 1;
  }
  ok(bad === 0, 'every row: gameLat, trueLat, deviationM and perpendicularM recompute from the sources');
  const granville = CORR.deviationTable.find((r) => r.lon === WATERLINE[0][0]);
  ok(near(granville.trueLat, 49.29017, 1e-4) && near(granville.perpendicularM, 432.9, 1.0), 'Granville foot row reconciles with SHORE-PULL (true shore lat 49.29017, 432.9 m)');
  const cambie = CORR.deviationTable.find((r) => r.lon === -123.10984);
  ok(near(cambie.trueLat, 49.28673, 1e-4) && near(cambie.perpendicularM, 220.3, 1.0), 'Cambie join row reconciles with SHORE-PULL (true shore lat 49.28673, 220.3 m)');
}

console.log('CORRECTION: heliport against the true shore');
{
  const H = HELIJET.heliport; const C = CORR.heliport;
  ok(C.recordedFigure.metresNorthOfPortWaterline === H.offshore.metresNorthOfPortWaterline, 'the recorded 294.4 m figure is carried from helijet.json, not re-invented');
  const trueLat = shoreLatAtLon(H.referencePoint.lon, gameLatAtLon(H.referencePoint.lon));
  ok(near(C.againstTrueShore.trueShoreLatAtHeliportLon, trueLat, 1e-5)
    && near(C.againstTrueShore.verticalDistanceM, (H.referencePoint.lat - trueLat) * 111320, 0.6)
    && near(C.againstTrueShore.perpendicularDistanceM, distToShoreM(H.referencePoint.lat, H.referencePoint.lon), 0.6),
  `re-derived: the REF point stands ${C.againstTrueShore.perpendicularDistanceM} m off the TRUE shore (not 294.4 m)`);
  ok(C.againstTrueShore.verticalDistanceM < C.recordedFigure.metresNorthOfPortWaterline / 4, 'the true offshore distance is under a quarter of the flat-line figure');
  const cornersOk = C.deck.corners.every((c) => {
    const r = classify(c.lat, c.lon, 'south');
    return r.gameClass === c.gameClass && r.trueClass === c.trueClass && near(r.distanceToTrueShoreM, c.distanceToTrueShoreM, 0.6);
  });
  ok(cornersOk && C.deck.stillStands === C.deck.corners.every((c) => c.trueClass === 'water'), 'deck corners recompute; stillStands matches their true classes');
  const corrLon = unproject(H.shoreCorridor.x, 0).lon;
  const shoreY = project(shoreLatAtLon(corrLon, PORT_DIALS.shoreLat), corrLon).y;
  const waterRun = (shoreY - H.shoreCorridor.fromDeckSouthEdgeY) / PPM;
  const landRun = (project(PORT_DIALS.shoreLat, corrLon).y - shoreY) / PPM;
  ok(near(C.shoreCorridor.waterRunM, waterRun, 1.0) && near(C.shoreCorridor.landRunM, landRun, 1.0)
    && C.shoreCorridor.crossesLand === (waterRun > 0 && landRun > 0),
  `corridor recompute: ${C.shoreCorridor.waterRunM} m of water, then ${C.shoreCorridor.landRunM} m of land to the flat line it was drawn to`);
}

console.log('CORRECTION: WO-2 anchors');
{
  const T = WF.terminals;
  const expect = {
    'wf-station': [T.waterfront.station.lat, T.waterfront.station.lon, 'south'],
    'wf-berth-nb': [T.waterfront.northboundDeparture.lat, T.waterfront.northboundDeparture.lon, 'south'],
    'wf-berth-sb': [T.waterfront.southboundArrival.lat, T.waterfront.southboundArrival.lon, 'south'],
    'seabus-nb-start': [WF.crossing.shapes.northbound[0][0], WF.crossing.shapes.northbound[0][1], 'south'],
    'seabus-nb-end': [WF.crossing.shapes.northbound.at(-1)[0], WF.crossing.shapes.northbound.at(-1)[1], 'north'],
    'lq-station': [T.lonsdale.station.lat, T.lonsdale.station.lon, 'north'],
    'lq-berth-nb': [T.lonsdale.northboundArrival.lat, T.lonsdale.northboundArrival.lon, 'north'],
    'lq-berth-sb': [T.lonsdale.southboundDeparture.lat, T.lonsdale.southboundDeparture.lon, 'north'],
  };
  let bad = 0;
  for (const [id, [lat, lon, shore]] of Object.entries(expect)) {
    const a = CORR.anchors.find((x) => x.id === id);
    const r = classify(lat, lon, shore);
    if (!a || a.gameClass !== r.gameClass || a.trueClass !== r.trueClass || a.flipped !== r.flipped
      || !near(a.distanceToTrueShoreM, r.distanceToTrueShoreM, 0.6)) { bad += 1; console.error('  mismatch:', id); }
  }
  ok(bad === 0, 'all eight terminal/shape point anchors recompute (class, flip, distance)');
  const wfApron = CORR.anchors.find((x) => x.id === 'wf-apron');
  ok(wfApron.rectPx.x === WATERFRONT_STATION.apron.x && wfApron.rectPx.width === WATERFRONT_STATION.apron.width
    && wfApron.trueClass === 'land' && wfApron.flipped === true,
  'Waterfront apron: the rect is waterfront.js\'s own, and under the true line it stands wholly on land — its pier reach never reaches water');
  const lqApron = CORR.anchors.find((x) => x.id === 'lq-apron');
  ok(lqApron.rectPx.x === LONSDALE_TERMINAL.apron.x && lqApron.trueClass === 'land' && lqApron.flipped === true,
  'Lonsdale apron: game water (uncompiled far shore) → true land at the shore\'s edge');
  const flipSet = new Set(CORR.anchors.filter((a) => a.flipped).map((a) => a.id));
  ok(JSON.stringify([...flipSet].sort()) === JSON.stringify([...CORR.flips].sort()), 'the flips list is exactly the flipped anchors');
  for (const id of ['wf-berth-nb', 'wf-berth-sb', 'seabus-nb-start', 'lq-station', 'lq-berth-nb', 'lq-berth-sb']) {
    ok(flipSet.has(id), `${id} is on the flips list`);
  }
  ok(!flipSet.has('wf-station') && !flipSet.has('seabus-nb-end'), 'the station point and the shape\'s Lonsdale end do not flip');
}

console.log(`WATERLINE-CORRECTION: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
