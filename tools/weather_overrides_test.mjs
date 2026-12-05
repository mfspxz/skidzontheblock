// Headless acceptance test — U-035 WEATHER + ROUTINE
// OVERRIDES (Lane C, Wave 11). The production package's test:
// "Simulate rain at 2:00 PM; verify all outdoor NPCs (role:
// dealer, vendor, crowd) either seek cover (e.g. move to
// Carnegie CC) or adjust routines (e.g. dealers huddle near
// benches), with no NPCs appearing in alleys unless
// corners.json allows (e.g. Owl Drugs pharmacy remains
// open)." Here the override is a layer on the dealt
// population (U-031/U-034 machinery): composed from the
// weather state + the zone record + the dealt state —
// deterministic, no rolls — with every moved body's
// destination named, and clearing the weather restoring
// the dealt routines exactly.
// Run: node tools/weather_overrides_test.mjs
import fs from 'node:fs';
import {
  createZoneSpawner, dealCast, routineStateAt, vendorStateAt,
  populationStatesAt, populationInZone, applyWeatherOverrides,
  weatherDecisionFor, weatherStateOf, overrideCastSpecs,
  NPC_IDENTITIES, NPC_WEATHER_DIALS,
} from '../client/js/npc.js';
import { zoneById, pointInPolygon } from '../client/js/v1-corners.js';

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.log('FAIL', label); }
}
function eq(a, b, label) {
  ok(a === b, `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
}
function deep(a, b, label) {
  ok(JSON.stringify(a) === JSON.stringify(b), `${label}\n  got  ${JSON.stringify(a)}\n  want ${JSON.stringify(b)}`);
}

const RAIN = { condition: 'rain', raining: true, rainMm: 1.2 };
const CLEAR = { condition: 'clear', raining: false, rainMm: 0 };
const dusty = NPC_IDENTITIES.find((i) => i.id === 'dusty_2023');
const tina = NPC_IDENTITIES.find((i) => i.id === 'tina_2010');
const byId = (states, id) => states.find((s) => s.identityId === id);

// ---------- weather input shapes ----------
console.log('weather input: day snapshot, effects surface, plain state');
{
  eq(weatherStateOf(null), null, 'no weather supplied → null');
  const snap = weatherStateOf({ weatherPhase: 'rain', effects: { condition: 'rain', raining: true, rainMm: 0.8 } });
  ok(snap.raining === true && snap.condition === 'rain', 'day.js snapshot shape reads raining');
  ok(weatherStateOf({ condition: 'drizzle', raining: true }).raining === true, 'survivalEffects surface reads raining');
  ok(weatherStateOf({ condition: 'storm' }).raining === true, 'condition alone derives raining (storm)');
  ok(weatherStateOf(CLEAR).raining === false, 'clear is not raining');
}

// ---------- the dealt baseline at the package's hour (14:00) ----------
console.log('dealt baseline at 14:00 (minute 840)');
const dealt840 = populationStatesAt(840);
{
  const d = byId(dealt840, 'dusty_2023');
  eq(d.zoneId, 'merch_block_south', 'Dusty dealt selling on the blanket');
  eq(d.activity, 'selling', 'Dusty dealt activity selling');
  const t = byId(dealt840, 'tina_2010');
  eq(t.zoneId, 'benches_south', 'Tina dealt idle on the benches');
  eq(t.activity, 'idle', 'Tina dealt activity idle');
  const j = byId(dealt840, 'june_2019');
  eq(j.zoneId, 'carnegie_sw', 'June dealt checking-in at Carnegie');
  ok(!('weatherOverride' in d), 'no override marks on a clear deal');
}

// ---------- rain at 14:00 — the package's simulation ----------
console.log('rain at 14:00: dealers huddle, vendors seek cover, destinations named');
const rain840 = populationStatesAt(840, { weather: RAIN });
{
  const d = byId(rain840, 'dusty_2023');
  eq(d.zoneId, NPC_WEATHER_DIALS.huddleZoneId, 'Dusty moved to the benches');
  eq(d.activity, 'huddling', 'Dusty is huddling');
  eq(d.weatherOverride.action, 'huddle', 'Dusty override action is huddle');
  eq(d.weatherOverride.from.zoneId, 'merch_block_south', 'Dusty override names where he left');
  eq(d.weatherOverride.destinationZoneId, 'benches_south', 'Dusty override names his destination');
  ok(d.weatherOverride.because.length >= 1, 'Dusty override carries its because');
  eq(d.dialogueTag, 'merch-block.json#dusty', "Dusty's tag stays his dealt stop's — rain doesn't rewrite his lines");
  const t = byId(rain840, 'tina_2010');
  eq(t.zoneId, 'carnegie_sw', 'Tina moved under cover at Carnegie');
  eq(t.activity, 'under-cover', 'Tina is under cover');
  eq(t.weatherOverride.action, 'cover', 'Tina override action is cover');
  eq(t.weatherOverride.alleyVacated, false, 'Tina was not on an alley stop at 14:00');
  ok(pointInPolygon(t.vendor.spot.x, t.vendor.spot.y, zoneById('carnegie_sw').poly),
    'Tina stands at a spot inside the Carnegie polygon');
  deep(t.vendor.stock, vendorStateAt(tina, 840).vendor.stock,
    "Tina's stock fold is the dealt fold — the override moves bodies, not books");
  const j = byId(rain840, 'june_2019');
  deep(j, byId(dealt840, 'june_2019'), 'June (outreach, already at Carnegie) is untouched by the rain');
}

// ---------- rain at 13:50 — the alley stop is vacated ----------
console.log('rain at 13:50 (minute 830): the restocking lane empties');
const dealt830 = populationStatesAt(830);
const rain830 = populationStatesAt(830, { weather: RAIN });
{
  const t0 = byId(dealt830, 'tina_2010');
  eq(t0.activity, 'restocking', 'Tina dealt onto the restocking lane at 13:50');
  eq(t0.zoneId, 'merch_block_south', 'Tina dealt on the blanket block');
  const t = byId(rain830, 'tina_2010');
  eq(t.zoneId, 'carnegie_sw', 'Tina vacated the lane for cover');
  eq(t.weatherOverride.alleyVacated, true, 'the alley vacation is named on the override');
  ok(rain830.every((s) => s.activity !== 'restocking'), 'no body in the population stands on an alley stop in the rain');
  const d = byId(rain830, 'dusty_2023');
  eq(d.zoneId, 'benches_south', 'Dusty huddles from the Native Block too');
  eq(d.weatherOverride.from.zoneId, 'native_block', 'Dusty override names the Native Block as origin');
  const j = byId(rain830, 'june_2019');
  eq(j.zoneId, 'native_block', 'June (outreach) works the Native Block in the rain');
  ok(!('weatherOverride' in j), 'June carries no override');
}

// ---------- the open anchor: the pharmacy remains open ----------
console.log('open anchors: a stop the zone rules keep open stands as dealt');
{
  const pharmData = {
    identities: [{
      id: 'pharm_2001', slug: 'pharm', name: 'Pharm', role: 'vendor', faction: null,
      circuit: [{ activity: 'selling', anchor: 'native-block.json', zone: 'nw_corner' }],
    }],
  };
  const dealt = populationStatesAt(840, { data: pharmData });
  const decision = weatherDecisionFor(dealt[0], RAIN);
  eq(decision.action, 'stay-open-anchor', "the NW corner's pharmacy stop stays open in the rain");
  ok(/pharmacy/.test(decision.because.join(' ')), 'the decision names the pharmacy rule');
  deep(populationStatesAt(840, { data: pharmData, weather: RAIN }), dealt,
    'the pharmacy vendor stands exactly as dealt under rain');
  const coverData = {
    identities: [{
      id: 'inside_2002', slug: 'inside', name: 'Inside', role: 'vendor', faction: null,
      circuit: [{ activity: 'selling', anchor: 'native-block.json', zone: 'carnegie_sw' }],
    }],
  };
  eq(weatherDecisionFor(populationStatesAt(840, { data: coverData })[0], RAIN).action,
    'stay-under-cover', 'a stop already under cover stands');
}

// ---------- conservation + exact restoration ----------
console.log('population is conserved; clearing restores the deal exactly');
{
  eq(rain830.length, dealt830.length, 'rain moves bodies, it does not create or destroy them');
  const zones = ['merch_block_south', 'merch_block_main_east', 'native_block', 'benches_south', 'carnegie_sw', 'nw_corner'];
  const total = zones.reduce((n, z) => n + populationInZone(z, 830, { weather: RAIN }).length, 0);
  eq(total, NPC_IDENTITIES.length, 'every identity stands in exactly one zone under rain');
  deep(populationStatesAt(830, { weather: CLEAR }), dealt830, 'clear weather returns the dealt population exactly');
  deep(applyWeatherOverrides(dealt830, CLEAR), dealt830, 'applyWeatherOverrides with clear weather is the identity');
  deep(populationStatesAt(830, { weather: RAIN }), rain830, 'the override is deterministic — same inputs, same population');
}

// ---------- the cast form of the law ----------
console.log('cast overrides: annotation + who stands here');
{
  const merch = zoneById('merch_block_south');
  const specs14 = overrideCastSpecs(merch, dealCast(merch, 14), RAIN);
  ok(specs14.length > 0 && specs14.every((s) => s.weatherOverride), 'every merch spec carries its decision at 14:00');
  ok(specs14.filter((s) => s.type === 'vendor').every((s) => s.weatherOverride.action === 'cover'
    && s.weatherOverride.destinationZoneId === 'carnegie_sw' && s.weatherOverride.standsHere === false),
    'blanket vendors seek cover at Carnegie — they do not stand here in the rain');
  ok(specs14.filter((s) => s.type === 'regular').every((s) => s.weatherOverride.action === 'cover'
    && s.weatherOverride.standsHere === false), 'the blanket crowd seeks cover too');
  const specs20 = overrideCastSpecs(merch, dealCast(merch, 20), RAIN);
  ok(specs20.filter((s) => s.type === 'dealer').every((s) => s.weatherOverride.action === 'huddle'
    && s.weatherOverride.destinationZoneId === 'benches_south' && s.weatherOverride.standsHere === false),
    'night dealers leave the blanket to huddle on the benches');
  const benches = zoneById('benches_south');
  const benchSpecs = overrideCastSpecs(benches, dealCast(benches, 14), RAIN);
  ok(benchSpecs.filter((s) => s.type === 'dealer').every((s) => s.weatherOverride.action === 'huddle'
    && s.weatherOverride.standsHere === true && s.weatherOverride.to.activity === 'huddling'),
    'bench dealers huddle in place — they stand here, huddling');
  const nw = zoneById('nw_corner');
  const nwSpecs = overrideCastSpecs(nw, dealCast(nw, 14), RAIN);
  ok(nwSpecs.filter((s) => s.type === 'vendor').every((s) => s.weatherOverride.action === 'stay-open-anchor'
    && s.weatherOverride.standsHere === true), 'NW corner smoke vendors stand — the pharmacy remains open');
  ok(nwSpecs.filter((s) => s.type === 'security').every((s) => s.weatherOverride.action === 'stay-open-anchor'
    && s.weatherOverride.standsHere === true),
    'NW corner security stands with the corner — the open anchor holds its whole dealt population');
  const plain = dealCast(merch, 14);
  deep(overrideCastSpecs(merch, plain, null), plain, 'no weather → cast specs untouched');
  deep(overrideCastSpecs(merch, plain, CLEAR), plain, 'clear weather → cast specs untouched');
}

// ---------- spawner integration ----------
console.log('spawner: rain moves identity bodies; clearing restores U-028/U-031 exactly');
{
  const dry = createZoneSpawner({ routines: true });
  const dryMerch = dry.sync({ zone: 'merch_block_south', hour: 13, minuteOfDay: 830 });
  ok(dryMerch.active.some((b) => b.identityId === 'tina_2010' && b.activity === 'restocking'),
    'dry: Tina restocks on the blanket');
  const wet = createZoneSpawner({ routines: true });
  const wetBenches = wet.sync({ zone: 'benches_south', hour: 13, minuteOfDay: 830, weather: RAIN });
  const dustyBody = wetBenches.active.find((b) => b.identityId === 'dusty_2023');
  ok(dustyBody && dustyBody.activity === 'huddling' && dustyBody.weatherOverride.action === 'huddle',
    'rain: Dusty stands on the benches huddling, override on the body');
  const wetMerch = wet.sync({ zone: 'merch_block_south', hour: 13, minuteOfDay: 830, weather: RAIN });
  ok(!wetMerch.active.some((b) => b.identityId === 'tina_2010'), 'rain: Tina is gone from the blanket');
  ok(!wetMerch.active.some((b) => b.type === 'vendor' && !b.identity), 'rain: no cast vendor stands on the blanket');
  const wetCarn = wet.sync({ zone: 'carnegie_sw', hour: 13, minuteOfDay: 830, weather: RAIN });
  const tinaBody = wetCarn.active.find((b) => b.identityId === 'tina_2010');
  ok(tinaBody && tinaBody.activity === 'under-cover' && tinaBody.weatherOverride.alleyVacated === true,
    'rain: Tina stands under cover at Carnegie, alley vacation on the body');
  const cleared = createZoneSpawner({ routines: true });
  const clearedMerch = cleared.sync({ zone: 'merch_block_south', hour: 13, minuteOfDay: 830, weather: CLEAR });
  deep(clearedMerch.active, dryMerch.active, 'clearing the weather restores the dry spawner exactly');
  const wetBenchesCast = wet.sync({ zone: 'benches_south', hour: 14, minuteOfDay: 840, weather: RAIN });
  ok(wetBenchesCast.active.filter((b) => b.type === 'dealer' && !b.identity)
    .every((b) => b.weatherOverride && b.weatherOverride.action === 'huddle'),
    'rain: bench cast dealers stand huddling, annotated');
}

// ---------- no dice in the module ----------
{
  const src = fs.readFileSync(new URL('../client/js/npc.js', import.meta.url), 'utf8');
  ok(!/Math\.random/.test(src), 'npc.js contains no Math.random — weather moves bodies by rule');
  ok(!/setTimeout|setInterval|fetch\(/.test(src), 'npc.js has no timers and no network surface (G2)');
}

console.log(`\nWEATHER OVERRIDES ${failures ? 'FAILED' : 'OK'}: ${checks} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
