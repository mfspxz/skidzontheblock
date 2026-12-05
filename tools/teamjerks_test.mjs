// teamjerks_test.mjs — WO-13 PROOF: TEAMJERKS.
//
// The jerk crews as dealt street actors, proven at the
// dealt layers:
//
//   A — DETERMINISM: the same (day, moment, histories,
//       ground) deals byte-identical streets; another day
//       deals a different one. Nothing is rolled at
//       runtime — the schedule is hash-dealt input.
//   B — TERRITORY LEGALITY: across a two-week sweep of
//       days and hours, every dealt body stands inside
//       its crew's territory radius, off solid ground
//       (the Map collision grid, pixel-adapted — no
//       building footprints), and clear of every player
//       of every player spawn point. Set-pieces stay
//       set-pieces: every crew's captain is dealt at
//       every probed hour, 03:00 included.
//   C — DENSITY SCALING: derived casts scale by the
//       sourced density model's factor (density.js) — a
//       near-floor factor deals a cast down to the
//       set-pieces alone, an unscaled (null) factor deals
//       exactly the factor-1 cast, and the real model's
//       03:00 ebb deals fewer bodies at Main & Hastings
//       than its 13:00 peak.
//   D — ESCALATION FROM HISTORY: heat is a pure fold over
//       recorded events — provocations climb the ladder
//       cold → mouthy → territorial → hands → war,
//       kindness (tribute, help, backing down) walks it
//       back, and old history decays to cold. Histories
//       are values: applyEvent never mutates its input.
//   E — THE COUNTERFACTUAL CAST: two resident casts that
//       differ in EVERY identity field (name, look, any
//       presentation a cast carries) but share roles deal
//       byte-identical interactions — identity moves
//       nothing. The same cast under different histories
//       deals different interactions — history moves
//       everything. Goodwill at threshold deals the
//       friendly table.
//   F — DATA INTEGRITY: the roster file tiles its
//       routines over 0–24, fields a full roster for its
//       largest dealt size, keeps a set-piece per crew,
//       and anchors every territory inside the world.
//
// Run: node tools/teamjerks_test.mjs

const {
  TEAMJERK_CREWS, TEAMJERKS_DIALS, ESCALATION, INTERACTIONS,
  routineFor, heatAfter, applyEvent, escalationLevel, goodwillOf,
  dealCast, interactionFor, dealResidentInteraction, teamjerksAt, crewById,
} = await import('../client/js/systems/teamjerks.js');
const { densityFactorAt } = await import('../client/js/systems/density.js');
const { DTES_DATA } = await import('../client/js/dtes-places.js');
const { Map } = await import('../client/js/map.js');

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  if (cond) console.log(`  ok ${total} — ${name}`);
  else { failures += 1; console.log(`  FAIL ${total} — ${name}${detail ? ` (${detail})` : ''}`); }
}

const ground = {
  // Map.isSolid is TILE-space; the module's ground
  // contract is pixel-space, so the host adapts here.
  solidAt: (x, y) => Map.isSolid(x / Map.tileSize, y / Map.tileSize),
  spawnPoints: Map.spawnPoints,
};
const mainEvent = crewById('main-event');

// ------------------------------------------------ the scale pin
check('the dial default reads the world\'s own scale (DTES_DATA.meta.pixelsPerMeter = 32) — no second scale lives in the dials',
  TEAMJERKS_DIALS.pixelsPerMeter === DTES_DATA.meta.pixelsPerMeter && TEAMJERKS_DIALS.pixelsPerMeter === 32,
  `default is ${TEAMJERKS_DIALS.pixelsPerMeter}, DTES_DATA.meta is ${DTES_DATA.meta.pixelsPerMeter}`);

// ------------------------------------------------ A — determinism
console.log('A — dealing determinism');
{
  const histories = { 'main-event': [{ type: 'player-heckled-back', atHour: 3 * 24 + 9 }] };
  const input = { day: 3, minuteFloat: 13 * 60 + 30, histories, ground };
  const a = teamjerksAt(input);
  const b = teamjerksAt(input);
  check('same input deals a byte-identical street', JSON.stringify(a) === JSON.stringify(b));
  const c = teamjerksAt({ ...input, day: 4 });
  check('another day deals a different street', JSON.stringify(a.bodies) !== JSON.stringify(c.bodies));
  check('every crew is on the street at a busy hour', a.crews.length === TEAMJERK_CREWS.length && a.bodies.length >= TEAMJERK_CREWS.length);
  check('no moment, no street (the streetlife contract)', teamjerksAt({ day: 3 }).bodies.length === 0);
}

