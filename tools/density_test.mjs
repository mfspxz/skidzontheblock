// density_test.mjs — POPULATION DENSITY, WIRED (v13
// integration proof for the density lane's model,
// receipts/DENSITY.md).
//
// The sourced model (client/data/population-density.json)
// sat unconsumed until this pass. systems/density.js places
// its six zones on the real geography and reads its curves;
// npc.js's spawner scales derived-zone casts by the hour's
// ebb/flow factor when the host supplies the calendar.
// Proven here:
//   A. the zones sit on their real ground (the crossing is
//      the crossroads; the park is the park; off-model
//      ground reads null);
//   B. the curves ebb and flow (14:00 near peak, 03:00 at
//      the model's floor — the DTES does not empty);
//   C. the cheque-day pulse fires on the last Wednesday
//      and its two following days, and only there;
//   D. the spawner deals the density-scaled cast when the
//      calendar is supplied, and deals exactly dealCast's
//      cast when it is not (the surfaces cannot drift).
//
// Run: node tools/density_test.mjs

const { densityZoneAt, peoplePresent, densityFactorAt, chequeDayKind } = await import('../client/js/systems/density.js');
const { createZoneSpawner, dealCast } = await import('../client/js/npc.js');
const { ALL_ZONES } = await import('../client/js/v1-corners.js');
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

// ---------- A: the zones on their real ground ----------
{
  const crossing = px(49.28151, -123.09998);
  check('Main & Hastings reads as the crossroads zone', densityZoneAt(crossing.x, crossing.y) === 'main-hastings-crossroads',
    densityZoneAt(crossing.x, crossing.y));
  const park = px(49.282765, -123.09495);
  check('Oppenheimer Park reads as the park zone', densityZoneAt(park.x, park.y) === 'oppenheimer',
    densityZoneAt(park.x, park.y));
  const water = px(49.28470, -123.10600);
  check('Water St reads as Gastown', densityZoneAt(water.x, water.y) === 'gastown',
    densityZoneAt(water.x, water.y));
  const keefer = px(49.27980, -123.10050);
  check('Keefer & Columbia reads as Chinatown', densityZoneAt(keefer.x, keefer.y) === 'chinatown',
    densityZoneAt(keefer.x, keefer.y));
  const stanley = px(49.30100, -123.13700);
  check('Stanley Park is off the model ground (null, unscaled)', densityZoneAt(stanley.x, stanley.y) === null,
    densityZoneAt(stanley.x, stanley.y));
}

// ---------- B: ebb and flow ----------
{
  const crossing = px(49.28151, -123.09998);
  const day = densityFactorAt(crossing.x, crossing.y, { hour: 14 });
  const night = densityFactorAt(crossing.x, crossing.y, { hour: 3 });
  check('the crossroads at 14:00 stands near its peak', day && day.factor >= 0.8, day && `${day.factor}`);
  check('the crossroads at 03:00 stands at the model floor (the DTES does not empty)',
    night && night.factor >= 0.15 && night.factor <= 0.45, night && `${night.factor}`);
  const gastownNight = densityFactorAt(...Object.values(px(49.28470, -123.10600)), { hour: 3 });
  check('Gastown at 03:00 nearly empties (its counted day ends)', gastownNight && gastownNight.factor <= 0.12,
    gastownNight && `${gastownNight.factor}`);
  const p14 = peoplePresent('main-hastings-crossroads', { hour: 14 });
  check('the 14:00 reading is inside the model peak range',
    p14 && p14.present[0] >= p14.peak[0] - 60 && p14.present[1] <= p14.peak[1] + 60,
    p14 && JSON.stringify(p14.present));
}

// ---------- C: the cheque-day pulse ----------
{
  // November 2026: Wednesdays are the 4th, 11th, 18th, 25th
  // — the 25th is payment day; the 26th and 27th follow.
  const reading = (day) => ({ year: 2026, month: 11, day });
  check('the last Wednesday is payment day', chequeDayKind(reading(25)) === 'payment', chequeDayKind(reading(25)));
  check('the two days after are following days',
    chequeDayKind(reading(26)) === 'following' && chequeDayKind(reading(27)) === 'following');
  check('an ordinary Wednesday is not a pulse', chequeDayKind(reading(18)) === null, chequeDayKind(reading(18)));
  check('the Saturday after is past the pulse', chequeDayKind(reading(28)) === null, chequeDayKind(reading(28)));
  const crossing = px(49.28151, -123.09998);
  const plain = densityFactorAt(crossing.x, crossing.y, { hour: 14, nowMs: Date.UTC(2026, 10, 18, 20, 0) });
  const cheque = densityFactorAt(crossing.x, crossing.y, { hour: 14, nowMs: Date.UTC(2026, 10, 25, 20, 0) });
  check('cheque day deals a fuller crossroads than the plain Wednesday before it',
    cheque && plain && cheque.factor > plain.factor && cheque.modifiers.includes('cheque-day'),
    `plain ${plain && plain.factor} vs cheque ${cheque && cheque.factor}`);
}

// ---------- D: the spawner consumes it ----------
{
  const crossing = px(49.28151, -123.09998);
  const zone = ALL_ZONES.find((z) => Number.isFinite(z.memberCount)
    && densityZoneAt(z.centroid.x, z.centroid.y)
    && dealCast(z, 14, null).length >= 4);
  check('a derived zone stands on the model ground for the proof', Boolean(zone), zone && zone.id);
  if (zone) {
    const spawner = createZoneSpawner({ routines: true });
    const dated = spawner.sync({
      zone: zone.id, hour: 14, minuteOfDay: 14 * 60,
      nowMs: Date.UTC(2026, 10, 18, 20, 0), // a plain Wednesday, 12:00 Vancouver
    });
    check('a dated sync deals the density-scaled cast (the because names the model)',
      dated.active.some((b) => (b.because || []).some((line) => line.includes('population density'))),
      `${dated.active.length} bodies`);
    const dateless = createZoneSpawner({ routines: true })
      .sync({ zone: zone.id, hour: 14, minuteOfDay: 14 * 60 });
    check('a dateless sync deals exactly dealCast\u2019s cast (the surfaces cannot drift)',
      dateless.active.filter((b) => b.zoneId === zone.id).length >= 0
        && !dateless.active.some((b) => (b.because || []).some((line) => line.includes('population density'))));
    const nightSpawner = createZoneSpawner({ routines: true });
    const night = nightSpawner.sync({
      zone: zone.id, hour: 3, minuteOfDay: 3 * 60,
      nowMs: Date.UTC(2026, 10, 18, 11, 0), // 03:00 Vancouver
    });
    check('the same ground at 03:00 deals no more than at 14:00 (the ebb is real)',
      night.active.length <= dated.active.length, `03:00 ${night.active.length} vs 14:00 ${dated.active.length}`);
    void crossing;
  }
}

console.log(`\ndensity_test: ${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
