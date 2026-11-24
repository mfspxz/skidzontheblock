// bathhouse_test.mjs — WO-13b PROOF: the TEAMJERKS bathhouse.
//
//   A — REAL GROUND: the venue anchor unprojects to the
//       real 123 W Pender on the estate grid; the door
//       and every dealt protester stand on legal ground
//       (Map collision grid, pixel-adapted — no solid
//       tile, no water, clear of player spawns).
//   B — THE DOOR, ONE RULE FOR EVERYONE: men in on an
//       ordinary day; women refused with the authored
//       "Boys Only!" from the doorman; on the real
//       all-genders windows (incl. past-midnight wraps)
//       everyone is in and a woman is dealt the odyssey.
//       COUNTERFACTUAL CASTS: characters differing in
//       every field except the chosen presentation deal
//       byte-identical door answers — the rule reads the
//       presentation and the calendar, nothing else.
//   C — HEAL MATH, BOUNDED BY THE VOCABULARY: a visit
//       touches exactly the six survival stats, clamps
//       every one to [0, 100], "max heal" is the
//       vocabulary's own 100, a spec naming a seventh
//       stat is refused whole, inputs never mutate, and
//       crew goodwill at the crew threshold halves the
//       price (teamjerks.js's threshold, consumed).
//   D — THE PICKET: on all-genders windows only, sized
//       4–69 by the day, signs only ever the work order's
//       four, deterministic per day.
//   E — TURF, CONSUMED NOT FORKED: the door read folds
//       the host's crew history through teamjerks.js —
//       kindness cools the price, provocation climbs
//       teamjerks' own ladder and deals its own door
//       interaction kinds.
//   F — THE RUNDOWN + THE STAFF: the odyssey text is
//       second person and deterministic per (day,
//       visitor); the staff are genuine charactergen
//       residents (residentKey round-trip), doorman
//       first among them.
//
// Run: node tools/bathhouse_test.mjs

const {
  BATHHOUSE_DIALS,
  VENUE, DOOR_POLICY, SERVICES, PROTEST, STAFF, STAT_KEYS,
  serviceById, staffByRole, isAllGendersWindow, isOpen, doorFor, serviceFor,
  priceFor, applyVisit, protestSize, dealProtest, odysseyRundown, bathhouseAt,
} = await import('../client/js/systems/bathhouse.js');
const { crewById } = await import('../client/js/systems/teamjerks.js');
const { DTES_DATA } = await import('../client/js/dtes-places.js');
const { generateResident, residentKey } = await import('../client/js/systems/charactergen.js');
const { Map } = await import('../client/js/map.js');

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  if (cond) console.log(`  ok ${total} — ${name}`);
  else { failures += 1; console.log(`  FAIL ${total} — ${name}${detail ? ` (${detail})` : ''}`); }
}

const ground = {
  solidAt: (x, y) => Map.isSolid(x / Map.tileSize, y / Map.tileSize),
  spawnPoints: Map.spawnPoints,
};
// Estate projection (map.js / density.js), inverted.
const PPM = 32, OLAT = 49.320, OLON = -123.170, MPD = 111320;
const LON_SCALE = MPD * Math.cos(OLAT * Math.PI / 180);
const unproject = (x, y) => ({
  lon: OLON + x / (LON_SCALE * PPM),
  lat: OLAT - y / (MPD * PPM),
});

// ------------------------------------------------ the scale pin
check('the dial default reads the world\'s own scale (DTES_DATA.meta.pixelsPerMeter = 32) — no second scale lives in the dials',
  BATHHOUSE_DIALS.pixelsPerMeter === DTES_DATA.meta.pixelsPerMeter && BATHHOUSE_DIALS.pixelsPerMeter === 32,
  `default is ${BATHHOUSE_DIALS.pixelsPerMeter}, DTES_DATA.meta is ${DTES_DATA.meta.pixelsPerMeter}`);

