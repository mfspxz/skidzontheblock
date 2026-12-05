// Headless acceptance test — U-031 NPC IDENTITIES + CORE
// ROUTINES (Lane C, Wave 9). The production package's test:
// spawn a dealer NPC at 12:00 AM on Hastings Main and verify
// they rotate between "selling" (merch-block.json) and
// "loitering" (native-block.json) every 30 minutes, with
// unique dialogue tags tied to their id and role
// (id "dusty_2023", role "dealer", dialogue
// "native-block.json#dusty"). Here: identities are people —
// a stable id and role in client/data/npc-routines.json —
// whose circuit stop is dealt from the minute of the day
// (schedule + state, no rolls; chance doctrine). The same
// minute puts the same person on the same stop across
// re-deals, governor swings, and fresh spawners.
// Run: node tools/npc_routines_test.mjs
import fs from 'node:fs';
import {
  createZoneSpawner, dealCast, routineStateAt, dealIdentities,
  identitiesInZone, NPC_IDENTITIES, NPC_ROUTINE_DIALS,
} from '../client/js/npc.js';
import { zoneById, pointInPolygon } from '../client/js/v1-corners.js';
import { createGovernor } from '../client/js/systems/governor.js';
import { Factions } from '../client/js/systems/factions.js';

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.log('FAIL', label); }
}
function eq(a, b, label) {
  ok(a === b, `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
}

const dusty = NPC_IDENTITIES.find((i) => i.id === 'dusty_2023');
const june = NPC_IDENTITIES.find((i) => i.id === 'june_2019');

// ---------- the shipped table is the package's example ----------
console.log('identity table: the package example, verbatim shape');
{
  const raw = JSON.parse(fs.readFileSync(new URL('../client/data/npc-routines.json', import.meta.url), 'utf8'));
  eq(raw.schemaVersion, 1, 'routines data schemaVersion 1');
  ok(Array.isArray(raw.identities) && raw.identities.length >= 2, 'table holds more than the one example (data-driven, not a special case)');
  ok(dusty, 'dusty_2023 is in the shipped table');
  eq(dusty.role, 'dealer', 'dusty role is dealer (package example)');
  eq(dusty.slug, 'dusty', 'dusty slug');
  eq(dusty.circuit.length, 2, 'dusty circuit has two stops');
  eq(dusty.circuit[0].activity, 'selling', 'stop 1 is selling');
  eq(dusty.circuit[0].zone, 'merch_block_south', 'selling on the merch block (Hastings Main)');
  eq(dusty.circuit[0].anchor, 'merch-block.json', 'selling anchors in merch-block.json');
  eq(dusty.circuit[1].activity, 'loitering', 'stop 2 is loitering');
  eq(dusty.circuit[1].zone, 'native_block', 'loitering on the Native Block');
  eq(dusty.circuit[1].anchor, 'native-block.json', 'loitering anchors in native-block.json');
  const ids = new Set(NPC_IDENTITIES.map((i) => i.id));
  eq(ids.size, NPC_IDENTITIES.length, 'identity ids are unique');
  eq(NPC_ROUTINE_DIALS.cycleMinutes, 30, 'routine cycle is the package’s 30 minutes (dial)');
}

// ---------- the rotation: every 30 minutes, tags tied to id + role ----------
console.log('rotation: selling ↔ loitering on the 30-minute cycle');
{
  const at0 = routineStateAt(dusty, 0);
  eq(at0.activity, 'selling', '12:00 AM: dusty is selling');
  eq(at0.zoneId, 'merch_block_south', '12:00 AM: on the merch block');
  eq(at0.dialogueTag, 'merch-block.json#dusty', 'selling tag is merch-block.json#dusty');
  eq(at0.identityId, 'dusty_2023', 'state carries the stable id');
  eq(at0.role, 'dealer', 'state carries the role');
  eq(routineStateAt(dusty, 29).activity, 'selling', 'minute 29: still selling (stop lasts the full cycle)');
  const at30 = routineStateAt(dusty, 30);
  eq(at30.activity, 'loitering', 'minute 30: rotated to loitering');
  eq(at30.zoneId, 'native_block', 'minute 30: on the Native Block');
  eq(at30.dialogueTag, 'native-block.json#dusty', 'loitering tag is native-block.json#dusty (the package’s exact tag)');
  eq(routineStateAt(dusty, 59).activity, 'loitering', 'minute 59: still loitering');
  eq(routineStateAt(dusty, 60).activity, 'selling', 'minute 60: back to selling');
  eq(routineStateAt(dusty, 1440 + 30).dialogueTag, 'native-block.json#dusty', 'the day wraps: minute 1470 reads as 00:30');
  ok(at0.because.some((b) => b.includes('not a roll')), 'the because names the deal, not a roll');
  // tags are unique per identity + anchor across the table
  // and day: a tag names where a person's lines live. Dusty's
  // two stops anchor in two files → two tags; June's two
  // stops both anchor in native-block.json (her lines live
  // there, whichever stop she's on) → one tag, by design.
  const tags = new Set();
  for (const identity of NPC_IDENTITIES) {
    for (let m = 0; m < 1440; m += NPC_ROUTINE_DIALS.cycleMinutes) {
      const s = routineStateAt(identity, m, {}, NPC_IDENTITIES.indexOf(identity));
      tags.add(`${s.identityId}|${s.dialogueTag}`);
      ok(s.dialogueTag === `${s.anchor}#${s.slug}`, `tag format anchor#slug for ${s.identityId} at ${m}`);
    }
  }
  const anchorPairs = new Set(NPC_IDENTITIES.flatMap((i) => i.circuit.map((s) => `${i.id}|${s.anchor}`)));
  eq(tags.size, anchorPairs.size, 'every identity+anchor pair has a unique tag');
  // Per-identity tag counts (U-034: the table grew a third
  // identity; the invariant is per person, not a table total).
  const tagsOf = (id) => [...tags].filter((t) => t.startsWith(`${id}|`)).length;
  eq(tagsOf('dusty_2023'), 2, 'dusty carries two tags (two anchor files)');
  eq(tagsOf('june_2019'), 1, 'june carries one tag (one anchor file)');
  eq(tagsOf('tina_2010'), 1, 'tina carries one tag (all her stops anchor in merch-block.json)');
}

