// parks_gap_test.mjs — PARK REGISTER GAP PATCH (receipts/PARKS-GAP.md).
//
// Proven here:
//   A. the patch parses, carries the world frame the game actually
//      uses (DTES_DATA.meta: 32 px/m, origin 49.320 / -123.170),
//      and names the register it patches;
//   B. every patched park projects into the world frame onto real
//      ground — inside the world, NOT solid on the shipped
//      collision grid (no building footprint, no water), above
//      the inlet on the elevation grid — at its stored px;
//   C. no patched park duplicates the register: fresh id, fresh
//      name, its point stands outside every registered park's
//      bounds, and no two patched parks share a point;
//   D. every patched park carries its provenance — a named source
//      and an honest precision; bounds are either real or null
//      with the UNKNOWN stated, never padded from the point;
//   E. the audit's false positives stay out: no entry is a
//      parking facility wearing 'park' in its name.
//
// INTEGRATION SUPERSESSION (receipts/INTEGRATION-PARKS-041-
// 054.md): the register this patch audited has since merged
// the fourteen surveyed parks (PARKS 11 → 25), including the
// two patched parks themselves — harbour-green and
// coal-harbour now stand in PARKS with surveyed bounds
// (RFC-004 041/042). The patch file is unchanged (it is the
// signed audit record); the checks that asserted the
// pre-merge register now assert the merged state instead:
// the audit count is the register AS FOUND (11), and §C's
// no-duplication checks read as exactly-one-entry, carrying
// the surveyed bounds, point inside its own entry and
// outside every other.
// FOLLOW-ON (receipts/INTEGRATION-PARKS-055.md): vanier-
// park (order 055) has since merged by the identical step
// — the register now holds 26, and §C's outside-every-other
// checks run against it as against every other entry.
//
// Run: node tools/parks_gap_test.mjs

import { readFileSync } from 'node:fs';

const { Map } = await import('../client/js/map.js');
const { PARKS } = await import('../client/js/parks.js');
const { DTES_DATA } = await import('../client/js/dtes-places.js');

const GAP = JSON.parse(readFileSync(new URL('../client/data/parks-gap.json', import.meta.url), 'utf8'));
const SURVEY = JSON.parse(readFileSync(new URL('../client/data/park-survey.json', import.meta.url), 'utf8'));
const SURVEY_ENTRIES = Object.fromEntries(SURVEY.entries.map((e) => [e.id, e.registerEntry]));

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

// The estate projection, exactly as client/js/map.js states it.
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(DTES_DATA.meta.originLat * Math.PI / 180);
const projectLon = (lon) => (lon - DTES_DATA.meta.originLon) * LON_SCALE * DTES_DATA.meta.pixelsPerMeter;
const projectLat = (lat) => (DTES_DATA.meta.originLat - lat) * METERS_PER_DEGREE * DTES_DATA.meta.pixelsPerMeter;

// Elevation grid (client/data/elevation.json): 20 m cells,
// int16 decimetres, base64 LE — cells at/below 0.5 m are the
// inlet (client/js/topo.js's own water rule).
const ELEV = JSON.parse(readFileSync(new URL('../client/data/elevation.json', import.meta.url), 'utf8'));
const elevBuf = Buffer.from(ELEV.data, 'base64');
function elevationAt(x, y) {
  const col = Math.floor(x / (ELEV.meta.cellM * ELEV.meta.pixelsPerMeter));
  const row = Math.floor(y / (ELEV.meta.cellM * ELEV.meta.pixelsPerMeter));
  if (col < 0 || row < 0 || col >= ELEV.meta.cols || row >= ELEV.meta.rows) return null;
  return elevBuf.readInt16LE((row * ELEV.meta.cols + col) * 2) / 10;
}
const solidAt = (x, y) => Map.isSolid(Math.floor(x / Map.tileSize), Math.floor(y / Map.tileSize));
const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// ---------- A: shape + frame ----------
{
  check('patch format is skidz-parks-gap/1', GAP.format === 'skidz-parks-gap/1', GAP.format);
  check('patch frame matches DTES_DATA.meta',
    GAP.frame.pixelsPerMeter === DTES_DATA.meta.pixelsPerMeter
    && GAP.frame.originLat === DTES_DATA.meta.originLat
    && GAP.frame.originLon === DTES_DATA.meta.originLon,
    JSON.stringify(GAP.frame));
  check('patch names the register it patches',
    GAP.register && GAP.register.file === 'client/js/parks.js' && GAP.register.export === 'PARKS');
  check('register audit count is the register as found (11, pre-merge)',
    GAP.register.entriesAudited === 11,
    `patch says ${GAP.register.entriesAudited}`);
  check('register now holds 26 after the integration merges (11 + fourteen surveyed + vanier-park, order 055)',
    PARKS.length === 26, `register holds ${PARKS.length}`);
  check('patch carries at least one park', Array.isArray(GAP.parks) && GAP.parks.length >= 1, `${GAP.parks && GAP.parks.length}`);
}