// ------------------------------------------------ A — real ground
console.log('A — placement on real ground');
{
  const { lat, lon } = unproject(VENUE.anchor.x, VENUE.anchor.y);
  check('venue anchor unprojects to Pender St (lat within 0.001 of the avenue spec)',
    Math.abs(lat - 49.28080) < 0.001, `lat ${lat}`);
  check('venue anchor unprojects to the 100-block W (between Cambie and Abbott)',
    lon > -123.10984 && lon < -123.10780, `lon ${lon}`);
  check('door seed stands on legal ground (not solid, spawn-clear)',
    !ground.solidAt(VENUE.doorSeed.x, VENUE.doorSeed.y)
      && Map.spawnPoints.every((s) => Math.hypot(VENUE.doorSeed.x - s.x, VENUE.doorSeed.y - s.y) > 64),
    `door ${VENUE.doorSeed.x},${VENUE.doorSeed.y} solid=${ground.solidAt(VENUE.doorSeed.x, VENUE.doorSeed.y)}`);
  check('the venue is open at every hour (24/7)', [0, 3, 12, 23].every((h) => isOpen(h)));
  const crowd = dealProtest({ day: 5, weekday: 2, hour: 18, ground });
  check('a dealt picket stands on legal ground, every body',
    crowd.length > 0 && crowd.every((b) => !ground.solidAt(b.x, b.y)
      && Map.spawnPoints.every((s) => Math.hypot(b.x - s.x, b.y - s.y) > 64)),
    `crowd ${crowd.length}`);
  check('the picket holds the frontage (within the span, at the door)',
    crowd.every((b) => Math.abs(b.x - VENUE.doorSeed.x) <= VENUE.frontageM * PPM
      && Math.abs(b.y - VENUE.doorSeed.y) <= 200));
}

// ------------------------------------------------ B — the door
console.log('B — the door rule, uniform');
const WED = 3, TUE = 2, SUN = 0, MON = 1;
const asChar = (presentation, extra = {}) => ({ name: 'Knocker', presentation, ...extra });
{
  const man = doorFor({ character: asChar('man'), weekday: WED, hour: 14 });
  check('a man is admitted on an ordinary day, by the door rule',
    man.admitted === true && man.reason === 'door-rule');
  const woman = doorFor({ character: asChar('woman'), weekday: WED, hour: 14 });
  check('a woman is refused on an ordinary day', woman.admitted === false);
  check('the refusal is the authored scene: the doorman pops out — "Boys Only!"',
    woman.refusal && woman.refusal.line === 'Boys Only!'
      && woman.refusal.actorRole === 'doorman' && typeof woman.refusal.actorName === 'string');
  const nb = doorFor({ character: asChar('nonbinary'), weekday: WED, hour: 14 });
  check('the same rule answers a nonbinary knock: refused, same line, same actor',
    nb.admitted === false && nb.refusal.line === woman.refusal.line
      && nb.refusal.actorName === woman.refusal.actorName);
  const unchosen = doorFor({ character: { name: 'Nobody' }, weekday: WED, hour: 14 });
  check('no chosen presentation: the rule cannot admit what it cannot read',
    unchosen.admitted === false && unchosen.reason === 'no-presentation');

  check('Tuesday 17:00 is an all-genders window', isAllGendersWindow(TUE, 17));
  check('Wednesday 03:00 is still the Tuesday window (wrap)', isAllGendersWindow(WED, 3));
  check('Wednesday 09:00 the window has closed', !isAllGendersWindow(WED, 9));
  check('Sunday 13:00 is an all-genders window', isAllGendersWindow(SUN, 13));
  check('Monday 07:00 is still the Sunday window (wrap)', isAllGendersWindow(MON, 7));
  check('Monday 09:00 the window has closed', !isAllGendersWindow(MON, 9));
  check('Thursday noon is no window', !isAllGendersWindow(4, 12));

  const womanOnDay = doorFor({ character: asChar('woman'), weekday: TUE, hour: 18 });
  check('on the all-genders day a woman is admitted, by the day',
    womanOnDay.admitted === true && womanOnDay.reason === 'all-genders-day');
  const svc = serviceFor({ character: asChar('woman'), weekday: TUE, hour: 18 });
  check('and she is dealt the odyssey service', svc.service && svc.service.id === 'odyssey');
  const manSvc = serviceFor({ character: asChar('man'), weekday: TUE, hour: 18 });
  check('a man on the day gets the standard menu', manSvc.service && manSvc.service.id === 'steam-locker');
  const refusedSvc = serviceFor({ character: asChar('woman'), weekday: WED, hour: 14 });
  check('a refused knock is dealt no service', refusedSvc.service === null);

  // The counterfactual casts: everything but the chosen
  // presentation differs — name, look, persona, money,
  // tier, history-shaped fields. The door must not move.
  const castA = {
    name: 'Alpha', presentation: 'woman', cash: 900, tier: 'T4',
    appearance: { head: 'toque_red', top: 'hoodie_rust' }, faction: 'LAW', heat: 99,
  };
  const castB = {
    name: 'Zulu', presentation: { id: 'woman' }, cash: 0, tier: 'T0',
    appearance: { head: 'hair_long', top: 'slicker_yellow' }, faction: 'DEALERS', heat: 0,
  };
  const doorA = doorFor({ character: castA, weekday: WED, hour: 14 });
  const doorB = doorFor({ character: castB, weekday: WED, hour: 14 });
  check('counterfactual casts (woman): byte-identical door answers',
    JSON.stringify(doorA) === JSON.stringify(doorB));
  const manA = doorFor({ character: { ...castA, presentation: 'man' }, weekday: WED, hour: 14 });
  const manB = doorFor({ character: { ...castB, presentation: 'man' }, weekday: WED, hour: 14 });
  check('counterfactual casts (man): byte-identical door answers',
    JSON.stringify(manA) === JSON.stringify(manB) && manA.admitted === true);
  const dayA = doorFor({ character: castA, weekday: TUE, hour: 18 });
  check('the same cast on the day: the calendar moves the door, identity never does',
    dayA.admitted === true && dayA.reason === 'all-genders-day');
}

