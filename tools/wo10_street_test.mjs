// wo10_street_test.mjs — WO-10 PROOF: THE STREET, ALIVE.
//
// Density, the real corners, the service doors, the
// alleys, ambient life, and the Ken Sim conga line —
// proven at the dealt layers and in one simulated idle
// watch at Main & Hastings:
//
//   A — CORNERS: the named presences stand at the named
//       corners (smokes at Pigeon Park NW + Carrall north,
//       hustles on Hastings-north-east / Main-north /
//       Gore-north). Under RFC-004's governing addendum
//       ("portray the block specifically") the people are
//       NAMED and VARIED — communities, languages, voices
//       as Zack directed — and identity is proven to drive
//       NO mechanic (people-stripped data deals identically).
//   B — SERVICES: VANDU stands in Map.places beside
//       InSite and the OPS (real coordinates, Hastings
//       north sidewalk); the doors deal their people.
//   C — DENSITY: the census around Main & Hastings at a
//       busy hour is a crowd, not a sprinkle — zone casts
//       (multi-zone, raised density bands) + corners +
//       doors together.
//   D — ALLEYS: NAMED_ALLEYS carries Piss Alley on the
//       merch lane and Ashtrey Alley on the Cambie–Abbott
//       lane; the ground art is Zack's official textures
//       (client/assets/parks/official/), and map.js builds
//       no competing procedural alley art.
//   E — THE IDLE WATCH: 10 sim-minutes at Main & Hastings
//       (1-second steps over a dealt busy window found by
//       reading the same schedule the engine runs): the
//       log shows ≥1 OD (a body DOWN, GTA 2 flat), ≥1
//       fight, ≥1 arrest, a conga line on the street, and
//       NEVER an empty street (census within 2000px of the
//       crossing ≥ the floor at every step).
//   F — WITNESS CONSUMPTION: the watch's ambient acts,
//       fed to the real witness system against the dealt
//       census (the main.js hook's exact shape), produce
//       records with reactions — the street is seen.
//
// Run: node tools/wo10_street_test.mjs

const {
  dealStreetCorners, dealServiceDoors, dealCongaLines, congaCountFor,
  STREET_LIFE_DIALS, NPC_SPAWN_DIALS,
} = await import('../client/js/npc.js');
const { streetLifeAt, dealtSlot, STREETLIFE_ANCHORS } = await import('../client/js/systems/streetlife.js');
const { createWitnessSystem } = await import('../client/js/systems/witness.js');
const { createGovernor } = await import('../client/js/systems/governor.js');
const { Map } = await import('../client/js/map.js');
const { ALL_ZONES, zoneById } = await import('../client/js/v1-corners.js');
const { createZoneSpawner } = await import('../client/js/npc.js');

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  if (cond) console.log(`  ok ${total} — ${name}`);
  else { failures += 1; console.log(`  FAIL ${total} — ${name}${detail ? ` (${detail})` : ''}`); }
}

// (v13 integration: every probe below was restated on the
// life-size frame — same real corners, same real tolerances
// in metres, at 32 px/m. The crossing is the corners
// compiler's exact anchor.)
const CROSSING = { x: 162586, y: 137111 }; // Main & Hastings centrelines
const near = (b, p, r) => Math.hypot(b.x - p.x, b.y - p.y) <= r;

