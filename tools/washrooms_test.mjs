// washrooms_test.mjs — WO-15 POOP + PUBLIC WASHROOMS.
//
// Proven here:
//   A. every washroom in the data stands on real ground —
//      its dealt point projects inside the world, is NOT
//      solid on the shipped collision grid (not a building
//      footprint, not water), sits above the inlet on the
//      elevation grid, and lies within 60 m of its sourced
//      anchor; park washrooms stand inside their park's
//      registered bounds;
//   B. the canon is present: the two underground washrooms
//      (Main & Hastings, Victory Square) and a washroom for
//      every park in the register;
//   C. the access rules are enforced by the rule function —
//      public/attendant open, customers patrons-only, SRO
//      key residents + key holders only;
//   D. service is dealt, not rolled: same (site, day, hour)
//      → same state forever; every site goes out of service
//      at least once across a week of days; a passed-out
//      occupancy is never usable, a cleaner's presence is;
//   E. the need cycle is deterministic: tickNeed is pure and
//      monotonic, urgency tiers order, facility relief pays
//      health + sanity and zeroes the meter, alley relief
//      costs health + sanity and writes a LAW witness
//      receipt exactly when witnessed, a refused facility
//      relieves nothing;
//   F. the street soak deals public poops: a day of cast
//      relief events is deterministic and contains both
//      facility uses and public poops.
//   G. washroom #24 (WO-15 addendum): the Harbour Green Park
//      washroom from the cute-city geospatial graph is in the
//      register — public, on legal ground, with its park-level
//      precision stated in its provenance rather than dressed
//      up as surveyed fact; its parkId now names the gap-patch
//      park (PARKS-GAP integration item).
//   H. washroom #25 (WO-15 addendum 2): the Coal Harbour Park
//      washroom owed by the §B canon (one washroom per park)
//      once PARKS-GAP registered the park — exactly 25
//      entries; #25 public, on legal ground, provenance in
//      the parks-gap patch + harbour-green-geo.json, and
//      every parks-gap park now has its washroom. ParkIds
//      resolve against the register (client/js/parks.js)
//      plus the signed gap patch (client/data/parks-gap.json)
//      until integration merges the patch into the register.
//   I. INTEGRATION (receipts/INTEGRATION-PARKS-041-054.md):
//      the patch HAS been merged into the register — PARKS
//      now holds the fourteen surveyed parks (041–054), so
//      #24/#25 resolve against the register proper and §A
//      proves their dealt points stand inside the surveyed
//      bounds. The §B canon below was written over the WO-8
//      register + gap patch; the survey programme measured
//      NO washroom for the twelve census parks on any source
//      and integration deals no facilities, so for those
//      twelve §B pins the measured state (no washroom) —
//      a future washroom lane supersedes that list with its
//      own receipt, as G and H superseded their states.
//   J. FOLLOW-ON (receipts/INTEGRATION-PARKS-055.md):
//      vanier-park (order 055, surveyed after the merge set
//      was fixed) has since been merged into the register
//      by the identical step. Its washroom record is 050's
//      combination (City flag "Y", dealt layer zero, the
//      City's own "Burrard Civic Marina" site inside the
//      primary ring), so its id joins the §B measured list
//      below — the list now names thirteen census parks.
//      The dealt washroom layer is byte-untouched.
//
// Run: node tools/washrooms_test.mjs

import { readFileSync } from 'node:fs';

const {
  WASHROOMS, washroomById, projectPoint, accessFor, serviceStateAt,
  canUseAt, tickNeed, urgencyOf, accidentAt, resolveRelief,
  npcNeedAt, reliefEventsFor, WASHROOM_DIALS,
} = await import('../client/js/systems/washrooms.js');
const { Map } = await import('../client/js/map.js');
const { PARKS } = await import('../client/js/parks.js');

const RAW = JSON.parse(readFileSync(new URL('../client/data/washrooms.json', import.meta.url), 'utf8'));
const GAP_PARKS = JSON.parse(readFileSync(new URL('../client/data/parks-gap.json', import.meta.url), 'utf8')).parks;

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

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
const distM = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) / RAW.frame.pixelsPerMeter;