// ---------- the spawner: the same person, standing in the zone ----------
console.log('spawner: identity bodies stand alongside the cast');
{
  const spawner = createZoneSpawner({ routines: true });
  const merch = zoneById('merch_block_south');
  const r0 = spawner.sync({ zone: merch, hour: 0, minuteOfDay: 0 });
  const body0 = r0.active.find((n) => n.identityId === 'dusty_2023');
  ok(body0, 'midnight on the merch block: dusty stands there');
  eq(body0?.activity, 'selling', 'dusty is selling');
  eq(body0?.dialogueTag, 'merch-block.json#dusty', 'body carries the selling tag');
  eq(body0?.name, 'Dusty', 'body carries the person’s name');
  eq(body0?.type, 'dealer', 'body type is the role (cast-shape compatible)');
  ok(body0 && pointInPolygon(body0.x, body0.y, merch.poly), 'dusty stands inside the merch block polygon');

  const r30merch = spawner.sync({ zone: merch, hour: 0, minuteOfDay: 30 });
  ok(!r30merch.active.some((n) => n.identityId === 'dusty_2023'), 'minute 30: dusty has left the merch block');
  ok(r30merch.despawned.some((n) => n.identityId === 'dusty_2023'), 'the despawn names the same person leaving');

  const native = zoneById('native_block');
  const r30native = spawner.sync({ zone: native, hour: 0, minuteOfDay: 30 });
  const body30 = r30native.active.find((n) => n.identityId === 'dusty_2023');
  ok(body30, 'minute 30 on the Native Block: dusty stands there');
  eq(body30?.identityId, body0?.identityId, 'the same id — the same person, not a re-roll');
  eq(body30?.name, body0?.name, 'the same name across the rotation');
  eq(body30?.activity, 'loitering', 'loitering now');
  eq(body30?.dialogueTag, 'native-block.json#dusty', 'tag followed the person to the Native Block anchor');
  ok(body30 && pointInPolygon(body30.x, body30.y, native.poly), 'dusty stands inside the Native Block polygon');

  // re-sync with identical inputs is a no-op
  const again = spawner.sync({ zone: native, hour: 0, minuteOfDay: 30 });
  eq(again.spawned.length, 0, 'identical re-sync spawns nothing');
  eq(again.despawned.length, 0, 'identical re-sync despawns nothing');
}