// ---------- A: the real corners ----------
console.log('A — the real corners, dealt by place and role');
{
  const at14 = dealStreetCorners({ minuteOfDay: 14 * 60 });
  const smokes = at14.filter((b) => b.role === 'smokes-seller');
  check('smokes sellers stand at 14:00', smokes.length >= 3, `${smokes.length}`);
  const pigeon = smokes.filter((b) => b.crowdId === 'smokes-pigeon-nw');
  check('Pigeon Park NW corner has its sellers', pigeon.length === 2
    && pigeon.every((b) => near(b, { x: 153142, y: 137400 }, 520)), JSON.stringify(pigeon.map((b) => [b.x, b.y])));
  check('smokes carry the corner price + goods', pigeon.every((b) => b.goods === 'cigarettes' && b.smokesPrice === STREET_LIFE_DIALS.smokesPrice && b.smokesPrice < 7),
    `price ${pigeon[0]?.smokesPrice} vs catalog 7`);
  const carrall = at14.filter((b) => b.crowdId === 'smokes-carrall-north');
  check('Carrall north (the street going north) sells too', carrall.length >= 1
    && carrall.every((b) => Math.abs(b.x - 152662) <= 240 && b.y < CROSSING.y), `${carrall.length}`);
  const hustles = (min) => dealStreetCorners({ minuteOfDay: min }).filter((b) => b.role === 'hustler');
  const h21 = hustles(21 * 60);
  const strip = (id, pred) => h21.filter((b) => b.crowdId === id && pred(b));
  check('Hastings north side going east: hustlers on the north sidewalk, Main→Gore',
    strip('hustle-hastings-north-east', (b) => b.y < CROSSING.y && b.x > CROSSING.x && b.x < 168343).length >= 4);
  check('Main north of Hastings: hustlers on Main\'s west sidewalk, Hastings→Cordova',
    strip('hustle-main-north', (b) => Math.abs(b.x - 162335) <= 240 && b.y < CROSSING.y && b.y > 134652).length >= 3);
  check('Gore north of Hastings: hustlers on Gore\'s west sidewalk',
    strip('hustle-gore-north', (b) => Math.abs(b.x - 168111) <= 240 && b.y < CROSSING.y && b.y > 134652).length >= 3);
  check('hustles thin honestly at 05:00 (dealt windows, not a roll)',
    hustles(5 * 60).length < h21.length, `${hustles(5 * 60).length} vs ${h21.length}`);
  // RFC-004 ADDENDUM ("portray the block specifically"):
  // the people are named, varied, specific — and identity
  // never drives a mechanic.
  const all = [...at14, ...dealServiceDoors({ minuteOfDay: 14 * 60 }), ...dealCongaLines({ day: 3, minuteFloat: 14 * 60 })];
  const cornered = [...at14, ...dealServiceDoors({ minuteOfDay: 14 * 60 })];
  check('every corner/door body is a NAMED person, not a role-id',
    cornered.every((b) => b.named === true && !/-\d+$/.test(b.name) && b.name.length > 1),
    JSON.stringify(cornered.filter((b) => !b.named).map((b) => b.name)));
  check('every named person carries community, languages, look, voice, goal',
    cornered.every((b) => b.community && Array.isArray(b.languages) && b.languages.length >= 1 && b.look && b.voice && b.goal));
  const communities = new Set(cornered.map((b) => b.community));
  const languages = new Set(cornered.flatMap((b) => b.languages));
  check('the block is internally varied: ≥8 communities, ≥6 languages across the dealt people',
    communities.size >= 8 && languages.size >= 6, `${communities.size} communities, ${languages.size} languages`);
  check('Zack\'s directed specificity stands: Indigenous people work the north-side hustle faces',
    h21.some((b) => /Anishinaabe|Cree|Dakota|Haida|Squamish|Musqueam|Métis/i.test(b.community || '')),
    JSON.stringify(h21.map((b) => b.community)));
  // Mechanics independence, proven behaviourally: deal
  // the same minutes against people-stripped data — the
  // mechanical projection must be IDENTICAL.
  const { default: STREET_DATA } = await import('../client/data/street-life.json', { with: { type: 'json' } });
  const stripped = structuredClone(STREET_DATA);
  for (const rec of [...stripped.streetCorners, ...stripped.streetCrews]) { delete rec.people; delete rec.peopleNote; }
  for (const rec of stripped.serviceDoors) { delete rec.people; delete rec.peopleNote; }
  for (const rec of stripped.congaLines) { delete rec.names; delete rec.look; delete rec.peopleNote; }
  const mech = (bs) => bs.map((b) => [b.id, b.x, b.y, b.role, b.type, b.faction, b.goods || null, b.smokesPrice || null, b.signBack || null]);
  let identical = true;
  for (const minute of [0, 300, 720, 840, 1260, 1380]) {
    const a = mech(dealStreetCorners({ minuteOfDay: minute }));
    const b = mech(dealStreetCorners({ minuteOfDay: minute }, stripped));
    const c = mech(dealServiceDoors({ minuteOfDay: minute }));
    const e = mech(dealServiceDoors({ minuteOfDay: minute }, stripped));
    if (JSON.stringify(a) !== JSON.stringify(b) || JSON.stringify(c) !== JSON.stringify(e)) identical = false;
  }
  check('MECHANICS NEVER READ IDENTITY: people-stripped data deals the identical street', identical);
  check('every corner body carries its because', all.every((b) => Array.isArray(b.because) && b.because.length >= 2));
  // Crews + mutants.
  const night = dealStreetCorners({ minuteOfDay: 23 * 60 });
  check('a crew holds the benches at night', night.filter((b) => b.crowdId === 'crew-benches-night').length === 5);
  check('MRSA mutants stand at Oppenheimer at night', night.filter((b) => b.crowdId === 'mutants-oppenheimer' && b.type === 'mutant').length === 6);
  check('mutants thin at midday (dealt counts)', dealStreetCorners({ minuteOfDay: 12 * 60 })
    .filter((b) => b.crowdId === 'mutants-oppenheimer').length === 3);
}