// ---------- A: real ground ----------
{
  check('data carries washrooms', WASHROOMS.length >= 20, `${WASHROOMS.length}`);
  for (const w of WASHROOMS) {
    const p = projectPoint(w.point.lat, w.point.lon);
    check(`${w.id}: dealt point matches its stored px`, Math.abs(p.x - w.point.x) <= 1 && Math.abs(p.y - w.point.y) <= 1,
      `${p.x},${p.y} vs ${w.point.x},${w.point.y}`);
    check(`${w.id}: inside the world`, p.x >= 0 && p.y >= 0 && p.x < Map.width && p.y < Map.height);
    check(`${w.id}: not solid (no footprint, no water)`, !solidAt(p.x, p.y));
    const e = elevationAt(p.x, p.y);
    check(`${w.id}: above the inlet`, e !== null && e > 0.5, `elev ${e}`);
    const a = projectPoint(w.anchor.lat, w.anchor.lon);
    check(`${w.id}: within 60 m of its sourced anchor`, distM(p, a) <= 60, `${distM(p, a).toFixed(1)} m`);
    check(`${w.id}: anchor names its source`, typeof w.anchor.source === 'string' && w.anchor.source.length > 10);
  }
  for (const w of WASHROOMS.filter((x) => x.parkId)) {
    const park = PARKS.find((pk) => pk.id === w.parkId);
    const gap = park ? null : GAP_PARKS.find((pk) => pk.id === w.parkId);
    check(`${w.id}: park register or gap patch holds ${w.parkId}`, !!park || !!gap);
    if (park) {
      check(`${w.id}: stands inside ${park.name}`,
        w.point.lon >= park.lonW && w.point.lon <= park.lonE
        && w.point.lat >= park.latS && w.point.lat <= park.latN,
        `${w.point.lat},${w.point.lon} vs ${park.latS}..${park.latN}, ${park.lonW}..${park.lonE}`);
    }
    if (gap) {
      // Gap-patch parks carry no surveyed bounds (bounds: null,
      // stated UNKNOWN in the patch) — the washroom instead
      // stands at the park's graph point, park-level precision.
      const gp = projectPoint(gap.point.lat, gap.point.lon);
      check(`${w.id}: stands at the ${gap.name} gap-patch point`, distM(projectPoint(w.point.lat, w.point.lon), gp) <= 60,
        `${distM(projectPoint(w.point.lat, w.point.lon), gp).toFixed(1)} m`);
    }
  }
}

// ---------- B: the canon ----------
{
  const mh = washroomById('underground-main-hastings');
  const vs = washroomById('underground-victory-square');
  check('underground washroom at Main & Hastings exists', !!mh && mh.kind === 'underground' && mh.access.type === 'public');
  check('underground washroom at Victory Square exists', !!vs && vs.kind === 'underground' && vs.access.type === 'public');
  // §B canon, post-integration scope (header items I + J):
  // the WO-8 eleven + the two gap parks hold their
  // washrooms; the thirteen surveyed census parks carry the
  // dealt layer exactly as the surveys measured it — none.
  const SURVEYED_WITHOUT_WASHROOM = [
    'cathedral-square', 'devonian-harbour', 'nelson-park',
    'barclay-heritage-square', 'sunset-beach', 'alexandra-park',
    'morton-park', 'david-lam-park', 'george-wainborn-park',
    'emery-barnes-park', 'coopers-park', 'creekside-park',
    'vanier-park',
  ];
  for (const park of PARKS) {
    if (SURVEYED_WITHOUT_WASHROOM.includes(park.id)) {
      check(`surveyed park ${park.id} carries the dealt layer as measured (no washroom — RFC-004 survey)`,
        !WASHROOMS.some((w) => w.parkId === park.id));
    } else {
      check(`park ${park.id} has a washroom`, WASHROOMS.some((w) => w.parkId === park.id));
    }
  }
  const kinds = new Set(WASHROOMS.map((w) => w.access.type));
  check('all four access types are dealt', ['public', 'customers', 'key', 'attendant'].every((t) => kinds.has(t)),
    [...kinds].join(','));
}

// ---------- C: access rules ----------
{
  const pub = washroomById('underground-main-hastings');
  const att = washroomById('carnegie-centre');
  const cafe = washroomById('new-amsterdam-cafe');
  const sro = washroomById('portland-hotel');
  check('public admits a stranger', accessFor({}, pub).allowed === true);
  check('attendant admits a stranger', accessFor({}, att).allowed === true);
  check('customers refuses a non-patron', accessFor({}, cafe).allowed === false
    && accessFor({}, cafe).reason === 'customers-only');
  check('customers admits a patron', accessFor({ patronOf: ['new-amsterdam-cafe'] }, cafe).allowed === true);
  check('customers refuses a patron of somewhere else', accessFor({ patronOf: ['ivanhoe-pub'] }, cafe).allowed === false);
  check('key refuses a stranger', accessFor({}, sro).allowed === false
    && accessFor({}, sro).reason === 'key-required');
  check('key admits a resident', accessFor({ residentOf: 'portland-hotel' }, sro).allowed === true);
  check('key admits a key holder', accessFor({ keys: ['portland-hotel'] }, sro).allowed === true);
  check('key refuses a resident of another house', accessFor({ residentOf: 'regent-hotel' }, sro).allowed === false);
  check('no site refuses everyone', accessFor({}, null).allowed === false);
}

