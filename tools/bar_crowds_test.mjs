// Headless acceptance test — U-033 UNI KIDS + BAR CROWDS
// (Lane C, Wave 11). The production package's test: "At
// 11:00 PM on a Friday, spawn a bar (e.g., Lamplighter) and
// verify 2 uni-kid NPCs (role: student, routine: bar-hop)
// with overlapping dialogue (dialogue-street.json#uni-group)
// and shared movement patterns (lingering near entrances,
// leaving by 1:00 AM)." Here the crowd is dealt from the
// weekday + minute + the place record — the Lamplighter's
// entrance measured in the playable frame — never rolled.
// Run: node tools/bar_crowds_test.mjs
import {
  dealBarCrowds, dialogueGroupFor, weekdayOf, BAR_CROWDS,
} from '../client/js/npc.js';
import { DTES_DATA } from '../client/js/dtes-places.js';
import { vancouverNow } from '../client/js/weather.js';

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

// A Friday, found by construction (never hardcoded): scan
// November 2026 for the first day the calendar calls 5.
function findWeekday(target, fromUtc) {
  const d = new Date(fromUtc);
  while (d.getUTCDay() !== target) d.setUTCDate(d.getUTCDate() + 1);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}
function plusDays(date, n) {
  const d = new Date(Date.UTC(date.year, date.month - 1, date.day + n));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}
const FRIDAY = findWeekday(5, Date.UTC(2026, 10, 1));
const SATURDAY = plusDays(FRIDAY, 1);
const TUESDAY = plusDays(FRIDAY, 4);
const WEDNESDAY = plusDays(FRIDAY, 5);

// ---------- the calendar ----------
console.log('weekdayOf: the day cycle reading carries its own weekday');
{
  eq(weekdayOf(FRIDAY), 5, 'the constructed Friday reads 5');
  eq(weekdayOf(SATURDAY), 6, 'the next day reads 6 (Saturday)');
  eq(weekdayOf(TUESDAY), 2, 'four days on reads 2 (Tuesday)');
  eq(weekdayOf(WEDNESDAY), 3, 'five days on reads 3 (Wednesday)');
}

// ---------- the shipped record is the package's crowd ----------
console.log('the barCrowds record: the Lamplighter, Friday, 23:00 → 01:00');
const rec = BAR_CROWDS[0];
{
  eq(BAR_CROWDS.length, 1, 'one bar crowd ships');
  eq(rec.place, 'The Lamplighter Public House', "the package's example bar");
  eq(rec.role, 'student', 'the crowd role is student');
  eq(rec.routine, 'bar-hop', 'the crowd routine is bar-hop');
  eq(rec.count, 2, 'the crowd is a pair');
  deep(rec.days, [5], 'the crowd deals on Fridays');
  eq(rec.startMinute, 1380, 'the window opens at 23:00');
  eq(rec.endMinute, 1500, 'the window closes at 01:00 (minute 1500)');
}

// ---------- the entrance is the place's measured point ----------
console.log('entrance: the Lamplighter projected by map.js\'s own formula');
{
  const MPD = 111320;
  const PPM = DTES_DATA.meta.pixelsPerMeter;
  const LS = MPD * Math.cos((DTES_DATA.meta.originLat * Math.PI) / 180);
  const pLon = (lon) => (lon - DTES_DATA.meta.originLon) * LS * PPM;
  const pLat = (lat) => (DTES_DATA.meta.originLat - lat) * MPD * PPM;
  const lamp = DTES_DATA.places.find((p) => p.name === 'The Lamplighter Public House');
  ok(lamp && lamp.kind === 'pub', 'the Lamplighter is a pub in DTES_DATA');
  eq(Math.round(pLon(lamp.lon)), rec.entrance.x, 'entrance x is the projected longitude');
  eq(Math.round(pLat(lamp.lat)), rec.entrance.y, 'entrance y is the projected latitude');
  ok(Math.abs(rec.entrance.y - pLat(49.28333)) > 180,
    'Powell\'s centreline is outside snapToStreet\'s 180px window — no snap engages');
  ok(Math.abs(rec.entrance.x - pLon(-123.1078)) > 180,
    'Abbott\'s centreline is outside the snap window too — the place stands at its raw projection');
}

// ---------- the window ----------
console.log('the window: Friday night yes, Tuesday no, gone by 01:00');
{
  eq(dealBarCrowds({ weekday: 5, minuteOfDay: 1379 }).length, 0, 'Friday 22:59 — not yet');
  eq(dealBarCrowds({ weekday: 5, minuteOfDay: 1380 }).length, 2, 'Friday 23:00 — the pair stands');
  eq(dealBarCrowds({ weekday: 5, minuteOfDay: 1439 }).length, 2, 'Friday 23:59 — still there');
  eq(dealBarCrowds({ weekday: 6, minuteOfDay: 30 }).length, 2, 'Saturday 00:30 — Friday\'s tail lingers');
  eq(dealBarCrowds({ weekday: 6, minuteOfDay: 59 }).length, 2, 'Saturday 00:59 — still there');
  eq(dealBarCrowds({ weekday: 6, minuteOfDay: 60 }).length, 0, 'Saturday 01:00 — gone by 1 AM');
  eq(dealBarCrowds({ weekday: 5, minuteOfDay: 30 }).length, 0, 'Friday 00:30 — Thursday deals no crowd, no tail');
  eq(dealBarCrowds({ weekday: 2, minuteOfDay: 1380 }).length, 0, 'Tuesday 23:00 — no crowd');
  eq(dealBarCrowds({ weekday: 2, minuteOfDay: 1439 }).length, 0, 'Tuesday 23:59 — no crowd');
  eq(dealBarCrowds({ weekday: 3, minuteOfDay: 30 }).length, 0, 'Wednesday 00:30 — no tail from Tuesday');
  eq(dealBarCrowds({}).length, 0, 'no night supplied — no crowd');
}