// ---------- B: services, placed + signed + staffed ----------
console.log('B — VANDU, OPS, InSite: placed, signed, functioning as themselves');
{
  const byName = (n) => Map.places.find((p) => p.name === n);
  const vandu = byName('VANDU');
  const insite = byName('Insite');
  const ops = byName('Overdose Prevention Society');
  check('VANDU stands in Map.places (380 E Hastings, Jackson–Heatley)', Boolean(vandu)
    && vandu.x > 172872 && vandu.x < 178328 && Math.abs(vandu.y - 136888) <= 160, vandu && `${vandu.x},${vandu.y}`);
  check('InSite stands on the Hastings north sidewalk', Boolean(insite) && Math.abs(insite.y - 136888) <= 160 && insite.x > 156851 && insite.x < 162586,
    insite && `${insite.x},${insite.y}`);
  check('the OPS stands a block west of Main, same face', Boolean(ops) && Math.abs(ops.y - 136888) <= 160 && ops.x > insite.x, ops && `${ops.x},${ops.y}`);
  check('getPlaceAt finds VANDU at its door', Map.getPlaceAt(vandu.x, vandu.y, 160)?.name === 'VANDU');
  const doors14 = dealServiceDoors({ minuteOfDay: 14 * 60 });
  for (const svc of ['insite', 'ops', 'vandu']) {
    check(`${svc} door deals staff at 14:00`, doors14.some((b) => b.service === svc && (b.role === 'staff' || b.role === 'vandu-member')));
  }
  check('InSite door deals its queue', doors14.filter((b) => b.service === 'insite' && b.role === 'client').length === 2);
  check('doors empty at 05:00 (InSite/OPS/VANDU windows closed)', dealServiceDoors({ minuteOfDay: 5 * 60 })
    .filter((b) => b.service !== 'insite').length === 0);
}

// ---------- C: density at the crossing ----------
console.log('C — density: the crossing is a crowd');
{
  check('density dials are up (bands + cap)', NPC_SPAWN_DIALS.densityBands[3].mult >= 4 && NPC_SPAWN_DIALS.maxPerZone >= 30,
    `band ${NPC_SPAWN_DIALS.densityBands[3].mult}, cap ${NPC_SPAWN_DIALS.maxPerZone}`);
  // The multi-zone census, replicated at the deal layer:
  // every zone within the loop's census radius, synced.
  const censusAt = (minute) => {
    const bodies = [];
    for (const z of ALL_ZONES) {
      if (Math.hypot(z.centroid.x - CROSSING.x, z.centroid.y - CROSSING.y) > 6000) continue;
      const spawner = createZoneSpawner({ routines: true });
      bodies.push(...spawner.sync({ zone: z, hour: Math.floor(minute / 60), minuteOfDay: minute }).active);
    }
    bodies.push(...dealStreetCorners({ minuteOfDay: minute }));
    bodies.push(...dealServiceDoors({ minuteOfDay: minute }));
    return bodies;
  };
  const crowd = censusAt(14 * 60).filter((b) => near(b, CROSSING, 2000));
  check('≥ 20 bodies within 2000px (62.5 m) of Main & Hastings at 14:00', crowd.length >= 20, `${crowd.length}`);
  const crowdNight = censusAt(23 * 60).filter((b) => near(b, CROSSING, 2000));
  check('≥ 12 bodies within 2000px at 23:00 (the night is not empty either)', crowdNight.length >= 12, `${crowdNight.length}`);
}