// ---------- D: dealt service ----------
{
  let deterministic = true;
  let everySiteOutOnce = true;
  let passedOutNeverUsable = true;
  let cleanerUsable = true;
  let sawCleaner = false;
  let sawPassedOut = false;
  for (const w of WASHROOMS) {
    let outOnce = false;
    for (let day = 1; day <= 7; day += 1) {
      for (let hour = 0; hour < 24; hour += 1) {
        const a = serviceStateAt(w, day, hour);
        const b = serviceStateAt(w, day, hour);
        if (JSON.stringify(a) !== JSON.stringify(b)) deterministic = false;
        if (a.state === 'out-of-service') outOnce = true;
        if (a.state === 'occupied-passed-out') { sawPassedOut = true; if (a.usable) passedOutNeverUsable = false; }
        if (a.state === 'occupied-cleaner') { sawCleaner = true; if (!a.usable) cleanerUsable = false; }
      }
    }
    if (!outOnce) everySiteOutOnce = false;
  }
  check('service state is deterministic', deterministic);
  check('every washroom goes out of service at least once in a week', everySiteOutOnce);
  check('a passed-out occupancy is never usable', passedOutNeverUsable && sawPassedOut);
  check('an orange-vest cleaner on site never locks the door', cleanerUsable && sawCleaner);
}

// ---------- E: the need cycle ----------
{
  check('tickNeed is pure', tickNeed(10, 2, {}) === tickNeed(10, 2, {}));
  check('tickNeed accumulates at the dial rate', tickNeed(0, 1, {}) === WASHROOM_DIALS.needFillPerGameHour);
  check('drinking fills faster', tickNeed(0, 1, { drank: true }) > tickNeed(0, 1, {}));
  check('tickNeed clamps at 100', tickNeed(99, 5, {}) === 100);
  check('urgency tiers order', urgencyOf(0) === 'comfortable' && urgencyOf(55) === 'building'
    && urgencyOf(80) === 'urgent' && urgencyOf(95) === 'desperate' && urgencyOf(100) === 'accident');
  check('no accidents below desperate', accidentAt('x', 50, 1, 0) === false && accidentAt('x', 89, 3, 7) === false);
  check('a full meter always goes', accidentAt('x', 100, 1, 0) === true);

  const pub = washroomById('underground-main-hastings');
  // Find an hour the underground is usable, by the dealt schedule.
  let openHour = -1;
  for (let h = 0; h < 24; h += 1) if (canUseAt({}, pub, 1, h).usable) { openHour = h; break; }
  check('the underground has a usable hour on day 1', openHour >= 0);
  const fac = resolveRelief({ need: 95 }, pub, { day: 1, hour: openHour, witnesses: 2 });
  check('facility relief relieves', fac.relieved === true && fac.needAfter === 0);
  check('facility relief pays health + sanity, no receipts',
    fac.deltas.health > 0 && fac.deltas.sanity > 0 && fac.receipts.length === 0);

  const alley = resolveRelief({ need: 95 }, null, { day: 1, hour: 3, witnesses: 2 });
  check('alley relief relieves', alley.relieved === true && alley.needAfter === 0 && alley.where === 'alley');
  check('alley relief costs health + sanity', alley.deltas.health < 0 && alley.deltas.sanity < 0);
  check('a witnessed alley act writes exactly one LAW receipt',
    alley.receipts.length === 1 && alley.receipts[0].type === 'witness-report'
    && alley.receipts[0].faction === 'LAW' && alley.receipts[0].lawDelta === -WASHROOM_DIALS.lawReportDelta
    && alley.receipts[0].actKind === 'public-relief');
  const unseen = resolveRelief({ need: 95 }, null, { day: 1, hour: 3, witnesses: 0 });
  check('an unseen alley act writes no receipt', unseen.receipts.length === 0 && unseen.relieved === true);

  const sro = washroomById('portland-hotel');
  const refused = resolveRelief({ need: 95 }, sro, { day: 1, hour: openHour, witnesses: 0 });
  check('a refused facility relieves nothing', refused.relieved === false
    && refused.needAfter === 95 && refused.reason === 'key-required');
  let oosHour = -1;
  for (let h = 0; h < 24; h += 1) if (serviceStateAt(pub, 1, h).state === 'out-of-service') { oosHour = h; break; }
  const closed = resolveRelief({ need: 95 }, pub, { day: 1, hour: oosHour, witnesses: 0 });
  check('an out-of-service facility relieves nothing', oosHour >= 0 && closed.relieved === false
    && closed.reason === 'out-of-service');
}

