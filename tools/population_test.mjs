// Headless acceptance test — POPULATION PASS Unit 2: CASTS
// MAP-WIDE (Lane C, Wave 13).
//
// Unit 1 derived the zones; this unit populates them. The
// spawner's cast tables gain the six derived kinds (same row
// law as U-028: a type with no row in a kind NEVER stands in
// that kind), and derived zones deal density-scaled casts —
// count = floor(base × band) from the zone record's own
// member-place count, the bands data in NPC_SPAWN_DIALS.
// dealCast, createZoneSpawner, the U-027 status feed and the
// U-035 weather overrides consume derived zones with no code
// forks: they already key on zone records, and this test is
// the proof.
//
//   CENSUS     the whole map dealt at 08:00, 14:00, 21:00
//              and 00:30 (casts deal by the hour; 00:30 is
//              hour 0's deal). Totals printed and asserted
//              sane: night ≠ noon, bar ground peaks late,
//              service ground peaks morning, retail peaks
//              day.
//   SWEEP      the U-028 wrong-kind sweep generalized: every
//              body dealt anywhere on the map, at any hour,
//              is a type its zone kind's table allows — plus
//              the named claims the tables make (no dealer
//              on service ground, ever; no morning queue at
//              a pub; no crowd on anchored retail).
//   DENSITY    a thick face deals more than a thin one, by
//              the dial bands, named in the because; a set
//              piece's cast carries no density line and is
//              exactly what U-028 dealt.
//   WEATHER    rain moves a derived retail strip's crowd to
//              cover and its dealers to the huddle by the
//              same U-035 law; an anchored-retail zone's
//              casts stand (its rules name the pharmacy).
//   SURFACES   the spawner stands a derived zone's bodies
//              inside its polygon; the status feed composes
//              a derived zone's presence and counts a census
//              body standing on derived ground.
//
// Run: node tools/population_test.mjs
import {
  NPC_SPAWN_DIALS, dealCast, createZoneSpawner, overrideCastSpecs,
} from '../client/js/npc.js';
import {
  CORNER_ZONES, DERIVED_ZONES, ALL_ZONES, zoneById,
  createZoneStatusFeed, pointInPolygon,
} from '../client/js/v1-corners.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const DERIVED_KINDS = ['retail-frontage', 'bar-frontage', 'service-ground', 'anchored-retail', 'doorway-ground', 'bench-ground'];

// ---------- the tables exist, in the U-028 row shape ----------
console.log('cast tables: the derived kinds are dealt by the same row law');
for (const kind of DERIVED_KINDS) {
  const rows = NPC_SPAWN_DIALS.cast[kind];
  ok(Array.isArray(rows) && rows.length > 0
    && rows.every((r) => typeof r.type === 'string' && 'faction' in r
      && Number.isFinite(r.base) && Array.isArray(r.hours) && r.hours.length === 2),
    `${kind} has a cast table in the U-028 row shape (${rows ? rows.length : 0} rows)`);
}
ok(Array.isArray(NPC_SPAWN_DIALS.densityBands) && NPC_SPAWN_DIALS.densityBands.length >= 2
  && NPC_SPAWN_DIALS.densityBands.every((b, i, a) => i === 0 || b.minPlaces > a[i - 1].minPlaces),
  'density bands are data in the dials, ascending by minPlaces');

// ---------- census at four dealt hours ----------
console.log('census: the map dealt at 08:00 / 14:00 / 21:00 / 00:30');
function census(hour) {
  const byKind = {};
  let total = 0;
  for (const z of ALL_ZONES) {
    const n = dealCast(z, hour, null).length;
    total += n;
    byKind[z.kind] = (byKind[z.kind] || 0) + n;
  }
  return { total, byKind };
}
const c08 = census(8);
const c14 = census(14);
const c21 = census(21);
const c00 = census(0); // 00:30 is hour 0's deal — casts deal by the hour
for (const [label, c] of [['08:00', c08], ['14:00', c14], ['21:00', c21], ['00:30', c00]]) {
  console.log(`  census ${label}: ${c.total} bodies — ${Object.entries(c.byKind).map(([k, n]) => `${k} ${n}`).join(', ')}`);
}
ok(c14.total !== c00.total, `night ≠ noon (${c00.total} at 00:30 vs ${c14.total} at 14:00)`);
ok(c21.total > c14.total, 'the evening deal is the day\'s peak (bars + retail dealers + doorways)');
ok(c14.total > c00.total, 'midday stands more bodies than the small hours');
ok(c08.byKind['bar-frontage'] === 0 && c14.byKind['bar-frontage'] === 0,
  'bar ground deals nobody by day');