// ---------- the pair ----------
console.log('the pair: shared group, shared movement, lingering at the door');
const pair = dealBarCrowds({ weekday: 5, minuteOfDay: 1380 });
{
  eq(pair.length, 2, 'two uni kids');
  ok(pair.every((b) => b.role === 'student' && b.routine === 'bar-hop'), 'both are student bar-hoppers');
  ok(pair.every((b) => b.dialogueTag === 'dialogue-street.json#uni-group'), 'both carry the shared group tag');
  ok(pair[0].id !== pair[1].id, 'the kids are two bodies, not one twice');
  deep(pair[0].movement, pair[1].movement, 'their movement record is shared — one pattern, both kids');
  eq(pair[0].movement.pattern, 'linger', 'the shared pattern is lingering');
  eq(pair[0].movement.leavesAtMinute, 60, 'the movement names the 01:00 leave');
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  ok(pair.every((b) => dist(b, rec.entrance) <= 40), 'both linger within 40px of the entrance');
  ok(dist(pair[0], pair[1]) > 0 && dist(pair[0], pair[1]) <= 40, 'the pair stands together, not on one point');
  ok(pair.every((b) => b.y > rec.entrance.y), 'both stand street-side of the door');
  deep(dealBarCrowds({ weekday: 5, minuteOfDay: 1380 }), pair, 'the deal is deterministic');
}

// ---------- the dialogue group resolves ----------
console.log('dialogue-street.json#uni-group: one pool, overlapping lines');
{
  const group = dialogueGroupFor('dialogue-street.json#uni-group');
  ok(group !== null, 'the group tag resolves');
  eq(group.slug, 'uni-group', 'the group is uni-group');
  ok(group.shared === true, 'the group is marked shared');
  deep(group.roles, ['student'], 'the group belongs to students');
  eq(group.resolvedLines.length, 4, 'the pool resolves: 2 sheet lines + 2 shared lines');
  ok(group.resolvedLines.some((l) => l.id === 'dlg-025' && l.role === 'uni_kid'),
    'the existing uni_kid sheet line dlg-025 is in the pool');
  ok(group.resolvedLines.some((l) => l.id === 'dlg-026'), 'dlg-026 is in the pool');
  deep(dialogueGroupFor(pair[0].dialogueTag), dialogueGroupFor(pair[1].dialogueTag),
    'both kids resolve to the same group — their dialogue overlaps by construction');
  eq(dialogueGroupFor('dialogue-street.json#nope'), null, 'an unknown group resolves to null');
  eq(dialogueGroupFor('merch-block.json#dusty'), null, 'a non-street tag is not this resolver\'s');
  eq(dialogueGroupFor(null), null, 'a null tag resolves to null');
}

// ---------- through the real clock ----------
console.log('integration shape: a vancouverNow reading deals the crowd');
{
  // Find the instant the PLATFORM clock calls Friday 23:15
  // Vancouver, instead of assuming a UTC offset: the
  // platform tz database is the authority the game ships
  // on (in this sandbox it disagrees with the real-world
  // offset — the recorded U-019 quirk — so an assumed
  // offset would test the database, not the composition).
  function findReading(date, hour, minute) {
    const base = Date.UTC(date.year, date.month - 1, date.day, 12, 0);
    for (let step = -48 * 4; step <= 48 * 4; step += 1) {
      const now = vancouverNow(base + step * 15 * 60000);
      if (now.year === date.year && now.month === date.month && now.day === date.day
        && now.hour === hour && now.minute === minute) return now;
    }
    return null;
  }
  const friNow = findReading(FRIDAY, 23, 15);
  ok(friNow !== null, 'a Friday 23:15 Vancouver reading exists on the platform clock');
  eq(weekdayOf(friNow), 5, 'the reading is a Friday');
  eq(dealBarCrowds({ now: friNow }).length, 2, 'the pair deals from the clock reading alone');
  const tueNow = findReading(TUESDAY, 23, 15);
  ok(tueNow !== null, 'a Tuesday 23:15 Vancouver reading exists');
  eq(dealBarCrowds({ now: tueNow }).length, 0, 'the same hour on Tuesday deals nobody');
}

console.log(`\nBAR CROWDS ${failures ? 'FAILED' : 'OK'}: ${checks} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
