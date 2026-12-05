// trainyards_test.mjs — WO-6 TRAIN YARDS, headless proof.
//
// The module (client/js/systems/trainyards.js) and its data
// (client/data/train-yards.json) are NOT wired into the game;
// this suite proves the pieces integration will consume:
//   A. every compiled point (tracks, stock, props) sits
//      inside the compiled world, and the line passes its
//      estate anchors: port.js's rail strip through the port
//      precinct, DTES_DATA's Alexander & Railway and West
//      Waterfront Road places, the published Pacific Central
//      anchor at its platform tracks;
//   B. the track rules read as documented: ballast is
//      crossable ground, the gauge band is 'rail', open
//      street is 'off';
//   C. the dealt schedule is deterministic (same date, same
//      day, byte for byte), movements move, and a consist is
//      a wall exactly where it is — standing stock always, a
//      moving freight while its envelope covers the point,
//      and the same point crossable when the line is empty;
//   D. spray paint persists on the car's own record (the
//      WO-6 acceptance seam), and a tag on a car that does
//      not exist is refused, not kept;
//   E. provenance is carried on every record, and the
//      schedule's provenance says DEALT / NOT LIVE out loud.
//
// Run: node tools/trainyards_test.mjs

const {
  TRAIN_YARDS, TRACK_RULES, TRAIN_DIALS,
  compileYards, classifyGround, dealSchedule, movementEnvelope,
  occupancyAt, isSolidAt, applyTag, carById, pointAtS, nearestOnTrack,
} = await import('../client/js/systems/trainyards.js');
const { DTES_DATA } = await import('../client/js/dtes-places.js');

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const meta = DTES_DATA.meta;
const MPD = 111320;
const lonScale = MPD * Math.cos(meta.originLat * Math.PI / 180);
const px = (lat, lon) => ({
  x: (lon - meta.originLon) * lonScale * meta.pixelsPerMeter,
  y: (meta.originLat - lat) * MPD * meta.pixelsPerMeter,
});
const distM = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) / meta.pixelsPerMeter;

const WORLD_W = 220589;
const WORLD_H = 181675;

const compiled = compileYards();
const data = TRAIN_YARDS;

// --- A. geometry inside the world, on its anchors -------------------------
let allInside = true;
for (const track of compiled.tracks.values()) {
  for (const p of track.points) {
    if (!(p.x >= 0 && p.x <= WORLD_W && p.y >= 0 && p.y <= WORLD_H)) allInside = false;
  }
}
for (const car of compiled.stock) {
  if (!(car.x >= 0 && car.x <= WORLD_W && car.y >= 0 && car.y <= WORLD_H)) allInside = false;
}
for (const p of compiled.props) {
  if (!(p.x >= 0 && p.x <= WORLD_W && p.y >= 0 && p.y <= WORLD_H)) allInside = false;
}
check('A1 every track/stock/prop point compiles inside the world', allInside);

const main = compiled.tracks.get('waterfront-main');
check('A2 the waterfront main line is a main line (>6 km)', main.lengthM > 6000, `${main.lengthM.toFixed(0)} m`);
let yardTracksLong = true;
for (const id of ['flats-yard-1', 'flats-yard-2', 'flats-yard-3', 'flats-yard-4']) {
  if (!(compiled.tracks.get(id).lengthM > 1000)) yardTracksLong = false;
}
check('A3 the flats yard tracks are yard-length (>1 km)', yardTracksLong);