ok(c21.byKind['bar-frontage'] > 0 && c00.byKind['bar-frontage'] > 0,
  'bar ground peaks late (dealt at 21:00 and still standing at 00:30)');
ok(c08.byKind['service-ground'] > c14.byKind['service-ground'],
  'service ground peaks in the morning (the queue is a morning thing)');
ok(c21.byKind['service-ground'] === 0 && c00.byKind['service-ground'] === 0,
  'service ground is empty at night — it works days');
ok(c14.byKind['retail-frontage'] > c00.byKind['retail-frontage'],
  'retail peaks by day and thins to its night dealers');

// ---------- the wrong-kind sweep, generalized map-wide ----------
console.log('sweep: no body stands anywhere its kind\'s table does not allow');
let swept = 0;
let violations = 0;
for (const zone of ALL_ZONES) {
  const allowed = new Set((NPC_SPAWN_DIALS.cast[zone.kind] || []).map((r) => r.type));
  for (let hour = 0; hour < 24; hour += 1) {
    for (const spec of dealCast(zone, hour, null)) {
      swept += 1;
      if (!allowed.has(spec.type)) {
        violations += 1;
        console.error(`  wrong kind: ${spec.type} on ${zone.kind} (${zone.id}) at ${hour}:00`);
      }
    }
  }
}
ok(violations === 0, `${swept} bodies swept across ${ALL_ZONES.length} zones × 24 hours — zero wrong-kind`);
// the sweep's named claims, derived from the tables
const zonesOfKind = (kind) => DERIVED_ZONES.filter((z) => z.kind === kind);
ok(zonesOfKind('service-ground').every((z) => [0, 8, 14, 21].every((h) => dealCast(z, h, null).every((s) => s.type !== 'dealer'))),
  'no dealer stands on service ground, at any sampled hour');
ok(zonesOfKind('bar-frontage').every((z) => dealCast(z, 9, null).length === 0),
  'no morning crowd at a pub: bar ground deals nothing at 09:00');
ok(zonesOfKind('service-ground').every((z) => dealCast(z, 23, null).every((s) => s.type !== 'regular')),
  'no queue at night: service ground deals no regulars at 23:00');
ok(zonesOfKind('service-ground').some((z) => dealCast(z, 9, null).some((s) => s.type === 'regular')),
  'the morning queue exists: service ground deals regulars at 09:00');
ok(zonesOfKind('anchored-retail').every((z) => [0, 8, 14, 21].every((h) => dealCast(z, h, null).every((s) => s.type !== 'regular' && s.type !== 'dealer'))),
  'anchored retail never deals a crowd or a dealer (the NW corner\'s rule)');
ok(zonesOfKind('retail-frontage').every((z) => [8, 14, 21].every((h) => dealCast(z, h, null).every((s) => s.type !== 'outreach' && s.type !== 'security'))),
  'retail frontage deals no outreach or security — vendors, crowd, night dealers only');

// ---------- density: the data makes thick ground busier ----------
console.log('density: member-place count scales the deal, by the dial bands');
const retail = zonesOfKind('retail-frontage');
const thick = retail.reduce((a, b) => (b.memberCount > a.memberCount ? b : a));
const thin = retail.reduce((a, b) => (b.memberCount < a.memberCount ? b : a));
const bandOf = (n) => NPC_SPAWN_DIALS.densityBands.reduce((acc, b) => (n >= b.minPlaces ? b : acc), NPC_SPAWN_DIALS.densityBands[0]);
const thickVendors = dealCast(thick, 14, null).filter((s) => s.type === 'vendor').length;
ok(thickVendors === Math.floor(2 * bandOf(thick.memberCount).mult),
  `the thickest retail face (${thick.id}, ${thick.memberCount} places, band ×${bandOf(thick.memberCount).mult}) deals ${thickVendors} vendors`);