// ---------- stability: re-deals and governor swings never move a person ----------
console.log('stability: identities are schedule, not cast');
{
  const calm = createGovernor();
  const hot = createGovernor();
  for (let i = 0; i < 5; i += 1) Factions.perform(hot, 'dealing');
  const a = createZoneSpawner({ routines: true, governor: calm });
  const b = createZoneSpawner({ routines: true, governor: hot });
  const zone = zoneById('merch_block_south');
  const pa = a.sync({ zone, hour: 0, minuteOfDay: 0 }).active.find((n) => n.identityId === 'dusty_2023');
  const pb = b.sync({ zone, hour: 0, minuteOfDay: 0 }).active.find((n) => n.identityId === 'dusty_2023');
  ok(pa && pb, 'dusty stands under both governor states');
  eq(pa?.activity, pb?.activity, 'governor swing does not change the routine stop');
  eq(pa?.dialogueTag, pb?.dialogueTag, 'governor swing does not change the tag');
  // the cast itself is untouched by the identity layer's existence
  const castOnly = dealCast(zone, 0, calm);
  const plain = createZoneSpawner();
  const plainActive = plain.sync({ zone, hour: 0 }).active;
  eq(plainActive.length, castOnly.length, 'default spawner (routines off) deals exactly the U-028 cast');
  ok(plainActive.every((n) => !n.identity), 'default spawner carries no identity bodies (U-028 behaviour)');
  // two fresh spawners, same inputs → identical worlds
  const c = createZoneSpawner({ routines: true });
  const d = createZoneSpawner({ routines: true });
  const ja = JSON.stringify(c.sync({ zone, hour: 0, minuteOfDay: 30 }).active);
  const jb = JSON.stringify(d.sync({ zone, hour: 0, minuteOfDay: 30 }).active);
  eq(ja, jb, 'two fresh spawners deal identical bodies (deterministic)');
}

// ---------- the second identity: her own circuit, her own tags ----------
console.log('generality: june rotates on her own circuit');
{
  ok(june, 'june_2019 is in the shipped table');
  // June is second in the table, so her phase is offset by
  // one stop: at minute 0 she is on her SECOND stop
  // (carnegie_sw, checking-in), and she rotates to the
  // Native Block at minute 30 — the block's people are not
  // synchronized. (Asserted as composed; the offset is the
  // design, stated in npc.js.)
  const juneAt0 = dealIdentities(0).find((s) => s.identityId === 'june_2019');
  eq(juneAt0?.zoneId, 'carnegie_sw', 'minute 0: june is at carnegie (table offset puts her on stop 2)');
  eq(juneAt0?.activity, 'checking-in', 'minute 0: june is checking in');
  ok(identitiesInZone('carnegie_sw', 0).some((s) => s.identityId === 'june_2019'), 'carnegie holds june at minute 0');
  ok(!identitiesInZone('native_block', 0).some((s) => s.identityId === 'june_2019'), 'native block does not hold june at minute 0');
  ok(!identitiesInZone('native_block', 0).some((s) => s.identityId === 'dusty_2023'), 'minute 0: dusty is NOT on the Native Block either (he is selling)');
  eq(juneAt0?.role, 'outreach', 'june’s role is outreach');
  ok(juneAt0 && juneAt0.dialogueTag.endsWith('#june'), 'june’s tag is tied to her slug');
  const juneAt30 = dealIdentities(30).find((s) => s.identityId === 'june_2019');
  eq(juneAt30?.zoneId, 'native_block', 'minute 30: june has rotated to the Native Block');
  eq(juneAt30?.activity, 'outreach', 'minute 30: june is outreaching');
  ok(juneAt30 && juneAt30.zoneId !== juneAt0.zoneId, 'june rotates on her own offset, out of sync with dusty');
  eq(identitiesInZone(null, 0).length, 0, 'open street holds no identities');
  eq(identitiesInZone('benches_south', 0).map((s) => s.identityId).join(','), 'eli_2018', 'at minute 0 the benches hold exactly the bench vendor (U-037) — his circuit is the benches');
}

// ---------- doctrine guard: no dice in the module ----------
{
  const src = fs.readFileSync(new URL('../client/js/npc.js', import.meta.url), 'utf8');
  ok(!src.includes('Math.random'), 'npc.js contains no Math.random (chance doctrine)');
  ok(!/Math\.random/.test(fs.readFileSync(new URL('../client/data/npc-routines.json', import.meta.url), 'utf8')), 'routines data carries no randomness either (it is data)');
}

console.log(`\nNPC ROUTINES ${failures === 0 ? 'OK' : 'FAIL'}: ${checks} checks, ${failures} failures`);
process.exit(failures === 0 ? 0 : 1);