// ------------------------------------------------ C — heal math
console.log('C — heal math, bounded by the vocabulary');
{
  const wrecked = { health: 12, hunger: 5, exhaustion: 90, wet: 80, cold: 70, sanity: 50 };
  const before = JSON.stringify(wrecked);
  const visit = applyVisit(wrecked, serviceById('steam-locker'));
  check('the standard visit is the full heal: health to the vocabulary max',
    visit.stats.health === 100);
  check('steam dries and warms: wet and cold to 0', visit.stats.wet === 0 && visit.stats.cold === 0);
  check('rest is partial on a locker visit (exhaustion 90 -> 70)', visit.stats.exhaustion === 70);
  check('a locker visit does not feed: hunger untouched', visit.stats.hunger === 5);
  check('the visit record carries exactly the six vocabulary stats',
    JSON.stringify(Object.keys(visit.stats).sort()) === JSON.stringify([...STAT_KEYS].sort()));
  check('applyVisit never mutates its input', JSON.stringify(wrecked) === before);

  const odyssey = applyVisit({ health: 1, hunger: 0, exhaustion: 100, wet: 100, cold: 100, sanity: 0 },
    serviceById('odyssey'));
  check('the odyssey: max heal AND a full belly (WO-13 verbatim)',
    odyssey.stats.health === 100 && odyssey.stats.hunger === 100);
  check('the odyssey carries the acid', odyssey.buff === 'acid');

  let bounded = true;
  for (let i = 0; i < 200; i += 1) {
    const wild = {};
    for (const k of STAT_KEYS) wild[k] = ((i * 37 + k.length * 91) % 400) - 200;
    for (const s of SERVICES) {
      const out = applyVisit(wild, s);
      if (!out || !STAT_KEYS.every((k) => out.stats[k] >= 0 && out.stats[k] <= 100)) bounded = false;
    }
  }
  check('200 wild stat records x every service: every output inside [0, 100]', bounded);

  const bogus = { id: 'bogus', name: 'Bogus', price: 1, minutes: 1, effects: { set: { luck: 5 }, add: {} } };
  check('a spec naming a seventh stat is refused whole', applyVisit(wrecked, bogus) === null);
  check('an unknown service is no visit', applyVisit(wrecked, null) === null);

  const locker = serviceById('steam-locker');
  check('full price without crew goodwill', priceFor(locker, { goodwill: 0 }) === locker.price);
  check('crew goodwill at the crew threshold halves the price',
    priceFor(locker, { goodwill: 3 }) === Math.round(locker.price * 0.5));
}

