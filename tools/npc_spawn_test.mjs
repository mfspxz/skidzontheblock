// Headless acceptance test — U-028 ZONE-SPECIFIC NPC SPAWNING.
// Package test: spawn NPCs in each zone and verify appropriate
// character types appear (vendors in merch, outreach workers
// in Native Block, dealers on benches). Here: the cast is
// DEALT from zone + hour + faction state (CHANCE-DOCTRINE —
// input, never output): the package's types appear in their
// zones, wrong-zone types never appear anywhere across a
// sweep of zones × hours × states, hour and zone changes
// despawn and re-deal, governor state moves the counts, the
// counts follow the exported dials, names come from the
// npc-exchange roster, and the same inputs deal the same cast
// twice. Run: node tools/npc_spawn_test.mjs
import { createZoneSpawner, dealCast, NPC_SPAWN_DIALS } from '../client/js/npc.js';
import { zoneById } from '../client/js/v1-corners.js';
import { Dials } from '../client/js/systems/dials.js';
import { createGovernor } from '../client/js/systems/governor.js';
import { Factions } from '../client/js/systems/factions.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

Dials.reset();
const types = (list) => list.map((n) => n.type);
const count = (list, t) => list.filter((n) => n.type === t).length;

// ---------- the package's casts, zone by zone ----------
console.log('U-028 zone spawning: the right types in the right zones');
{
  const spawner = createZoneSpawner({ governor: createGovernor() });

  const merch = spawner.sync({ zone: zoneById('merch_block_south'), hour: 14 });
  ok(count(merch.active, 'vendor') === 3, 'merch blanket at 14:00 → 3 vendors stand');
  ok(count(merch.active, 'regular') === 3, 'merch blanket at 14:00 → the hangout crowd stands (3 regulars)');
  ok(merch.active.every((n) => n.zoneId === 'merch_block_south'), 'every merch spawn stands in the merch zone');

  const native = spawner.sync({ zone: zoneById('native_block'), hour: 14 });
  ok(count(native.active, 'outreach') === 2, 'Native Block at 14:00 → 2 outreach workers stand');
  ok(count(native.active, 'vendor') === 2, 'Native Block at 14:00 → 2 smoke vendors stand');
  ok(count(native.active, 'regular') === 0, 'Native Block → NO generic hangout crowd (compiled rule)');
  const ana = native.active.find((n) => n.type === 'outreach');
  ok(ana.named && ana.name === 'Ana' && ana.npcId === 'ana',
    'the first outreach body is Ana, from the npc-exchange roster');

  const benches = spawner.sync({ zone: zoneById('benches_south'), hour: 14 });
  ok(count(benches.active, 'dealer') === 3, 'the benches at 14:00 → 3 dealers stand (dealer concentration)');
  const vic = benches.active.find((n) => n.type === 'dealer');
  ok(vic.named && vic.name === 'Vic' && vic.npcId === 'vic', 'the first bench dealer is Vic, from the roster');
  ok(benches.active.every((n) => n.because.length > 0), 'every spawn carries its because — the inputs that dealt it');

  const nw = spawner.sync({ zone: zoneById('nw_corner'), hour: 14 });
  ok(count(nw.active, 'regular') === 0 && count(nw.active, 'vendor') === 2,
    'NW corner → smoke vendors, no hanging-out crowd (compiled rule)');
  const doyle = nw.active.find((n) => n.type === 'security');
  ok(doyle && doyle.name === 'Doyle' && doyle.npcId === 'doyle', 'the pharmacy security body is Doyle, from the roster');
}

// ---------- wrong-zone types never appear: the full sweep ----------
console.log('wrong-zone sweep: zones × hours × states');
{
  const governors = [createGovernor(), createGovernor(), createGovernor()];
  for (let i = 0; i < 5; i += 1) Factions.perform(governors[1], 'dealing'); // hot: LAW −50
  for (let i = 0; i < 3; i += 1) Factions.perform(governors[2], 'outreach-work'); // OUTREACH +30
  const allowed = NPC_SPAWN_DIALS.cast;
  let swept = 0;
  for (const governor of governors) {
    for (const zoneId of Object.keys({
      merch_block_south: 1, merch_block_main_east: 1, native_block: 1,
      benches_south: 1, carnegie_sw: 1, nw_corner: 1,
    })) {
      const zone = zoneById(zoneId);
      for (const hour of [0, 3, 7, 10, 14, 18, 21, 23]) {
        const cast = dealCast(zone, hour, governor);
        swept += 1;
        const tableTypes = new Set((allowed[zone.kind] || []).map((r) => r.type));
        for (const spec of cast) {
          if (spec.type === 'law') continue; // the state row: heat puts the law anywhere, and says so
          ok(tableTypes.has(spec.type), `${zone.id} @${hour}:00 — ${spec.type} is in the ${zone.kind} table`);
        }
        if (zone.kind === 'native-block' || zone.kind === 'nw-corner') {
          ok(count(cast, 'regular') === 0, `${zone.id} @${hour}:00 — no hangout crowd, ever`);
        }
        if (zone.kind === 'native-block') {
          ok(count(cast, 'dealer') === 0, `${zone.id} @${hour}:00 — no dealers on the Native Block`);
        }
      }
    }
  }
  console.log(`  … swept ${swept} dealt casts`);
}