// ---------- D: the alleys ----------
console.log('D — Piss Alley has piss; Ashtrey Alley has the art');
{
  const alleys = Map.namedAlleys || [];
  const piss = alleys.find((a) => a.id === 'piss-alley');
  const ashtrey = alleys.find((a) => a.id === 'ashtrey-alley');
  check('Piss Alley is named, on the merch-block lane south of Hastings', Boolean(piss)
    && piss.y > CROSSING.y && piss.y < 137860 && piss.x1 > 156851 && piss.x2 < 172872, piss && `${piss.x1}..${piss.x2},${piss.y}`);
  check('Ashtrey Alley is named, on the Cambie–Abbott lane between Hastings and Pender', Boolean(ashtrey)
    && ashtrey.x1 >= 139692 && ashtrey.x2 <= 144428 && ashtrey.y > CROSSING.y && ashtrey.y < 139640,
    ashtrey && `${ashtrey.x1}..${ashtrey.x2},${ashtrey.y}`);
  // Ground art is Zack's OFFICIAL art (his order,
  // 2026-11-23): the literal textures for both alleys
  // ship in client/assets/parks/official/ and are wired
  // by the parks lane (WO-8) — WO-10 builds no competing
  // ground art, so map.js must carry no procedural alley
  // mural, and the official files must be on disk.
  const { readFile, stat } = await import('node:fs/promises');
  const mapSrc = await readFile(new URL('../client/js/map.js', import.meta.url), 'utf8');
  check('map.js builds no competing alley ground art (official textures rule)',
    !mapSrc.includes('drawNamedAlleys') && !mapSrc.includes('MURAL_PANELS'));
  for (const file of ['piss-alley.png', 'ashtray-alley.png', 'blood-alley.png']) {
    const st = await stat(new URL(`../client/assets/parks/official/${file}`, import.meta.url)).catch(() => null);
    check(`official alley texture on disk: ${file}`, Boolean(st && st.size > 0), st && `${st.size} B`);
  }
  check('map.js documents the real Ashtrey memorial (research provenance kept)',
    mapSrc.includes('Trey') && mapSrc.includes('GROW UP') && mapSrc.includes('REST IN PAINT'));
}

