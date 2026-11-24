// HELIJET hunt proof — Vancouver Harbour Heliport (CBC7).
// Proves, against the published source data in
// client/data/helijet.json (Nav Canada Canada Flight
// Supplement, entry BCCBC7):
//   - the CFS reference point's DMS and decimal forms agree,
//     and the point projects into the world frame (32 px/m,
//     origin 49.320/-123.170) with the waterfront module's own
//     formula — the same formula that reproduces Waterfront
//     Station's known projection (135202, 122231).
//   - the pad lands on plausible ground: open water in THREE
//     independent answers (the waterfront module's waterline,
//     PORT_GEO's water rect, and the NRCan HRDEM elevation grid
//     read through the game's own heightAtLatLon), and inside
//     NO land footprint the port band defines.
//   - the deck (sized from the CFS FATO dimensions, labelled
//     derived in the data) sits fully over the water, and the
//     shore corridor (also labelled derived) runs from the
//     deck's south edge exactly to the module's waterline.
// The shoreline curve itself stays UNKNOWN — this suite proves
// the heliport placement only. See receipts/HELIJET-HUNT.md.
// Run: node tools/helijet_test.mjs
import { readFileSync } from 'node:fs';
import HELIJET from '../client/data/helijet.json' with { type: 'json' };
import { DTES_DATA } from '../client/js/dtes-places.js';
import {
  WATERFRONT_STATION, waterlineYAt, isWaterPoint, isWalkableShore,
} from '../client/js/systems/waterfront.js';
import { PORT_GEO } from '../client/js/systems/port.js';
import { installElevationGrid, heightAtLatLon } from '../client/js/elevation.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; } else console.log('  ok', label);
}
const M = 32; // px per metre at the compiled frame

console.log('HELIJET: the published point (Nav Canada CFS, CBC7)');
const H = HELIJET.heliport;
ok(H.code === 'CBC7', 'the facility is CBC7 — Vancouver / Harbour (Public) Heliport');
ok(H.operator === 'Pacific Heliport Services', 'operator is Pacific Heliport Services (Helijet\'s heliport subsidiary)');
ok(/Canada Flight Supplement/.test(HELIJET.meta.source), 'the source is the Nav Canada Canada Flight Supplement');
{
  // "N49 17 13 W123 06 22" -> decimal, the CFS REF field itself.
  const m = H.referencePoint.dms.match(/N(\d+) (\d+) (\d+) W(\d+) (\d+) (\d+)/);
  const lat = (+m[1]) + (+m[2]) / 60 + (+m[3]) / 3600;
  const lon = -((+m[4]) + (+m[5]) / 60 + (+m[6]) / 3600);
  ok(Math.abs(lat - H.referencePoint.lat) < 1e-6 && Math.abs(lon - H.referencePoint.lon) < 1e-6,
    'the DMS reference (N49 17 13 W123 06 22) and the decimal point agree');
  ok(H.referencePoint.elevationFt === 2, 'CFS elevation 2 ft — a floating deck, not the bench');
  ok(H.heliData.fatoTlofCentre.includes("90' x 90'"), 'the CFS FATO/TLOF centre (90\' x 90\') is carried as published');
}

console.log('HELIJET: projection into the world frame');
const { pixelsPerMeter: PPM, originLat: OLAT, originLon: OLON } = DTES_DATA.meta;
const LS = 111320 * Math.cos(OLAT * Math.PI / 180);
const project = (lat, lon) => ({
  x: Math.round((lon - OLON) * LS * PPM),
  y: Math.round((OLAT - lat) * 111320 * PPM),
});
{
  // The formula is the waterfront module's own — prove it on
  // the module's known anchor before trusting it here.
  const st = project(WATERFRONT_STATION.station.lat, WATERFRONT_STATION.station.lon);
  ok(st.x === 135202 && st.y === 122231 && st.x === WATERFRONT_STATION.station.x && st.y === WATERFRONT_STATION.station.y,
    'the shared formula reproduces Waterfront Station at (135202, 122231)');
  const p = project(H.referencePoint.lat, H.referencePoint.lon);
  ok(p.x === H.referencePoint.x && p.y === H.referencePoint.y,
    `the CFS point projects to (${H.referencePoint.x}, ${H.referencePoint.y}) at 32 px/m from origin 49.320/-123.170`);
  ok(p.x > WATERFRONT_STATION.station.x, 'the heliport stands east of Waterfront Station, as the real one does');
  ok(p.x > 0 && p.x < PORT_GEO.water.width && p.y > 0 && p.y < 181675,
    'the point is inside the compiled world (220589 x 181675 px)');
}

console.log('HELIJET: plausible ground — water in three independent answers, no footprint');
{
  const { x, y } = H.referencePoint;
  ok(isWaterPoint(x, y), 'the waterfront module answers water at the pad centre');
  const w = PORT_GEO.water;
  ok(x >= w.x && x < w.x + w.width && y >= w.y && y < w.y + w.height,
    'PORT_GEO answers water at the pad centre (inside its water rect)');
  installElevationGrid(JSON.parse(readFileSync(new URL('../client/data/elevation.json', import.meta.url), 'utf8')));
  const h = heightAtLatLon(H.referencePoint.lat, H.referencePoint.lon);
  ok(h <= 0.5, `the NRCan HRDEM grid reads water at the pad centre (${h.toFixed(1)} m through heightAtLatLon)`);
  ok(!isWalkableShore(x, y),
    'the pad is not walkable shore yet — the deck is data; wiring it is the integration lane\'s');
  const wl = waterlineYAt(x);
  const offshoreM = (wl - y) / M;
  ok(offshoreM > 50 && offshoreM < 1000,
    `the pad floats offshore of the game's port waterline (${offshoreM.toFixed(1)} m — the CFS's floating deck)`);
}

console.log('HELIJET: the deck and the corridor (both labelled derived in the data)');
{
  const d = H.deck;
  const inRect = (x, y, r) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height;
  const overlap = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  ok(inRect(H.referencePoint.x, H.referencePoint.y, d), 'the deck is centred on the published reference point');
  ok(d.width === d.widthM * M && d.height === d.depthM * M, 'the deck extent is stated in metres and resolved at 32 px/m');
  const landRects = {
    yard: PORT_GEO.yard, promenade: PORT_GEO.promenade, dock: PORT_GEO.dock,
    crabPark: PORT_GEO.crabPark, railStrip: PORT_GEO.railStrip, shoreCorridor: PORT_GEO.shoreCorridor,
  };
  for (const [name, r] of Object.entries(landRects)) {
    ok(!overlap(d, r), `the deck does not intersect PORT_GEO's ${name} footprint`);
  }
  ok(d.y + d.height < waterlineYAt(H.referencePoint.x),
    'the whole deck floats north of the waterline — water underneath, deck on top');
  const c = H.shoreCorridor;
  ok(c.fromDeckSouthEdgeY === d.y + d.height, 'the shore corridor starts at the deck\'s south edge');
  ok(c.toWaterlineY === waterlineYAt(H.referencePoint.x),
    'the shore corridor ends exactly on the module waterline — the ramps land on the waterline');
  ok(c.x >= d.x && c.x + c.width <= d.x + d.width, 'the corridor lands within the deck\'s span');
  ok(/derived/.test(c.provenance) && /derived/.test(d.provenance),
    'deck extent and corridor are labelled derived in the data — only the point is published');
}

console.log(`\nHELIJET: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