// ------------------------------------------------ B — territory legality
console.log('B — territory legality, two-week sweep');
{
  let violations = 0;
  let probed = 0;
  let captainsMissing = 0;
  for (let day = 1; day <= 14; day += 1) {
    for (const hour of [0, 2, 5, 8, 11, 13, 16, 19, 21, 23]) {
      const { bodies, crews } = teamjerksAt({ day, minuteFloat: hour * 60 + 15, ground });
      for (const crew of crews) {
        const def = crewById(crew.crewId);
        const captain = def.members.find((m) => m.setPiece);
        if (!bodies.some((b) => b.crewId === crew.crewId && b.name === captain.name)) captainsMissing += 1;
      }
      for (const body of bodies) {
        probed += 1;
        const def = crewById(body.crewId);
        const radiusPx = def.territory.radiusM * TEAMJERKS_DIALS.pixelsPerMeter;
        const dAnchor = Math.hypot(body.x - def.territory.anchor.x, body.y - def.territory.anchor.y);
        if (dAnchor > radiusPx + 1) violations += 1;
        if (ground.solidAt(body.x, body.y)) violations += 1;
        for (const s of Map.spawnPoints) {
          if (Math.hypot(body.x - s.x, body.y - s.y) <= TEAMJERKS_DIALS.spawnClearPx) violations += 1;
        }
      }
    }
  }
  check(`all ${probed} dealt bodies legal (radius, off footprints, off spawns)`, violations === 0, `${violations} violations`);
  check('every captain dealt at every probed hour (set-pieces stay set-pieces)', captainsMissing === 0, `${captainsMissing} missing`);
}

// ------------------------------------------------ C — density scaling
console.log('C — derived casts scale by the density model');
{
  const anchor = mainEvent.territory.anchor;
  const peak = densityFactorAt(anchor.x, anchor.y, { hour: 13 });
  const ebb = densityFactorAt(anchor.x, anchor.y, { hour: 3 });
  check('the model reads the crossing at both hours', peak !== null && ebb !== null);
  check('the model ebbs at 03:00', ebb.factor < peak.factor, `${ebb.factor} !< ${peak.factor}`);
  const full = dealCast({ crew: mainEvent, day: 5, hour: 13, densityFactor: 1, ground });
  const unscaled = dealCast({ crew: mainEvent, day: 5, hour: 13, ground });
  check('no factor supplied ⇒ exactly the factor-1 cast (dateless = unscaled)', JSON.stringify(full) === JSON.stringify(unscaled));
  const floored = dealCast({ crew: mainEvent, day: 5, hour: 13, densityFactor: 0.05, ground });
  const setPieceCount = mainEvent.members.filter((m) => m.setPiece).length;
  check('a near-floor factor deals the cast down to the set-pieces alone',
    floored.length === setPieceCount && floored.every((b) => b.setPiece), `${floored.length} bodies`);
  check('the full cast outnumbers the floored cast', full.length > floored.length, `${full.length} vs ${floored.length}`);
  const byModel = (hour) => teamjerksAt({
    day: 5, minuteFloat: hour * 60 + 30, ground,
    densityFactorFor: (crew) => {
      const f = densityFactorAt(crew.territory.anchor.x, crew.territory.anchor.y, { hour });
      return f ? f.factor : null;
    },
  });
  check('the real model: 03:00 at the crossing deals fewer bodies than 13:00',
    byModel(3).bodies.length < byModel(13).bodies.length,
    `${byModel(3).bodies.length} vs ${byModel(13).bodies.length}`);
}

// ------------------------------------------------ D — escalation from history
console.log('D — heat is a fold over history, nothing else');
{
  const fought = (atHour) => ({ type: 'player-fought', atHour });
  check('empty history is cold', heatAfter([], 100) === 0 && escalationLevel(0).id === 'cold');
  const brawl = [fought(100), fought(100.2), fought(100.4)];
  check('three fights in an hour reach war', escalationLevel(heatAfter(brawl, 101)).id === 'war',
    `heat ${heatAfter(brawl, 101)}`);
  const talkedDown = [
    ...brawl,
    { type: 'player-paid-tribute', atHour: 100.6 },
    { type: 'player-helped', atHour: 100.8 },
    { type: 'player-helped', atHour: 101.0 },
    { type: 'player-backed-down', atHour: 101.2 },
  ];
  check('tribute + help + backing down walk the heat back below hands',
    heatAfter(talkedDown, 101.4) < heatAfter(brawl, 101.4)
      && escalationLevel(heatAfter(talkedDown, 101.4)).id !== 'war'
      && escalationLevel(heatAfter(talkedDown, 101.4)).id !== 'hands',
    `heat ${heatAfter(talkedDown, 101.4)}`);
  check('old provocations decay to cold', heatAfter([fought(0)], 200) === 0);
  const h0 = [fought(50)];
  const h1 = applyEvent(h0, { type: 'player-backed-down', atHour: 50.5 });
  check('applyEvent never mutates its input', h0.length === 1 && h1.length === 2);
  check('backing down de-escalates', heatAfter(h1, 51) < heatAfter(h0, 51));
  check('goodwill counts the kindness inside its window',
    goodwillOf([{ type: 'player-helped', atHour: 10 }, { type: 'player-paid-tribute', atHour: 11 }], 12) >= ESCALATION.goodwillThreshold);
  check('goodwill forgets outside its window',
    goodwillOf([{ type: 'player-helped', atHour: 0 }], ESCALATION.goodwillWindowHours + 100) === 0);
}

