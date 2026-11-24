// Headless acceptance test — U-027 ZONE STATUS TRACKING.
// Package test: enter each corner zone and verify status
// indicators update showing current faction presence levels.
// Here: the status feed (client/js/v1-corners.js) derives each
// zone's status from the zone kind's standing affinity, the
// WO-005 governor's faction meters + WO-006 patrol pressure,
// and the bodies physically in the zone — entered zones report
// their presence levels, governor actions move them, occupants
// move them, and leaving returns everything to the dealt
// baseline. No rolls anywhere: same state in, same status out.
// Run: node tools/zone_status_test.mjs
import {
  CORNER_ZONES, createZoneStatusFeed, ZONE_STATUS_DIALS,
} from '../client/js/v1-corners.js';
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

// Sample points inside each zone (from the U-026 suite;
// Wave 10 ZONE-FRAME: playable-frame points, measured from
// client/js/map.js — the old points stood in the compiled
// frame, inside buildings and roadways).
const POINTS = {
  merch_block_south: [164026, 137528],
  merch_block_main_east: [163003, 138712],
  native_block: [163295, 136696],
  benches_south: [161628, 137400],
  carnegie_sw: [160257, 138860],
  nw_corner: [160988, 136696],
};
const OPEN_STREET = [162586, 137111]; // the crossing: no corner's ground

// ---------- entering each zone reports its faction presence ----------
console.log('U-027 zone status: enter each zone');
{
  const feed = createZoneStatusFeed({ governor: createGovernor() });
  for (const zone of CORNER_ZONES) {
    const [x, y] = POINTS[zone.id];
    const { current, events } = feed.update(x, y);
    ok(current && current.zoneId === zone.id, `standing in ${zone.id} → status feed reports ${zone.id}`);
    ok(current.playerHere === true, `${zone.id}: playerHere is set`);
    ok(events.some((e) => e.type === 'zone-enter' && e.zoneId === zone.id),
      `${zone.id}: a zone-enter event fired`);
    for (const faction of ['DEALERS', 'OUTREACH', 'SECURITY', 'LAW']) {
      const p = current.presence[faction];
      ok(p && typeof p.score === 'number' && typeof p.level === 'string' && Array.isArray(p.sources),
        `${zone.id}: ${faction} presence carries score, level, and named sources`);
    }
  }
  // The block's standing facts, at neutral meters (fresh governor):
  const benches = feed.statusFor('benches_south');
  ok(benches.presence.DEALERS.level === 'heavy', 'benches: dealer concentration reads heavy at baseline');
  const native = feed.statusFor('native_block');
  ok(native.presence.OUTREACH.level === 'present' && native.presence.DEALERS.level === 'absent',
    'Native Block: outreach present, dealers absent at baseline');
  const merch = feed.statusFor('merch_block_south');
  ok(merch.presence.DEALERS.level === 'present', 'merch blanket: dealers present at baseline');
  const carnegie = feed.statusFor('carnegie_sw');
  ok(carnegie.presence.OUTREACH.level === 'present' && carnegie.presence.SECURITY.level === 'light',
    'Carnegie: outreach present, security light at baseline');
}

// ---------- leaving returns the feed to baseline ----------
console.log('leaving returns to baseline');
{
  const feed = createZoneStatusFeed({ governor: createGovernor() });
  const baseline = JSON.stringify(feed.snapshot());
  feed.update(...POINTS.benches_south, [
    { x: 161456, y: 137400, faction: 'DEALERS' },
    { x: 161496, y: 137420, faction: 'DEALERS' },
  ]);
  ok(JSON.stringify(feed.snapshot()) !== baseline, 'occupants + player move the snapshot off baseline');
  const { current, events } = feed.update(...OPEN_STREET, []);
  ok(current === null, 'open street → no current zone status');
  ok(events.some((e) => e.type === 'zone-exit' && e.zoneId === 'benches_south'),
    'leaving fires a zone-exit event');
  ok(JSON.stringify(feed.snapshot()) === baseline,
    'after leaving (and the bodies leaving), every zone is back at its dealt baseline');
}