// ---------- E + F: the idle watch + witness consumption ----------
console.log('E — the idle watch: 10 sim-minutes at Main & Hastings');
{
  // Find a dealt busy window: scan the engine's own
  // schedule for a (day, start) whose 10 minutes contain
  // an od, a fight, and an arrest at the watch anchors,
  // with the conga walking (10:00–19:00).
  const watchAnchors = STREETLIFE_ANCHORS.filter((a) => ['main-hastings', 'benches', 'pigeon-park'].includes(a.id));
  let watch = null;
  outer: for (let day = 1; day <= 30 && !watch; day += 1) {
    for (let start = 10 * 60; start <= 18 * 60; start += 3) {
      const kinds = new Set();
      for (let m = start; m < start + 10; m += 1) {
        for (const a of watchAnchors) {
          const s = dealtSlot(day, Math.floor(m / 3), a);
          if (s.kind !== 'none') kinds.add(s.kind);
        }
      }
      if (kinds.has('od') && kinds.has('fight') && kinds.has('arrest')) watch = { day, start };
      if (watch) break outer;
    }
  }
  check('a dealt 10-minute window holds an OD, a fight, and an arrest', Boolean(watch), watch && `day ${watch.day} @ ${watch.start}`);
  const { day, start } = watch;
  const governor = createGovernor();
  const witnesses = createWitnessSystem({ governor });
  const censusAt = (minute) => {
    const bodies = [];
    for (const z of ALL_ZONES) {
      if (Math.hypot(z.centroid.x - CROSSING.x, z.centroid.y - CROSSING.y) > 6000) continue;
      const spawner = createZoneSpawner({ routines: true });
      bodies.push(...spawner.sync({ zone: z, hour: Math.floor(minute / 60), minuteOfDay: Math.floor(minute) }).active);
    }
    bodies.push(...dealStreetCorners({ minuteOfDay: Math.floor(minute) }));
    bodies.push(...dealServiceDoors({ minuteOfDay: Math.floor(minute) }));
    bodies.push(...dealCongaLines({ day, minuteFloat: minute }));
    return bodies;
  };
  const log = { od: 0, fight: 0, arrest: 0, hustle: 0, congaMax: 0, minCensus: Infinity, downSeen: false };
  const seenEvents = new Set();
  let witnessRecords = 0;
  let witnessReactions = new Set();
  for (let s = 0; s < 600; s += 1) {
    const minuteFloat = start + s / 60;
    const census = censusAt(minuteFloat);
    const nearCount = census.filter((b) => near(b, CROSSING, 2000)).length;
    log.minCensus = Math.min(log.minCensus, nearCount);
    const street = streetLifeAt({ day, minuteFloat });
    for (const ev of street.events) {
      const key = `${ev.day}:${ev.slot}:${ev.anchorId}:${ev.kind}`;
      if (!seenEvents.has(key)) { seenEvents.add(key); if (log[ev.kind] !== undefined) log[ev.kind] += 1; }
    }
    if (street.bodies.some((b) => b.state === 'down')) log.downSeen = true;
    log.congaMax = Math.max(log.congaMax, census.filter((b) => b.source === 'conga-line').length);
    // F: the loop's exact witness shape (main.js WO-10 hook).
    for (const act of street.acts) {
      const records = witnesses.observe(
        { id: act.id, kind: act.kind, x: act.x, y: act.y, noise: act.noise, visibility: act.visibility },
        census, { dtS: 1 });
      witnessRecords += records.length;
      for (const r of records) if (r.reaction && r.reaction !== 'ignore') witnessReactions.add(r.reaction);
    }
  }
  console.log(`  watch log: ${JSON.stringify(log)}`);
  check('the watch logs ≥1 OD', log.od >= 1, `${log.od}`);
  check('the watch logs ≥1 fight', log.fight >= 1, `${log.fight}`);
  check('the watch logs ≥1 arrest', log.arrest >= 1, `${log.arrest}`);
  check('an OD body goes DOWN in the watch (GTA 2 fall-down)', log.downSeen);
  check('the conga line walks through the watch (≥13 sign guys at peak)', log.congaMax >= 13, `${log.congaMax}`);
  check('never an empty street: census within 2000px (62.5 m) ≥ 8 at every second', log.minCensus >= 8, `min ${log.minCensus}`);
  check('conga count is dealt in Zack\'s range (13–25)', congaCountFor(day) >= 13 && congaCountFor(day) <= 25, `${congaCountFor(day)}`);
  const aGuy = dealCongaLines({ day, minuteFloat: start + 5 }).find((b) => b.source === 'conga-line');
  check('conga guys carry the sign + the chant', Boolean(aGuy) && aGuy.signBack === 'Ken Sim! Prz herp!' && aGuy.chant === 'bro bro bro bro',
    aGuy && aGuy.signBack);
  check('conga guys are named bros with the dealt look (same satirical latitude, addendum)',
    Boolean(aGuy) && aGuy.named === true && !/-\d+$/.test(aGuy.name) && /backwards ball cap/.test(aGuy.look || ''),
    aGuy && aGuy.name);
  console.log('F — the witness system consumes the street');
  check('ambient acts produced witness records against the census', witnessRecords > 0, `${witnessRecords}`);
  check('witnesses REACTED to the street (watch/confront/report/flee among them)', witnessReactions.size >= 2,
    [...witnessReactions].join(','));
}

console.log(`\nwo10_street_test: ${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