const thinCast = dealCast(thin, 14, null);
ok(thinCast.every((s) => s.because.some((line) => line.startsWith('density:'))),
  `every body on a derived zone carries its density line (thin face: ${thin.id}, ${thin.memberCount} places)`);
ok(dealCast(thick, 14, null).length > dealCast(thin, 14, null).length,
  'a thick face stands more bodies than a thin one at the same hour');
const setPiece = zoneById('merch_block_south');
const setCast = dealCast(setPiece, 14, null);
ok(setCast.length === 6 && setCast.every((s) => !s.because.some((line) => line.includes('density'))),
  'the set piece deals exactly U-028\'s cast (3 vendors + 3 regulars at 14:00), no density line');

// ---------- weather: the same law on derived ground ----------
console.log('weather: rain moves derived casts by the U-035 rules');
const rain = { raining: true, condition: 'rain' };
const retailZone = retail.find((z) => dealCast(z, 14, null).some((s) => s.type === 'vendor'));
const dayCast = overrideCastSpecs(retailZone, dealCast(retailZone, 14, null), rain);
ok(dayCast.filter((s) => s.type === 'vendor' || s.type === 'regular')
  .every((s) => s.weatherOverride.action === 'cover' && s.weatherOverride.standsHere === false),
  `rain sends a derived retail strip's vendors and crowd to cover (${retailZone.id})`);
const nightCast = overrideCastSpecs(retailZone, dealCast(retailZone, 21, null), rain);
ok(nightCast.filter((s) => s.type === 'dealer')
  .every((s) => s.weatherOverride.action === 'huddle' && s.weatherOverride.standsHere === false),
  'rain huddles a derived strip\'s dealers at the benches, same as the set pieces');
const anchored = zonesOfKind('anchored-retail')[0];
const anchoredCast = overrideCastSpecs(anchored, dealCast(anchored, 14, null), rain);
ok(anchoredCast.length > 0 && anchoredCast.every((s) => s.weatherOverride.action === 'stay-open-anchor' && s.weatherOverride.standsHere === true),
  `an anchored-retail zone's cast stands in the rain — its rules name the pharmacy (${anchored.id})`);

// ---------- surfaces: spawner + status feed, no forks ----------
console.log('surfaces: the spawner and the status feed consume derived zones as records');
const spawner = createZoneSpawner();
const derived = DERIVED_ZONES.find((z) => dealCast(z, 14, null).length >= 3);
const { active } = spawner.sync({ zone: derived.id, hour: 14 });
ok(active.length === dealCast(derived, 14, null).length && active.length > 0,
  `the spawner stands the derived zone's dealt cast (${derived.id}: ${active.length} bodies)`);
ok(active.every((b) => pointInPolygon(b.x, b.y, derived.poly)),
  'every spawned body stands inside the derived polygon');
const feed = createZoneStatusFeed({});
const status = feed.statusFor(derived.id);
ok(!!status && status.kind === derived.kind
  && status.presence.DEALERS.sources.some((line) => line.includes(`base`)),
  `the status feed composes a derived zone's presence from its kind base (${derived.id})`);
const censusZone = DERIVED_ZONES.find((z) => z.id !== derived.id);
feed.update(censusZone.centroid.x, censusZone.centroid.y, [{ x: censusZone.centroid.x, y: censusZone.centroid.y, faction: 'DEALERS' }]);
ok(feed.statusFor(censusZone.id).occupants.total >= 1,
  'a census body standing on derived ground counts toward its zone\'s status');
ok(CORNER_ZONES.every((z) => feed.statusFor(z.id) !== null),
  'set-piece statuses still compose through the same feed');

console.log(`\npopulation_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