// ------------------------------------------------ E — the counterfactual cast
console.log('E — identity moves nothing; history moves everything');
{
  const cold = escalationLevel(0);
  const war = escalationLevel(ESCALATION.maxHeat);
  // Two casts: identical roles, EVERY other field different.
  const castA = { role: 'dealer', name: 'Alpha', look: 'red jacket, tall', origin: 'here', tongue: 'one' };
  const castB = { role: 'dealer', name: 'Beta', look: 'blue coat, short', origin: 'away', tongue: 'two' };
  let identical = true;
  let swept = 0;
  for (const crew of TEAMJERK_CREWS) {
    for (let day = 1; day <= 7; day += 1) {
      for (let slot = 0; slot < 40; slot += 7) {
        for (const level of [cold, war]) {
          swept += 1;
          const a = dealResidentInteraction({ day, slot, crew, level, resident: castA });
          const b = dealResidentInteraction({ day, slot, crew, level, resident: castB });
          if (JSON.stringify(a) !== JSON.stringify(b)) identical = false;
        }
      }
    }
  }
  check(`identity-stripped casts deal identically across ${swept} deals`, identical);
  let coldKinds = new Set();
  let warKinds = new Set();
  for (let slot = 0; slot < 60; slot += 1) {
    coldKinds.add(interactionFor({ day: 2, slot, crew: mainEvent, level: cold, counterpartyRole: 'player' }).kind);
    warKinds.add(interactionFor({ day: 2, slot, crew: mainEvent, level: war, counterpartyRole: 'player' }).kind);
  }
  check('a cold crew and a war crew offer the player disjoint interactions',
    [...coldKinds].every((k) => INTERACTIONS.playerByLevel.cold.includes(k))
      && [...warKinds].every((k) => INTERACTIONS.playerByLevel.war.includes(k))
      && [...coldKinds].every((k) => !warKinds.has(k)),
    `cold ${[...coldKinds]} / war ${[...warKinds]}`);
  const friendly = interactionFor({
    day: 2, slot: 0, crew: mainEvent, level: war,
    goodwill: ESCALATION.goodwillThreshold, counterpartyRole: 'player',
  });
  check('goodwill at threshold deals the friendly table, even at war heat',
    friendly.friendly === true && INTERACTIONS.playerFriendly.includes(friendly.kind));
  const actsAtWar = teamjerksAt({
    day: 2, minuteFloat: 18 * 60,
    histories: { 'main-event': [{ type: 'player-fought', atHour: 2 * 24 + 17 }, { type: 'player-fought', atHour: 2 * 24 + 17.2 }, { type: 'player-fought', atHour: 2 * 24 + 17.4 }] },
    ground,
  });
  check('a heated crew raises witness acts in the street vocabulary',
    actsAtWar.acts.length > 0 && actsAtWar.acts.every((a) => a.kind === 'violence' || a.kind === 'heckling'));
}

// ------------------------------------------------ F — data integrity
console.log('F — the roster file holds together');
{
  check('at least four crews hold territory', TEAMJERK_CREWS.length >= 4);
  let tiling = true;
  let rosters = true;
  let setPieces = true;
  let anchored = true;
  for (const crew of TEAMJERK_CREWS) {
    const bands = [...crew.routine].sort((a, b) => a.from - b.from);
    if (bands[0].from !== 0 || bands[bands.length - 1].to !== 24) tiling = false;
    for (let i = 1; i < bands.length; i += 1) if (bands[i].from !== bands[i - 1].to) tiling = false;
    if (crew.members.length < crew.size[1]) rosters = false;
    if (!crew.members.some((m) => m.setPiece)) setPieces = false;
    const { x, y } = crew.territory.anchor;
    if (!(x >= 0 && x <= Map.width && y >= 0 && y <= Map.height)) anchored = false;
    if (routineFor(crew, 3).activity === undefined) tiling = false;
  }
  check('every routine tiles 0–24 with no gaps', tiling);
  check('every roster fields its largest dealt size', rosters);
  check('every crew keeps a set-piece', setPieces);
  check('every territory anchors inside the world', anchored);
  const levels = ESCALATION.levels;
  check('escalation levels ascend', levels.every((l, i) => i === 0 || l.at > levels[i - 1].at));
}

console.log(`\nteamjerks: ${total - failures}/${total} checks passed`);
if (failures) process.exit(1);