{
  // port.js's strip centre through the precinct: lat 49.2836.
  const at = px(49.28375, -123.095);
  const near = classifyGround(compiled, at.x, at.y);
  check('A4 main line runs on port.js\'s strip ground in the precinct', near.trackId === 'waterfront-main' && near.distM <= 1, `dist ${near.distM.toFixed(2)} m`);
  const stripCentre = px(49.2836, -123.095);
  const dStrip = Math.abs(at.y - stripCentre.y) / meta.pixelsPerMeter;
  check('A5 precinct centreline within 30 m of the strip centre (49.2836)', dStrip <= 30, `${dStrip.toFixed(1)} m`);
}
{
  const anchor = DTES_DATA.places.find((p) => p.name === 'Alexander & Railway');
  const ap = px(anchor.lat, anchor.lon);
  const dAnchor = nearestOnTrack(main, ap.x, ap.y).distM;
  check('A6 main line passes the Alexander & Railway place (<=60 m)', dAnchor <= 60, `dist ${dAnchor.toFixed(1)} m`);
  const wwr = DTES_DATA.places.filter((p) => p.name === 'West Waterfront Road');
  let okWwr = wwr.length >= 2;
  for (const w of wwr) {
    const wp = px(w.lat, w.lon);
    if (!(nearestOnTrack(main, wp.x, wp.y).distM <= 60)) okWwr = false;
  }
  check('A7 main line shadows both West Waterfront Road places (<=60 m)', okWwr);
}
{
  const stn = px(49.27374, -123.09825);
  const dStn = Math.min(...['pacific-platform-1', 'pacific-platform-2', 'pacific-platform-3']
    .map((id) => nearestOnTrack(compiled.tracks.get(id), stn.x, stn.y).distM));
  check('A8 Pacific Central anchor sits on its platform tracks (<=30 m)', dStn <= 30, `${dStn.toFixed(1)} m`);
}

// --- B. track rules ---------------------------------------------------------
{
  const onRail = px(49.28375, -123.095);
  const g = classifyGround(compiled, onRail.x, onRail.y);
  check('B1 a point on the main centreline is rail', g.surface === 'rail' && g.trackId === 'waterfront-main', JSON.stringify(g));
}
{
  const beside = px(49.27105 - 3 / MPD, -123.089); // 3 m south of flats yard 2
  const g = classifyGround(compiled, beside.x, beside.y);
  check('B2 3 m beside a yard track is ballast', g.surface === 'ballast' && g.trackId === 'flats-yard-2', JSON.stringify(g));
  check('B3 ballast rules: walkable, not solid, slowed', TRACK_RULES.ballast.walkable === true && TRACK_RULES.ballast.solid === false && TRACK_RULES.ballast.speedFactor === TRAIN_DIALS.ballastSpeedFactor);
  check('B4 rail rules: walkable, never rideable, solid when occupied', TRACK_RULES.rail.walkable === true && TRACK_RULES.rail.rideable === false && TRACK_RULES.rail.solidWhenOccupied === true);
}
{
  const street = px(49.28, -123.1); // the DTES street grid, far from any track
  const g = classifyGround(compiled, street.x, street.y);
  check('B5 open street is off the corridor', g.surface === 'off', JSON.stringify(g));
}

// --- C. the dealt schedule ----------------------------------------------------
const DATE = '2026-11-24';
const schedA = dealSchedule(DATE);
const schedB = dealSchedule(DATE);
check('C1 same date deals the same day, byte for byte', JSON.stringify(schedA) === JSON.stringify(schedB));
const schedC = dealSchedule('2026-11-25');
check('C2 a different date deals a different day', JSON.stringify(schedA) !== JSON.stringify(schedC));
check('C3 the deal is the full day (11 movements)', schedA.length === 11, `${schedA.length}`);

const freight = schedA.find((m) => m.id === 'through-freight-1');
check('C4 through freight 1 departs inside its dealt window', freight.departMin >= 300 && freight.departMin <= 480, `${freight.departMin.toFixed(1)}`);
const env5 = movementEnvelope(compiled, freight, freight.departMin + 5);
const env6 = movementEnvelope(compiled, freight, freight.departMin + 6);
check('C5 a dealt freight is on the road inside its run', !!env5 && !!env6);
check('C6 the freight moves (head advances with time)', env5 && env6 && env6.headS > env5.headS, `${env5 && env5.headS.toFixed(0)} -> ${env6 && env6.headS.toFixed(0)}`);
check('C7 the envelope is never longer than the consist', env5 && (env5.s1 - env5.s0) <= freight.consistLenM + 0.01);
check('C8 before departure the freight is nowhere', movementEnvelope(compiled, freight, freight.departMin - 1) === null);