// ---------- zone and hour changes despawn and re-deal ----------
console.log('despawn on zone / hour change');
{
  const spawner = createZoneSpawner({ governor: createGovernor() });
  const day = spawner.sync({ zone: zoneById('native_block'), hour: 14 });
  ok(day.spawned.length === day.active.length && day.despawned.length === 0, 'first sync spawns the cast');
  const again = spawner.sync({ zone: zoneById('native_block'), hour: 14 });
  ok(again.spawned.length === 0 && again.despawned.length === 0, 'an unchanged deal is a no-op (loop-safe)');
  const night = spawner.sync({ zone: zoneById('native_block'), hour: 3 });
  ok(night.despawned.length === day.active.length, 'hour change despawns the day cast');
  ok(night.active.length === 0, 'Native Block at 03:00 → windows closed, nobody stands');
  const moved = spawner.sync({ zone: zoneById('benches_south'), hour: 3 });
  ok(moved.active.length > 0 && moved.active.every((n) => n.zoneId === 'benches_south'),
    'zone change re-deals on the benches — dealers work all hours there');
  const street = spawner.sync({ zone: null, hour: 3 });
  ok(street.active.length === 0 && street.despawned.length === moved.active.length,
    'open street despawns everyone');
}

// ---------- faction state moves the counts ----------
console.log('faction state is a dealt input');
{
  const governor = createGovernor();
  const spawner = createZoneSpawner({ governor });
  const calm = spawner.sync({ zone: zoneById('benches_south'), hour: 14 });
  for (let i = 0; i < 3; i += 1) Factions.perform(governor, 'dealing'); // DEALERS 30, LAW −30 → pressure 2
  const standing = spawner.sync({ zone: zoneById('benches_south'), hour: 14 });
  // The inputs compose: meter +1 and heat −1 land together.
  ok(count(standing.active, 'dealer') === count(calm.active, 'dealer'),
    'DEALERS 30 with patrol pressure 2 → meter +1 and heat −1 compose to the base count');
  const dealerBecause = standing.active.find((n) => n.type === 'dealer').because.join(' ');
  ok(dealerBecause.includes('DEALERS meter 30') && dealerBecause.includes('patrol pressure level 2'),
    'the composed count names both inputs in its because');
  for (let i = 0; i < 2; i += 1) Factions.perform(governor, 'dealing'); // LAW −50 → pressure 3
  const hot = spawner.sync({ zone: zoneById('benches_south'), hour: 14 });
  ok(count(hot.active, 'dealer') === 2,
    'patrol pressure 3 → heat cuts the benches to 2 dealers (base 3, meter +1, heat −2)');
  ok(count(hot.active, 'law') === 2, 'patrol pressure 3 → the law stands 2 strong');
  const park = hot.active.find((n) => n.type === 'law');
  ok(park && park.name === 'Sergeant Park' && park.npcId === 'park',
    'patrol pressure 3 → Sergeant Park stands on the benches, from the roster');
  ok(park.because.some((b) => b.includes('patrol pressure level 3')), 'Park\'s because names the heat that dealt him');
}

// ---------- counts follow the dials; the deal is deterministic ----------
console.log('dials + determinism');
{
  const zone = zoneById('merch_block_south');
  const base = dealCast(zone, 14, createGovernor());
  const tuned = dealCast(zone, 14, createGovernor(), {
    cast: { 'merch-blanket': [{ type: 'vendor', faction: 'DEALERS', base: 1, hours: [0, 24] }] },
  });
  ok(count(tuned, 'vendor') === 1 && tuned.length === 1, 'a dial override of the cast table re-deals the zone');
  const capped = dealCast(zoneById('benches_south'), 14, createGovernor(), { maxPerZone: 2 });
  ok(capped.length === 2, 'maxPerZone dial caps the cast');
  const a = dealCast(zone, 21, createGovernor());
  const b = dealCast(zone, 21, createGovernor());
  ok(JSON.stringify(a) === JSON.stringify(b), 'same zone + hour + state → identical cast (no dice)');
  const s1 = createZoneSpawner({ governor: createGovernor() });
  const s2 = createZoneSpawner({ governor: createGovernor() });
  s1.sync({ zone, hour: 21 }); s2.sync({ zone, hour: 21 });
  ok(JSON.stringify(s1.active()) === JSON.stringify(s2.active()),
    'two spawners over the same inputs stand the same bodies at the same spots');
}

console.log(`NPC SPAWN TEST DONE: ${checks} checks`);
if (process.exitCode) console.error('NPC SPAWN TEST: FAILURES PRESENT');
else console.log('ALL PASS');