// ---------- B/C/D/E: per park ----------
{
  const regIds = new Set(PARKS.map((p) => p.id));
  const regNames = new Set(PARKS.map((p) => norm(p.name)));
  const seenPoints = new Set();
  for (const park of GAP.parks) {
    const p = { x: projectLon(park.point.lon), y: projectLat(park.point.lat) };
    check(`${park.id}: stored px matches the estate projection`,
      Math.abs(p.x - park.point.x) <= 1 && Math.abs(p.y - park.point.y) <= 1,
      `${p.x},${p.y} vs ${park.point.x},${park.point.y}`);
    check(`${park.id}: inside the world`, p.x >= 0 && p.y >= 0 && p.x < Map.width && p.y < Map.height);
    check(`${park.id}: not solid (no footprint, no water)`, !solidAt(p.x, p.y));
    const e = elevationAt(p.x, p.y);
    check(`${park.id}: above the inlet`, e !== null && e > 0.5, `elev ${e}`);

    // Post-merge (see header): the patched park IS registered
    // now, exactly once, under its surveyed bounds — the
    // no-duplication substance, asserted against the merged
    // register instead of the pre-merge absence.
    const own = PARKS.filter((pk) => pk.id === park.id);
    check(`${park.id}: registered exactly once after the merge`, own.length === 1, `${own.length} entries`);
    check(`${park.id}: name registered exactly once after the merge`,
      PARKS.filter((pk) => norm(pk.name) === norm(park.name)).length === 1);
    if (own.length === 1) {
      const se = SURVEY_ENTRIES[park.id];
      check(`${park.id}: registered bounds are the surveyed bounds (RFC-004 041/042)`,
        !!se && own[0].lonW === se.lonW && own[0].lonE === se.lonE && own[0].latS === se.latS && own[0].latN === se.latN);
      check(`${park.id}: point stands inside its own registered bounds`,
        park.point.lon >= own[0].lonW && park.point.lon <= own[0].lonE
        && park.point.lat >= own[0].latS && park.point.lat <= own[0].latN);
    }
    for (const reg of PARKS) {
      if (reg.id === park.id) continue;
      check(`${park.id}: point stands outside ${reg.id}'s bounds`,
        !(park.point.lon >= reg.lonW && park.point.lon <= reg.lonE
          && park.point.lat >= reg.latS && park.point.lat <= reg.latN),
        `${park.point.lat},${park.point.lon} inside ${reg.id}`);
    }
    const key = `${park.point.lat},${park.point.lon}`;
    check(`${park.id}: point is not shared with another patched park`, !seenPoints.has(key));
    seenPoints.add(key);

    check(`${park.id}: provenance names its source`,
      park.provenance && typeof park.provenance.source === 'string' && park.provenance.source.length > 20);
    check(`${park.id}: precision is stated`, typeof park.precision === 'string' && park.precision.length > 3);
    check(`${park.id}: bounds are real or honestly null`,
      park.bounds === null
        ? typeof park.boundsState === 'string' && park.boundsState.startsWith('UNKNOWN')
        : ['lonW', 'lonE', 'latS', 'latN'].every((k) => typeof park.bounds[k] === 'number'));

    check(`${park.id}: not a parking facility in disguise`, !/parking/i.test(park.name));
  }
}

console.log(`\n${total - failures}/${total} checks passed`);
if (failures > 0) process.exit(1);