// ---------- governor state moves presence, traceably ----------
console.log('governor meters + patrol pressure move presence');
{
  const governor = createGovernor();
  const feed = createZoneStatusFeed({ governor });
  feed.update(...POINTS.native_block);
  const before = feed.statusFor('native_block').presence.DEALERS.level;
  // Dealing raises DEALERS and drops LAW (spec 3.3 opposed pair).
  for (let i = 0; i < 3; i += 1) Factions.perform(governor, 'dealing');
  ok(Factions.meters(governor).DEALERS === 30, 'three dealing actions put DEALERS at the +30 dial');
  const { events } = feed.update(...POINTS.native_block);
  const after = feed.statusFor('native_block');
  ok(before === 'absent' && after.presence.DEALERS.level === 'light',
    'DEALERS presence in the Native Block rises absent → light on the meter alone');
  ok(after.presence.DEALERS.sources.some((s) => s.includes('meter DEALERS 30')),
    'the rise names its cause in sources (the meter)');
  ok(events.some((e) => e.type === 'presence-change' && e.zoneId === 'native_block'
    && e.faction === 'DEALERS' && e.from === 'absent' && e.to === 'light'),
    'a presence-change event names the faction and the from → to levels');

  // Heat: drive LAW down until patrol pressure climbs, and the
  // LAW presence on the benches climbs with it.
  const gov2 = createGovernor();
  const feed2 = createZoneStatusFeed({ governor: gov2 });
  feed2.update(...POINTS.benches_south);
  const calmLaw = feed2.statusFor('benches_south').presence.LAW;
  for (let i = 0; i < 5; i += 1) Factions.perform(gov2, 'dealing'); // LAW −50
  const pressure = Factions.patrolPressure(gov2);
  feed2.update(...POINTS.benches_south);
  const hotLaw = feed2.statusFor('benches_south').presence.LAW;
  ok(pressure.level === 3 && hotLaw.score > calmLaw.score
    && hotLaw.sources.some((s) => s.includes('patrol pressure level 3')),
    'patrol pressure level 3 raises LAW presence on the benches, named in sources');
}

// ---------- occupants are physical presence ----------
console.log('occupants move presence; dials govern the counts');
{
  const feed = createZoneStatusFeed({ governor: createGovernor() });
  feed.update(...OPEN_STREET);
  const empty = feed.statusFor('native_block').presence.OUTREACH;
  feed.update(...OPEN_STREET, [
    { x: 162895, y: 136620, faction: 'OUTREACH' },
    { x: 162975, y: 136700, faction: 'OUTREACH' },
    { x: 163055, y: 136780, faction: 'OUTREACH' },
    { x: 163135, y: 136860, faction: 'OUTREACH' },
    { x: 163215, y: 136920, faction: 'OUTREACH' },
  ]);
  const full = feed.statusFor('native_block').presence.OUTREACH;
  ok(full.score - empty.score === ZONE_STATUS_DIALS.occupantCap,
    `five outreach bodies add exactly the occupantCap (${ZONE_STATUS_DIALS.occupantCap}) — the cap is a dial`);
  ok(feed.statusFor('native_block').occupants.total === 5, 'the census counts every body in the zone');
  const tuned = createZoneStatusFeed({ governor: createGovernor(), dials: { occupantCap: 1 } });
  tuned.update(...OPEN_STREET, [
    { x: 162895, y: 136620, faction: 'OUTREACH' },
    { x: 162975, y: 136700, faction: 'OUTREACH' },
  ]);
  ok(tuned.statusFor('native_block').presence.OUTREACH.score - empty.score === 1,
    'a dial override re-deals the cap — counts follow the dials');
}

// ---------- subscribers + determinism ----------
console.log('events reach subscribers; derivation is deterministic');
{
  const governor = createGovernor();
  const feed = createZoneStatusFeed({ governor });
  const heard = [];
  const off = feed.subscribe((e) => heard.push(e));
  feed.update(...POINTS.merch_block_south);
  ok(heard.some((e) => e.type === 'zone-enter' && e.zoneId === 'merch_block_south'),
    'a subscriber hears the zone-enter event');
  off();
  feed.update(...OPEN_STREET);
  ok(!heard.some((e) => e.type === 'zone-exit'), 'unsubscribed listeners hear nothing more');

  const a = createZoneStatusFeed({ governor: createGovernor() });
  const b = createZoneStatusFeed({ governor: createGovernor() });
  a.update(...POINTS.carnegie_sw, [{ x: 160657, y: 139260, faction: 'SECURITY' }]);
  b.update(...POINTS.carnegie_sw, [{ x: 160657, y: 139260, faction: 'SECURITY' }]);
  ok(JSON.stringify(a.snapshot()) === JSON.stringify(b.snapshot()),
    'same dealt state in → identical status feed out (no dice)');
}

console.log(`ZONE STATUS TEST DONE: ${checks} checks`);
if (process.exitCode) console.error('ZONE STATUS TEST: FAILURES PRESENT');
else console.log('ALL PASS');