{
  // Standing stock is a wall at any minute.
  const car = carById(compiled, 'well-car-3');
  const s = isSolidAt(compiled, schedA, 100, car.x, car.y);
  check('C9 standing stock is solid', s.solid === true && s.by === 'well-car-3' && s.source === 'standing', JSON.stringify(s));
}
{
  // A moving freight is a wall where it is, and the same
  // ground is crossable when the line is empty.
  const midS = (env5.s0 + env5.s1) / 2;
  const onTrain = pointAtS(main, midS);
  const hit = isSolidAt(compiled, schedA, freight.departMin + 5, onTrain.x, onTrain.y);
  check('C10 a moving freight is solid where it stands', hit.solid === true && hit.by === freight.id && hit.source === 'movement', JSON.stringify(hit));
  let emptyMin = null;
  for (let m = 0; m < 1440; m += 5) {
    const busy = occupancyAt(compiled, schedA, m).some((o) => o.source === 'movement' && o.trackId === 'waterfront-main');
    if (!busy) { emptyMin = m; break; }
  }
  check('C11 the main line has empty minutes in the dealt day', emptyMin !== null);
  if (emptyMin !== null) {
    const free = isSolidAt(compiled, schedA, emptyMin, onTrain.x, onTrain.y);
    const g = classifyGround(compiled, onTrain.x, onTrain.y);
    check('C12 the same ground is crossable when the line is empty', free.solid === false && g.surface === 'rail', `solid=${free.solid} surface=${g.surface}`);
  }
}

// --- D. spray paint ------------------------------------------------------------
{
  const before = carById(compiled, 'hopper-3');
  check('D1 a fresh car carries no tags', before.tags.length === 0);
  const tagged = applyTag(compiled, 'hopper-3', { text: 'SKIDZ', colour: 'chrome', minute: 720 });
  check('D2 applyTag lands on the car', !!tagged && tagged.tags.length === 1 && tagged.tags[0].text === 'SKIDZ' && tagged.tags[0].colour === 'chrome');
  const reread = carById(compiled, 'hopper-3'); // leave, return: read the state back
  check('D3 the tag is still there on re-read', reread.tags.length === 1 && reread.tags[0].text === 'SKIDZ');
  check('D4 a tag on a car that does not exist is refused', applyTag(compiled, 'no-such-car', { text: 'X' }) === null);
}

// --- E. provenance + fit -------------------------------------------------------
{
  let provOk = true;
  for (const t of data.tracks) if (!t.provenance) provOk = false;
  for (const y of data.yards) if (!y.provenance) provOk = false;
  for (const s of data.stock) if (!s.provenance) provOk = false;
  for (const p of data.props) if (!p.provenance) provOk = false;
  check('E1 every track/yard/car/prop record carries provenance', provOk);
  check('E2 the schedule provenance says dealt / not live out loud',
    /DEALT, NOT LIVE/.test(data.meta.scheduleProvenance) && /NOT live data/.test(data.schedule.provenance));
  let fitOk = true;
  for (const car of data.stock) {
    const track = compiled.tracks.get(car.track);
    if (!track || car.offsetM + car.lengthM > track.lengthM + 0.5) fitOk = false;
  }
  check('E3 every standing car fits on its track', fitOk);
  check('E4 the yards are the five real ones in frame',
    ['waterfront', 'south-shore', 'pacific-central', 'false-creek-flats', 'grandview-cut'].every((id) => compiled.yards.has(id)));
  check('E5 the unmodelled is named, not drawn (Dunsmuir Tunnel)', data.meta.notModelled.some((s) => s.includes('Dunsmuir')));
}

console.log(`\nTRAINYARDS: ${total} checks, ${failures} failures`);
process.exitCode = failures ? 1 : 0;