// ---------- F: the street soak ----------
{
  const cast = Array.from({ length: 60 }, (_, i) => ({ id: `resident-${i}` }));
  let facilityUses = 0;
  let publicPoops = 0;
  let witnessedPoops = 0;
  let deterministic = true;
  for (let day = 1; day <= 3; day += 1) {
    for (let hour = 0; hour < 24; hour += 1) {
      const a = reliefEventsFor(cast, day, hour);
      const b = reliefEventsFor(cast, day, hour);
      if (JSON.stringify(a) !== JSON.stringify(b)) deterministic = false;
      for (const e of a) {
        if (e.type === 'facility-use') facilityUses += 1;
        if (e.type === 'public-poop') { publicPoops += 1; if (e.witnessed) witnessedPoops += 1; }
      }
    }
  }
  check('the soak is deterministic', deterministic);
  check('the soak deals facility uses', facilityUses > 0, `${facilityUses}`);
  check('the soak deals public poops (WO-15: a soak logs public poops)', publicPoops > 0, `${publicPoops}`);
  check('some public poops are witnessed', witnessedPoops > 0, `${witnessedPoops}`);
  check('npc need is a pure function', npcNeedAt('resident-1', 40) === npcNeedAt('resident-1', 40));
}

// ---------- G: washroom #24 — Harbour Green Park (addendum) ----------
{
  const hg = washroomById('harbour-green-park');
  check('washroom #24 exists: Harbour Green Park', !!hg && hg.kind === 'park');
  if (hg) {
    check('harbour-green: parkId names the gap-patch park', hg.parkId === 'harbour-green', `${hg.parkId}`);
    check('harbour-green: public access', hg.access.type === 'public');
    check('harbour-green: provenance names the geospatial graph',
      hg.anchor.source.includes('cute-city-geo.json') && hg.anchor.source.includes('harbour-green-geo.json'),
      hg.anchor.source);
    check('harbour-green: park-level precision stated, not surveyed',
      hg.anchor.precision === 'park-level' && /park-level/i.test(hg.anchor.source));
    const p = projectPoint(hg.point.lat, hg.point.lon);
    check('harbour-green: on legal ground (no footprint, no water)', !solidAt(p.x, p.y));
    const e = elevationAt(p.x, p.y);
    check('harbour-green: above the inlet', e !== null && e > 0.5, `elev ${e}`);
    const a = projectPoint(hg.anchor.lat, hg.anchor.lon);
    check('harbour-green: dealt point stays at the re-anchored park point', distM(p, a) <= 60,
      `${distM(p, a).toFixed(1)} m`);
    check('harbour-green: a stranger can use it', accessFor({}, hg).allowed === true);
  }
}

// ---------- H: washroom #25 — Coal Harbour Park (addendum 2) ----------
{
  check('the register holds exactly 25 washrooms', WASHROOMS.length === 25, `${WASHROOMS.length}`);
  const ch = washroomById('coal-harbour-park');
  check('washroom #25 exists: Coal Harbour Park', !!ch && ch.kind === 'park');
  if (ch) {
    check('coal-harbour: parkId names the gap-patch park', ch.parkId === 'coal-harbour', `${ch.parkId}`);
    check('coal-harbour: public access', ch.access.type === 'public');
    check('coal-harbour: provenance names the parks-gap patch + harbour-green-geo.json',
      ch.anchor.source.includes('parks-gap.json') && ch.anchor.source.includes('harbour-green-geo.json'),
      ch.anchor.source);
    check('coal-harbour: park-level precision stated, not surveyed',
      ch.anchor.precision === 'park-level' && /park-level/i.test(ch.anchor.source));
    const p = projectPoint(ch.point.lat, ch.point.lon);
    check('coal-harbour: on legal ground (no footprint, no water)', !solidAt(p.x, p.y));
    const e = elevationAt(p.x, p.y);
    check('coal-harbour: above the inlet', e !== null && e > 0.5, `elev ${e}`);
    const a = projectPoint(ch.anchor.lat, ch.anchor.lon);
    check('coal-harbour: dealt point stays at the park point', distM(p, a) <= 60,
      `${distM(p, a).toFixed(1)} m`);
    check('coal-harbour: a stranger can use it', accessFor({}, ch).allowed === true);
  }
  for (const gap of GAP_PARKS) {
    check(`gap park ${gap.id} has a washroom (§B canon)`, WASHROOMS.some((w) => w.parkId === gap.id));
  }
}

console.log(`\nWASHROOMS: ${total} checks, ${failures} failures`);
process.exitCode = failures ? 1 : 0;