// ------------------------------------------------ D — the picket
console.log('D — the protest');
{
  let sizesOk = true;
  const seen = new Set();
  for (let day = 1; day <= 60; day += 1) {
    const n = protestSize(day);
    if (n < PROTEST.sizeMin || n > PROTEST.sizeMax) sizesOk = false;
    seen.add(n);
  }
  check('protest size stays inside the authored 4-69 across 60 days', sizesOk);
  check('the size actually varies by day', seen.size > 10, `${seen.size} distinct sizes`);
  check('no picket outside the window', dealProtest({ day: 5, weekday: WED, hour: 14 }).length === 0);
  const a = dealProtest({ day: 5, weekday: TUE, hour: 18 });
  const b = dealProtest({ day: 5, weekday: TUE, hour: 18 });
  check('the picket is deterministic per day', JSON.stringify(a) === JSON.stringify(b) && a.length === protestSize(5));
  check('signs are only ever the work order\'s four',
    a.every((p) => PROTEST.signs.includes(p.sign)));
  check('the four authored signs are the data\'s four (WO-13 verbatim)',
    JSON.stringify([...PROTEST.signs].sort()) === JSON.stringify(
      ['Mo Homo', 'No Gurlz Bro', 'Pender my Gender', 'VagWHY?na!'].sort()));
  check('protesters are the authored crowd (archetypes from the data)',
    a.every((p) => PROTEST.archetypes.includes(p.archetype)));
}

// ------------------------------------------------ E — turf consumed
console.log('E — turf, consumed not forked');
{
  const crew = crewById('main-event');
  const kindHistory = [
    { type: 'player-helped', atHour: 2 * 24 + 10 },
    { type: 'player-paid-tribute', atHour: 2 * 24 + 11 },
  ];
  const warm = bathhouseAt({ day: 2, weekday: WED, hour: 14, crew, crewHistory: kindHistory });
  check('kind history reads as goodwill through teamjerks\' own fold',
    warm.turf && warm.turf.goodwill >= 3, `goodwill ${warm.turf && warm.turf.goodwill}`);
  check('and the till shows it: locker at the crew discount', warm.turf.lockerPrice === 10);
  const hotHistory = Array.from({ length: 4 }, (_, i) => ({ type: 'player-fought', atHour: 2 * 24 + i }));
  const hot = bathhouseAt({ day: 2, weekday: WED, hour: 14, crew, crewHistory: hotHistory });
  check('provocation climbs teamjerks\' ladder at the door',
    hot.turf && ['territorial', 'hands', 'war'].includes(hot.turf.level), `level ${hot.turf && hot.turf.level}`);
  check('the door interaction is dealt by teamjerks\' tables',
    hot.turf && hot.turf.doorInteraction && hot.turf.doorInteraction.crewId === crew.id
      && typeof hot.turf.doorInteraction.kind === 'string');
  const again = bathhouseAt({ day: 2, weekday: WED, hour: 14, crew, crewHistory: hotHistory });
  check('bathhouseAt is deterministic', JSON.stringify(hot) === JSON.stringify(again));
  const noCrew = bathhouseAt({ day: 2, weekday: WED, hour: 14 });
  check('no crew supplied: no turf invented', noCrew.turf === null);
}

// ------------------------------------------------ F — rundown + staff
console.log('F — the rundown and the staff');
{
  const text = odysseyRundown({ day: 7, visitorId: 'knocker-1' });
  check('the rundown speaks second person', /\bYou\b/.test(text));
  check('the rundown is deterministic per (day, visitor)',
    text === odysseyRundown({ day: 7, visitorId: 'knocker-1' }));
  check('another visitor reads a different odyssey (somewhere in a week of casts)',
    [1, 2, 3, 4, 5, 6, 7].some((d) => odysseyRundown({ day: d, visitorId: 'knocker-2' }) !== text));
  check('there is a doorman on staff — the man who pops out',
    staffByRole('doorman').length === 1);
  check('every staffer is a genuine charactergen resident (residentKey round-trip)',
    STAFF.every((s) => residentKey(generateResident(s.seed, s.env, s.index)) === residentKey(s)));
  check('staff carry jobs (roles) and their chosen presentation',
    STAFF.every((s) => typeof s.role === 'string' && s.presentation === 'man'));
  const at = bathhouseAt({ day: 1, weekday: MON, hour: 10 });
  check('the house lists its staff on duty', at.staffOnDuty.length === STAFF.length);
}

console.log(`\nBATHHOUSE: ${total} checks, ${failures} failures`);
if (failures) process.exitCode = 1;
