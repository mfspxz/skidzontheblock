import { TrafficPaint } from './systems/traffic-paint.js';
import { GeneratedArt, Sprites } from './assets.js';
import { inView as artInView } from './art-runtime.js';
import { Map } from './map.js';
import { Player } from './player.js';
import { AudioSFX } from './audio.js';
import { createWeatherClient, updateWeather, survivalEffects, vancouverNow } from './weather.js';
import {
  createZoneSpawner, dealBarCrowds, dealStallCrowds, dealGrandmothers, dealDealerCourt, dealTribes, dialogueGroupFor,
  dealStreetCorners, dealServiceDoors, dealCongaLines,
  vendorStateAt, vendorRecordFor, NPC_IDENTITIES, getOutfitCanvas,
} from './npc.js';
import { streetLifeAt } from './systems/streetlife.js';
import { createNightBus } from './systems/night-bus.js';
import { reverseOverdose } from './survival.js';
import { Economy as V1Economy } from './v1-economy.js';
import { zoneAtAll, ALL_ZONES } from './v1-corners.js';
import { createEncounterRunner } from './minigames.js';
import { createNpcExchange } from './npc-exchange.js';
import { Factions } from './systems/factions.js';
import { Dials } from './systems/dials.js';
import { createDialogueEngine } from './systems/dialogue.js';
import { gameBus } from './systems/bus.js';

const RIDE_SPECS = [
  ['wheelchair', 'Wheelchair', 32], ['electric-wheelchair', 'Electric wheelchair', 64],
  ['mobility-scooter', 'Mobility scooter', 56], ['scooter', 'Scooter', 72],
  ['trick-scooter', 'Trick scooter', 82], ['electric-scooter', 'Electric scooter', 96],
  ['bmx', 'BMX', 88], ['bicycle', 'Bicycle', 80], ['ebike', 'E-bike', 112],
  ['skateboard', 'Skateboard', 64], ['eskate', 'E-skate', 96], ['crutches', 'Crutches', 28],
  ['dog-skate', 'Skate towed by dog', 100], ['rollerblades', 'Rollerblades', 76],
];
const VEHICLE_TYPES = [
  ['car', 24], ['taxi', 10], ['cybertruck', 4], ['ups', 6], ['fedex', 6],
  ['pedicab', 8], ['amazon', 6], ['canada-post', 6], ['transport', 5],
  ['creepy-van', 5], ['spray-box', 6], ['bicycle', 12], ['ebike', 9],
  ['moto', 5], ['bus', 4],
];
// Two-wheelers and the bus crawl or roll at their own pace; the
// band centre is a car speed, not a bicycle speed.
const TYPE_SPEED_FACTOR = {
  bicycle: 0.32, ebike: 0.55, pedicab: 0.42, moto: 0.8, bus: 0.62,
};
const BIKE_TYPES = ['bicycle', 'ebike', 'pedicab'];
// Car traffic's hit tuning (Zack's ruling, 2026-11-23: cars run
// you over too). A moving vehicle whose body reaches the
// player's body connects at hitDamage through the damage funnel
// with the 'traffic' cause — the same machinery that names bus
// deaths; the old centre-distance clip survives as the
// near-miss tier at clipDamage.
export const CAR_TUNING = {
  hitDamage: 20,
  clipDamage: 5,
  hitCooldownS: 2, // per vehicle, shared by both tiers
  playerHalfWidth: 6, // the bus hazard's body box (BUS_TUNING)
  playerHalfHeight: 8,
};
// Service-vehicle speeds (traffic estate remainder, named in
// receipts/V13-INTEGRATION.md): the literals in init() were
// authored at the old 8 px/m frame — ambulance 150 px/s read as
// 18.8 m/s there, but at the shipped 32 px/m frame the same
// literal crawls at 4.7 m/s, and a cross-map re-base (the
// ±0.65-width jump in updateMedical, ~143,000 px) took ~19
// game-minutes at the return leg's 0.85×. Speeds are now stated
// in metres/second from real urban operating speeds and
// converted at the shipped frame (map.js PIXELS_PER_METER = 32):
//   ambulance   17 m/s (61 km/h) — urban lights-and-sirens response
//   fire        14 m/s (50 km/h) — heavy apparatus, urban response
//   police      15 m/s (54 km/h) — response pace; patrol()
//               cruises at 0.65× (~35 km/h), LAW band scales on top
//   garbage      9 m/s (32 km/h) — collection truck working a route
//   engineering 11 m/s (40 km/h) — utility truck in city traffic
//   sweeper      6 m/s (22 km/h) — sweeping pace
export const SERVICE_SPEED_MPS = {
  police: 15,
  ambulance: 17,
  fire: 14,
  garbage: 9,
  engineering: 11,
  sweeper: 6,
};
const SERVICE_PX_PER_M = 32; // the shipped frame (map.js)
function serviceSpeedPx(type) {
  return SERVICE_SPEED_MPS[type] * SERVICE_PX_PER_M;
}
// General-traffic speeds (traffic estate remainder, flagged in
// receipts/SERVICE-SPEEDS.md): the init() literal was the same
// old-frame class — 60 + random × 75 px/s reads as 1.9–4.2 m/s
// at the shipped 32 px/m frame, slower than the 180 px/s foot
// baseline (5.6 m/s): ambient cars crawled slower than the
// player walks. Speeds are now stated in metres/second from
// real urban driving speeds and converted at the shipped frame.
// The band follows the road's own cross-section — map.js deals
// 10 m of asphalt on the arterials (Hastings, Prior/Terminal,
// Main, Clark) and 8 m on the rest of the downtown grid:
//   arterial      13.9 m/s (50 km/h) — Vancouver's posted
//                 arterial limit; the update loop's 0.85×
//                 cruise scale flows it at ~42 km/h, its 0.42×
//                 rush scale at ~21 km/h
//   downtown-core 11.1 m/s (40 km/h) — the 8 m DTES grid;
//                 flows ~34 km/h at cruise, ~17 km/h at rush
//   residential    8.3 m/s (30 km/h) — no residential street is
//                 dealt in the DTES slice yet (the WO-2
//                 compiler's west side will bring them); this
//                 band is also the fallback for a road whose
//                 cross-section is unknown — unknown ground
//                 gets the slowest band, never the fastest
// Per-car variation survives as a band fraction: ±10% around
// the band centre, drawn from the same seeded random the old
// literal used (same seed per car, so a car's identity in the
// deal is unchanged). The old spread spanned a 2.25× factor —
// parked-crawl to freeway on the same street; real traffic on
// one street varies by a few km/h, not by a multiple.
export const TRAFFIC_SPEED_MPS = {
  arterial: 6.2,
  'downtown-core': 5.0,
  residential: 3.6,
};
const TRAFFIC_PX_PER_M = 32; // the shipped frame (map.js)
function trafficBandFor(road) {
  const crossSectionPx = road ? (road.height ?? road.width) : undefined;
  if (!crossSectionPx) return 'residential';
  return crossSectionPx / TRAFFIC_PX_PER_M >= 10 ? 'arterial' : 'downtown-core';
}
function trafficSpeedPx(road, seed) {
  const centre = TRAFFIC_SPEED_MPS[trafficBandFor(road)] * TRAFFIC_PX_PER_M;
  return centre * (0.9 + random(seed) * 0.2);
}
// Cybertruck warning discipline (LIVE-DEFECT fix, 2026-11-23):
// the telegraph banner is a warning TO THE PLAYER. It used to
// fire on every telegraph of every truck — with people dealt
// all over the block, each truck re-telegraphed every ~2.2 s,
// and the single notice slot became a permanent CYBERTRUCK
// banner that clobbered every other notice in the game
// (measured: 323 banners in 180 s of standing still, 80% of
// all notices shown). The banner now fires only when a truck
// is coming at the player, and this shared cooldown keeps two
// trucks from chaining it.
const CYBER_WARNING_COOLDOWN_S = 8;
let cyberWarningCooldown = 0;
// Drawn size is hit size: one table for drawTraffic and the
// collision rect, so what you see is what runs you over.
function vehicleSize(type) {
  if (type === 'bus') return { lengthPx: 84, widthPx: 26 };
  if (type === 'bicycle') return { lengthPx: 24, widthPx: 8 };
  if (type === 'ebike') return { lengthPx: 26, widthPx: 9 };
  if (type === 'pedicab') return { lengthPx: 30, widthPx: 14 };
  if (type === 'moto') return { lengthPx: 32, widthPx: 12 };
  const long = ['transport', 'amazon', 'canada-post', 'ups', 'fedex', 'spray-box'].includes(type);
  return { lengthPx: long ? 68 : (type === 'cybertruck' ? 46 : 40), widthPx: long ? 26 : (type === 'cybertruck' ? 22 : 20) };
}
const PEOPLE_ROLES = ['neighbor', 'neighbor', 'neighbor', 'vendor', 'courier', 'punk', 'student', 'musician', 'sex-worker', 'pig-cop', 'shopkeeper', 'pharmacist'];
const COLORS = ['#e927a9', '#28d6dc', '#ff941f', '#f5e84a', '#77717b', '#52634b', '#d9a066'];
const AMBIENT = [
  'GOOP BADGER! Breeki goop badger!',
  '6up! The goof has entered the jurisdiction.',
  '7 UP! Check yo Sprite! SODA! SODA!',
  'City Hall is a parking meter with a pension.',
  'Alcohol is a subscription to worse decisions.',
  'God is not on the lease, but the soup is still due at noon.',
  'Piggy Patrol has better legs than City Council.',
  'Mira owns my bicycle, my ditch, and my remaining shame.',
];

let context = null;
let rides = [];
let serviceVehicles = [];
let traffic = [];
// Car-following buckets: one array per lane (road + direction),
// rebuilt in place each frame from the LIVE traffic array (so a
// hijacked/taken vehicle leaves its lane honestly). No per-frame
// allocation beyond the sort.
const laneBuckets = new globalThis.Map();
let people = [];
// WO-004 wiring: weather + the world clock come from weather.js —
// the Open-Meteo client (mode labelled 'LIVE' / 'OFFLINE MODEL',
// verbatim) and the real America/Vancouver clock. `weather` below is
// a view refreshed from the client on every update; its display
// fields are read from survivalEffects(), per the WO-004 receipt.
let weatherClient = createWeatherClient();
let weather = weatherView();
let clock = { hour: 12, minute: 0, weekday: 1, text: '12:00', rush: false };
let clockTimer = 0;
// INTEGRATION (Stream 2, U-028/U-033/U-035): the dealt
// population in the loop. The spawner (cast + identities,
// derived zones included) syncs against the zone under the
// player's feet; bar crowds deal from the same clock. The
// governor is read lazily off the game object — Stream 1
// boots it in main.js — and the surfaces rebuild when it
// appears or changes. No governor → neutral meters, exactly
// the shipped behaviour.
let spawner = null;
let spawnerGovernor = undefined;
let encounterRunner = null;
// U-043 HOOKUP (Lane C, Wave 20): the dialogue engine,
// built beside the encounter runner on the shared
// gameBus (the instance main.js owns). Dealer bodies
// open the authored 'dealer-approach' conversation
// instead of taking a bare quote from the runner; the
// body a session belongs to is held here so the host's
// choice keys can advance it (Entities.dialogueChoose)
// and a walk-away can be named.
let dialogue = null;
let dialogueBody = null;
let population = [];
let barCrowdBodies = [];
let stallCrowdBodies = [];
let grandmotherBodies = [];
let courtBodies = [];
let tribeBodies = [];
// WO-10: the street-alive layers (npc.js dealers over
// street-life.json + systems/streetlife.js ambient events).
let streetCornerBodies = [];
let serviceDoorBodies = [];
let congaBodies = [];
let streetLifeNow = { events: [], bodies: [], acts: [] };
// The night-bus seam is built on the first update, not at import: the crowd
// layer indexes Map.busStops when it is constructed, and the stops only exist
// after map init. See systems/night-bus.js for the chain it owns.
let nightBus = null;
let nightBusBodies = [];
let nightBusTime = 0;
let nightBusPending = null;
let nightBusStorage = null;
function nightBusSeam() {
  if (!nightBus) {
    nightBus = createNightBus({ seed: 'skidz-v1', storage: nightBusStorage });
    if (nightBusPending) { nightBus.restore(nightBusPending); nightBusPending = null; }
  }
  return nightBus;
}
let lastChantAt = -Infinity;
let congaScatter = { at: -Infinity, index: 0, combo: 0 };
// WO-10 density: the census used to sync ONLY the zone
// under the player's feet, so the street held one face's
// cast at a time and read empty. Spawners now cache per
// zone and sync every zone whose centroid stands within
// CENSUS_RADIUS_PX of the player — the surrounding faces
// are populated too, and the witness census sees them.
// (v13 integration: 1,500 px at the old frame = 187.5 m
// → 6,000 on the life-size frame.)
const CENSUS_RADIUS_PX = 6000;
const zoneSpawners = new globalThis.Map();
// WO-006 patrol pressure, blended into updatePolice. The
// no-governor record is the identity blend (floor 0, scale
// 1) — except its observe distance, which is not a free
// literal: it reads the level-1 LAW band's aggroRadiusPx
// from the dial sheet, the same value Factions.patrolPressure
// delivers on the governor path, so the two paths can never
// disagree. The literal it replaces (150 px) was lawBands
// level 1's value at the old 8 px/m frame; the DEAD-FRAME
// SWEEP restated the bands (600/880/1200 at 32 px/m) and
// the fallback silently stayed 4× under the governed path.
// Receipt: receipts/AGGRO-FALLBACK.md.
function noGovernorPressure() {
  const bands = Dials.get().factions.lawBands;
  const band = bands.find((b) => b.level === 1) || bands[bands.length - 1];
  return { level: 1, suspicionFloor: 0, patrolSpeedScale: 1, aggroRadiusPx: band.aggroRadiusPx, law: null, source: 'no-governor' };
}
let patrolPressureNow = noGovernorPressure();

function liveGovernor() {
  return context?.game?.governor || null;
}

function ensurePopulationSurfaces() {
  const gov = liveGovernor();
  if (spawner && gov === spawnerGovernor) return;
  spawnerGovernor = gov;
  spawner = createZoneSpawner({ governor: gov, routines: true });
  zoneSpawners.clear();
  encounterRunner = createEncounterRunner({
    governor: gov,
    // npc-exchange refuses to exist without a governor —
    // without one, talk encounters report 'no-exchange'
    // through the runner, named, per the U-029 receipt.
    exchange: gov ? createNpcExchange({ governor: gov }) : null,
  });
}

function updatePopulation() {
  ensurePopulationSurfaces();
  const gov = spawnerGovernor;
  patrolPressureNow = gov
    ? { ...Factions.patrolPressure(gov), source: 'governor' }
    : noGovernorPressure();
  const zone = zoneAtAll(Player.x, Player.y);
  const minuteOfDay = clock.hour * 60 + clock.minute;
  // Weather overrides ride the sync input (U-035): the
  // survivalEffects surface is one of weatherStateOf's
  // three honest shapes.
  const { active } = spawner.sync({
    zone, hour: clock.hour, minuteOfDay, weather: weather.effects,
    // Population density (v13 integration): the date lets
    // the sourced model pick the day type and fire its
    // cheque-day pulse (systems/density.js).
    date: new Date(),
  });
  // WO-10 density: the player's own zone keeps the primary
  // spawner (its sync above is the shipped behaviour); the
  // SURROUNDING faces sync through cached per-zone spawners
  // so the street around the player is populated too. A
  // neighbouring spawner is created on first sight and its
  // unchanged deals are no-ops, exactly like the primary's.
  population = active;
  {
    const near = [];
    for (const z of ALL_ZONES) {
      if (zone && z.id === zone.id) continue;
      const d = Math.hypot(z.centroid.x - Player.x, z.centroid.y - Player.y);
      if (d <= CENSUS_RADIUS_PX) near.push(z);
    }
    const nearIds = new Set(near.map((z) => z.id));
    for (const id of [...zoneSpawners.keys()]) {
      if (!nearIds.has(id)) zoneSpawners.delete(id);
    }
    for (const z of near) {
      let zs = zoneSpawners.get(z.id);
      if (!zs) {
        zs = createZoneSpawner({ governor: gov, routines: true });
        zoneSpawners.set(z.id, zs);
      }
      const res = zs.sync({ zone: z, hour: clock.hour, minuteOfDay, weather: weather.effects, date: new Date() });
      population = population.concat(res.active);
    }
  }
  barCrowdBodies = dealBarCrowds({ weekday: clock.weekday, minuteOfDay });
  // Wave-3: the dealing stall's own street cast — the
  // stall stands in no zone, so this dealt layer (not the
  // spawner) is what puts bystanders within witness range
  // of a serve during dealing hours.
  stallCrowdBodies = dealStallCrowds({ minuteOfDay });
  // Wave-3 Unit 3: the grandmothers' dealt presence —
  // bench corners, daytime-weighted (npc.js
  // dealGrandmothers). The bench-sight summons and the
  // reaction table's grandmother row attach to these.
  grandmotherBodies = dealGrandmothers({ minuteOfDay });
  // Wave-4 Unit 1: the dealer-court's holder — the
  // Connection, dealt at the east blanket around the
  // midnight sitting (npc.js dealDealerCourt). The tree
  // had a mouth (the goof choice) but no body to open it;
  // now the court's own ground deals its judge.
  courtBodies = dealDealerCourt({ minuteOfDay });
  // Wave-4 Unit 2: the tribes' dealt presence — rock on
  // the east blanket, down on the benches, side on the
  // north corners (npc.js dealTribes). The goof economy's
  // tribe rung resolves against these bodies.
  tribeBodies = dealTribes({ minuteOfDay });
  // WO-10: the real corners (smokes sellers, the hustle
  // strips), the crews and mutant clusters, the service
  // doors' people, the conga line, and the ambient-life
  // events — all dealt layers over street-life.json /
  // systems/streetlife.js, merged into the census below so
  // the witness system sees the street the player sees.
  streetCornerBodies = dealStreetCorners({ minuteOfDay });
  serviceDoorBodies = dealServiceDoors({ minuteOfDay });
  const minuteFloat = (clock.hourFloat !== undefined ? clock.hourFloat : clock.hour + clock.minute / 60) * 60;
  congaBodies = dealCongaLines({ day: context?.game?.day || 1, minuteFloat });
  streetLifeNow = streetLifeAt({ day: context?.game?.day || 1, minuteFloat });
  // WO-10: the conga, lived with. Near the line you can
  // HEAR it (a notify on a cooldown, not a per-frame bark);
  // walk THROUGH it and it scatters — the bodies behind
  // the break jitter for a few game-seconds, the combo
  // counter climbs, and the journal notes the potential,
  // GTA 2 Elvis-line bookkeeping.
  if (congaBodies.length && context?.notify) {
    let nearest = Infinity;
    let nearestBody = null;
    for (const body of congaBodies) {
      const d = distance(Player, body);
      if (d < nearest) { nearest = d; nearestBody = body; }
    }
    // (v13 integration: the chant carries 21.25 m → 680 px;
    // walking through the line is a 2 m contact → 64 px.)
    if (nearest < 680 && minuteFloat - lastChantAt > 0.4) {
      lastChantAt = minuteFloat;
      context.notify('bro bro bro bro bro…');
    }
    if (nearest < 64 && minuteFloat - congaScatter.at > 0.2) {
      congaScatter = { at: minuteFloat, index: nearestBody.congaIndex ?? 0, combo: congaScatter.combo + 1 };
      if (context.game?.journal?.legit) {
        context.game.journal.legit.push(`Conga scattered ×${congaScatter.combo} — ${congaBodies.length} Ken Sim guys, signs up, chanting. Combo potential, if you keep walking the line.`);
      }
      context.notify(`CONGA SCATTERED ×${congaScatter.combo}`);
    }
  }
  if (congaScatter.at && minuteFloat - congaScatter.at < 0.15) {
    congaBodies = congaBodies.map((body, i) => (i > congaScatter.index
      ? { ...body, x: body.x + (((i * 37) % 41) - 20) * 4, y: body.y + (((i * 53) % 31) - 15) * 4, state: 'scattered' }
      : body));
  }
  // S6a: walking out of earshot walks from a pending dealer
  // offer — the walk half of check-first/trust-or-walk.
  if (pendingDealerOffer && distance(Player, pendingDealerOffer.body) > 140) {
    pendingDealerOffer = null;
  }
}

// S6a / Lane G hookup 1: population bodies carry `facing`,
// and the SAME body objects come back every call — the
// witness system keys its perception state on the object
// (a WeakMap), so a per-call copy would reset every cone
// on the block each tick. Bar-crowd wrappers are cached on
// their source body for the same reason. A body with no
// facing of its own faces the street ('down', +y) — the
// dealt default witness.js's facingOf would otherwise
// assume east for.
// S6a witness-identity fix: the spawner re-deals the cast
// into NEW objects whenever a dealt position changes —
// identity routines move every game minute and the sync
// signature covers positions — while Lane G's witness
// system keys its perception state by body OBJECT. Keyed
// by object, attention wiped every re-deal, faster than
// any act's window: no witness could ever finish seeing
// anything. The census therefore hands out wrappers keyed
// by body ID — stable for as long as the body stands,
// each reading through to the body's current dealt object
// (positions stay live). A body that leaves the census
// loses its wrapper, and its witness state with it: it
// left.
const stableBodies = new globalThis.Map(); // (Map here is the game's map module)
function stableBody(ref, source) {
  if (!ref || ref.id == null) return ref;
  let entry = stableBodies.get(ref.id);
  if (!entry) {
    const holder = { ref, source };
    const proxy = new Proxy(holder, {
      get(h, k) {
        if (k === 'populationSource') return h.source;
        const v = h.ref[k];
        if (k === 'type') return v || h.ref.role;
        if (k === 'zoneId' && h.source === 'bar-crowd' && v === undefined) return null;
        return v;
      },
      set(h, k, v) { h.ref[k] = v; return true; },
      has(h, k) { return k in h.ref; },
    });
    entry = { holder, proxy };
    stableBodies.set(ref.id, entry);
  }
  entry.holder.ref = ref;
  entry.holder.source = source;
  return entry.proxy;
}

function populationBodies() {
  const all = [
    ...population.map((body) => stableBody(body, 'spawner')),
    ...barCrowdBodies.map((body, index) => stableBody(
      body?.id ? body : { ...body, id: `bar-crowd-${index}` }, 'bar-crowd')),
    ...stallCrowdBodies.map((body) => stableBody(body, 'stall-crowd')),
    ...grandmotherBodies.map((body) => stableBody(body, 'grandmother')),
    ...courtBodies.map((body) => stableBody(body, 'dealer-court')),
    ...tribeBodies.map((body) => stableBody(body, 'tribe')),
    // WO-10 layers: corners, service doors, the conga
    // line, and the ambient events' bodies — the street's
    // life is census, so witnesses react to it.
    ...streetCornerBodies.map((body) => stableBody(body, body.source || 'street-corner')),
    ...serviceDoorBodies.map((body) => stableBody(body, 'service-door')),
    ...congaBodies.map((body) => stableBody(body, 'conga-line')),
    ...streetLifeNow.bodies.map((body) => stableBody(body, 'streetlife')),
    // The night-bus layers: the three specials and the riders standing at the
    // stop, both counted by the same arrival that put them there.
    ...nightBusBodies.map((body) => stableBody(body, 'night-bus')),
  ];
  const seen = new Set(all.map((body) => body.id));
  for (const id of [...stableBodies.keys()]) {
    if (!seen.has(id)) stableBodies.delete(id);
  }
  // Lane G hookup 1: population bodies carry a facing (the
  // witness cone reads it) — a body the deal left faceless
  // faces down, the block's reading direction.
  for (const body of all) {
    if (body.facing == null && !Number.isFinite(body.vx)) body.facing = 'down';
  }
  return all;
}

// S6a / Lane B Unit 5.4: the vendor state a body already
// deals — built from the identity the body carries, at the
// loop's own clock, with the transit layer's arrivals when
// the frame carries them (U-037's wiring; absent arrivals
// deal the base cycle, named by npc.js itself).
function vendorStateFor(body) {
  if (!body?.identityId) return null;
  if (!vendorRecordFor(body.identityId)) return null;
  const identity = NPC_IDENTITIES.find((i) => i.id === body.identityId);
  if (!identity) return null;
  const minuteOfDay = clock.hour * 60 + clock.minute;
  return vendorStateAt(identity, minuteOfDay, {}, -1, undefined, {});
}

// S6a / Lane B Unit 5.3: a dealer offer inspected and not
// yet committed. The check was shown; the next E on the
// same body commits trust, and walking out of earshot
// walks — the two steps the spec names, on the one key
// the loop has.
let pendingDealerOffer = null;

function populationPrompt(body) {
  if (!body) return '';
  // A night-bus body outranks the generic crowd wording, but only while the
  // cast itself has something to say: prompt() returns null during approach,
  // after the encounter ends, and whenever the fare flow owns the player's key.
  if (body.nightBusLayer) {
    const line = nightBusSeam().prompt(body, {
      player: Player,
      boarding: Map.transit?.boarding,
      weather: weather.effects,
      clock,
    });
    if (typeof line === 'string' && line) return line;
    if (line && typeof line === 'object' && (line.text || line.label)) return line.text || line.label;
  }
  if (body.role === 'smokes-seller') return `E buy cheap smokes ($${body.smokesPrice ?? 4}) — ${body.named ? body.name : 'the corner'}, ${body.place || 'the corner'}`;
  if (body.populationSource === 'bar-crowd') return `E talk to ${body.name || 'the uni kids'}`;
  if (body.type === 'connection') return `E take the court's audience — ${body.name}`;
  if (pendingDealerOffer && pendingDealerOffer.body === body) {
    return `E trust ${body.name}'s bag ($${pendingDealerOffer.offer.price}) · walk away to walk`;
  }
  if (body.identityId && vendorRecordFor(body.identityId) && context?.game?.dealing) {
    return `E buy from ${body.name} (dealt stock)`;
  }
  ensurePopulationSurfaces();
  const kind = encounterRunner.encounterKindFor(body);
  if (kind === 'buy') return `E buy from ${body.name}`;
  if (kind === 'negotiate') return `E talk to ${body.name}`;
  return `E talk to ${body.name}`;
}

// The interact path for spawner bodies (U-029): the
// encounter runner decides the scene from the cast row;
// outcomes surface through the jam context. take:true
// closes a deal on the direct path — the confirm surface
// that passes it is the host's (Stream 1 / UI); the
// default interact quotes only, per the runner's own
// law. Dealer bodies leave this path for the dialogue
// engine (U-043 hookup, below): their deal closes
// through the conversation's buy effect instead.
function encounterInteract(body, opts = {}) {
  // A night-bus special resolves inside its own encounter; the cast returns
  // kind 'night-bus' with its deltas, and refuses while the fare flow owns the
  // player's key, which is what keeps boarding and talking from colliding.
  if (body.nightBusPersona) {
    return nightBusSeam().interact(body, {
      player: Player,
      boarding: Map.transit?.boarding,
      weather: weather.effects,
      clock,
    });
  }
  // WO-10: the smokes corners sell smokes — cheap, at the
  // corner price dealt on the body (STREET_LIFE_DIALS via
  // npc.js), settled in cash against the economy book,
  // the convenience-till pattern.
  if (body.role === 'smokes-seller') {
    const price = body.smokesPrice ?? 4;
    if (context.getState().cash < price) {
      context.notify(`${body.place || 'The corner'}: smokes are $${price}. The corner is cheap, not free.`);
      return { kind: 'smokes', outcome: 'no-cash', npcName: body.name || null };
    }
    context.changeCash(-price);
    V1Economy.addItem('cigarettes', 1, 'smokes-corner', body.id);
    context.notify(body.voice
      ? `"${body.voice}" — cheap smokes, $${price}, a pack in the book.`
      : `Cheap smokes from ${body.place || 'the corner'} — $${price}, a pack in the book.`);
    AudioSFX.play('cash');
    return { kind: 'smokes', outcome: 'bought', npcName: body.name || null };
  }
  if (body.populationSource === 'bar-crowd') {
    const group = dialogueGroupFor(body.dialogueTag);
    const lines = group ? group.resolvedLines : [];
    if (lines.length) {
      const line = lines[Math.floor(context.getState().time / 5) % lines.length];
      context.showDialogue(body.name || 'UNI KIDS', line.text, null, 1);
    } else {
      context.notify('The uni kids are mid-sentence with each other.');
    }
    return { kind: 'talk', outcome: 'bar-crowd', npcName: body.name || null, line: null };
  }
  ensurePopulationSurfaces();
  // S6a / Lane B Unit 5.3, step 2: an inspected offer is
  // standing on this body — this press commits trust, and
  // the SAME dealt bag (same seed) enters holdings.
  if (pendingDealerOffer && pendingDealerOffer.body === body && context?.game?.loopDealerCommit) {
    const pending = pendingDealerOffer;
    pendingDealerOffer = null;
    const result = context.game.loopDealerCommit(body, true);
    if (result.ok) {
      context.notify(`${body.name}: trusted. ${result.bag.product} in holdings — the check you read is the bag you hold.`);
      AudioSFX.play('cash');
    } else {
      context.notify(`${body.name}: the buy failed (${result.code}). Nothing moved.`);
    }
    return { kind: 'dealing', outcome: result.outcome || result.code, npcName: body.name || null, result };
  }
  // S6a / Lane B Unit 5.4: Eli + Tina sell from their dealt
  // ledgers. One press buys the first stocked good; the
  // result names what is left (remaining / sold-out).
  if (body.identityId && vendorRecordFor(body.identityId) && context?.game?.loopVendorBuy) {
    const vs = vendorStateFor(body);
    const goods = vs?.vendor?.goods || [];
    const stocked = goods.find((g) => g.held > 0)
      || (vs?.vendor?.merch ? { itemId: vs.vendor.merch } : null);
    if (!stocked) {
      context.notify(`${body.name}: nothing on the blanket to sell you right now.`);
      return { kind: 'vendor', outcome: 'no-stock', npcName: body.name || null };
    }
    const result = context.game.loopVendorBuy(body, stocked.itemId);
    if (result.ok) {
      context.notify(`${body.name}: ${stocked.itemId} — $${result.price}. ${result.remaining} left on the dealt stock.`);
      AudioSFX.play('cash');
    } else {
      context.notify(`${body.name}: ${result.message || result.code}`);
    }
    return { kind: 'vendor', outcome: result.outcome || result.code, npcName: body.name || null, result };
  }
  // U-043 HOOKUP: a dealer's cast row routes to the
  // conversation, not a bare quote — the negotiation the
  // runner prices is reached through the tree's buy
  // effect (routeDialogueEffect, below). opts.take no
  // longer applies to dealers: the conversation IS the
  // confirm surface now.
  // The law's authored conversation is the stop itself:
  // a law body (Sergeant Park, when the patrol deal stands
  // him on the ground) opens 'law-stop' — his tree, the
  // pockets, the weather, and the word — not the runner's
  // bare talk bark.
  if (body.type === 'law') {
    return dialogueInteract(body, 'law-stop');
  }
  // Wave-4 Unit 1: the Connection's body opens his own
  // court — the dealer-court tree, the audience the
  // approach graduates into. Until this body was dealt,
  // the tree could only be started through the host's
  // seam; now the court's ground deals its judge and the
  // interact is the door (Dusty's word vouches you in —
  // the vouch is the ritual, the body is the room).
  if (body.type === 'connection') {
    return dialogueInteract(body, 'dealer-court');
  }
  if (encounterRunner.encounterKindFor(body) === 'negotiate') {
    return dialogueInteract(body);
  }
  const result = encounterRunner.interact(body, { hour: clock.hour, take: opts.take === true });
  return surfaceEncounterResult(body, result);
}

// Surface a runner result through the jam context — the
// one rendering shape every encounter outcome uses,
// whether the runner was reached directly (vendors,
// outreach, the bar crowd's neighbours) or through a
// conversation effect (a dealer's buy).
function surfaceEncounterResult(body, result) {
  if (result.line && result.line.text) {
    context.showDialogue(body.name, result.line.text, null, 1);
  } else if (result.outcome === 'bought' || result.outcome === 'deal-closed') {
    context.notify(`${body.name}: ${result.itemId} — $${result.price}. Done.`);
    AudioSFX.play('cash');
  } else if (result.kind === 'buy' || result.kind === 'negotiate') {
    const tail = result.because && result.because.length ? result.because[result.because.length - 1] : 'no sale';
    context.notify(`${body.name}: ${tail}`);
  } else if (result.because && result.because.length) {
    context.notify(result.because[result.because.length - 1]);
  }
  return result;
}

function ensureDialogue() {
  if (!dialogue) dialogue = createDialogueEngine({ bus: gameBus });
  return dialogue;
}

// U-043 HOOKUP: open (or re-show) the dealer conversation
// for a spawner body. The session context is folded from
// live state at start: the zone the BODY stands in
// (zoneAtAll over both compiled layers), the governor's
// tier, and the faction meters as plain numbers
// (Factions.meters — the engine reads numbers, never the
// governor). No governor → T0 and empty meters, which the
// engine reads as neutral standing: warmth is never
// granted by omission, and the shipped behaviour holds.
function dialogueInteract(body, treeId = 'dealer-approach') {
  const engine = ensureDialogue();
  if (engine.activeSession) {
    if (dialogueBody === body) {
      const view = engine.current();
      if (view) context.showDialogue(body.name, view.text, null, 1);
      return { kind: 'dialogue', outcome: 'session-active', npcName: body.name || null, view };
    }
    // Talking to someone else: the host ends the open
    // conversation first (the engine's session law),
    // and the ending is named on the bus.
    engine.end('walked-away');
    dialogueBody = null;
  }
  const gov = liveGovernor();
  const zone = zoneAtAll(body.x, body.y);
  const started = engine.start(treeId, {
    npcId: body.id || body.name,
    zoneId: zone ? zone.id : null,
    tier: gov ? gov.totals().tier : 'T0',
    factionMeters: gov ? Factions.meters(gov) : {},
  });
  if (!started.ok) {
    return { kind: 'dialogue', outcome: started.reason, npcName: body.name || null };
  }
  dialogueBody = body;
  context.showDialogue(body.name, started.session.text, null, 1);
  return { kind: 'dialogue', outcome: 'started', npcName: body.name || null, view: started.session };
}

// Advance the open conversation — the seam the host's
// choice keys call (main.js routes the U-045 box's
// choice handler here). Each new node view renders
// through the same showDialogue shape; when the session
// ends, its effect routes to its consumer.
function dialogueChoose(optionId) {
  // A night-bus choice is the cast's, not the dialogue engine's: the cast
  // publishes the same node view, so the box renders and the choice lands in
  // that encounter's own deltas instead of an engine session.
  const mine = nightBusSeam().chooseActive(optionId, { player: Player });
  if (mine && mine.handled) return mine;
  const engine = ensureDialogue();
  const body = dialogueBody;
  if (!body || !engine.activeSession) return { ok: false, reason: 'no-session' };
  const result = engine.choose(optionId);
  if (!result.ok) return result;
  if (result.session) {
    context.showDialogue(body.name, result.session.text, null, 1);
  }
  if (result.ended) {
    dialogueBody = null;
    routeDialogueEffect(body, result.ended.effect);
  }
  return result;
}

// Effects are data (U-041): the conversation reports
// them, this path executes the ones with a consumer.
// { kind: 'encounter', verb: 'buy' } is the runner's —
// the negotiated deal closes through the same interact
// the bare quote used, take and all, and surfaces the
// same way. A reputation/vouch effect has no consumer
// built yet: it stays on the chose/ended bus records,
// named in the U-043 hookup receipt, and is never
// silently treated as done.
function routeDialogueEffect(body, effect) {
  if (!effect) return null;
  if (effect.kind === 'encounter' && effect.verb === 'buy') {
    // S6a / Lane B Unit 5.3, step 1: when the dealing
    // system is live and the body carries an ask, the
    // conversation's buy does NOT settle blind — it deals
    // the bag behind the ask and shows its check first.
    // Trust is the next press (encounterInteract); walk is
    // walking away. The runner's one-step blind buy remains
    // for bodies with no ask and for loops with no dealing.
    if (body.askItem && context?.game?.loopDealerInspect) {
      const offer = context.game.loopDealerInspect(body);
      if (offer.ok) {
        pendingDealerOffer = { body, offer };
        const c = offer.check;
        context.showDialogue(body.name,
          `The bag, on the scale: ${c.trueGrams}g against ${c.nominalGrams}g nominal. ${c.tells.length ? c.tells.map((t) => t.text).join(' ') : 'No tells.'} Read: ${c.purityRead}${c.hotShotRisk ? ' — HOT SHOT RISK' : ''}. $${offer.price}. E trusts it; walk away to walk.`,
          null, 1);
        return { kind: 'dealing', outcome: 'offer-inspected', offer };
      }
    }
    ensurePopulationSurfaces();
    const result = encounterRunner.interact(body, { hour: clock.hour, take: true });
    return surfaceEncounterResult(body, result);
  }
  return null;
}

const POPULATION_COLORS = {
  vendor: '#ff941f', dealer: '#e927a9', outreach: '#28d6dc',
  security: '#f5e84a', law: '#aeb6b3', regular: '#77717b', student: '#d9a066',
  // WO-10 roles: the mutant's sick green, the crew's rust,
  // the conga's cardboard tan.
  mutant: '#8bd450', crew: '#b0563a', conga: '#d9c08a',
  // The Wave-3/4 dealt layers, drawn from the same pass:
  // the grandmother's gold, the tribe's earth, the
  // Connection's pale suit.
  grandmother: '#c9a227', tribe: '#8a6d4f', connection: '#e8e3d9',
};

// New per-frame draw, wired by the integration pass and
// measured (PERF5 caution): facing-aware art for the dealt
// population only. Entities.draw stays uncalled as a whole
// (its ride pass is v1.js's own, U-047) — the traffic,
// service and legacy-people passes run through drawWorld
// below, called from the same loop.
function drawPopulation(ctx) {
  // RENDERER-SPEC §4.3: bodies draw in feet order across
  // every census layer — in a crowd, the body in front
  // (greater y) paints over the one behind. Draw order
  // only; the census arrays themselves are untouched.
  const bodies = [
    ...population, ...barCrowdBodies,
    // WO-10 layers draw with the census they belong to.
    ...streetCornerBodies, ...serviceDoorBodies, ...congaBodies, ...streetLifeNow.bodies,
    // The night-bus bodies draw with the crowd they arrived into. The three
    // specials are painted by their own plan (drawPopulationBody routes them);
    // the rest are ordinary figures the shipped art already covers.
    ...nightBusBodies,
    // The Wave-3/4 dealt layers join the draw: stall crowds,
    // grandmothers, the dealer court and the tribes were in
    // the census (populationBodies) — counted, targetable,
    // summonable — but never in this list, so they stood
    // invisible (probe, receipts/PLAYTEST-NPC-DENSITY.md).
    ...stallCrowdBodies, ...grandmotherBodies, ...courtBodies, ...tribeBodies,
  ].sort((a, b) => a.y - b.y);
  for (const body of bodies) {
    if (artInView(ctx, body.x - 128, body.y - 68, 256, 88)) drawPopulationBody(ctx, body);
  }
}

// The renderer reads the already-dealt identity. It never rerolls a
// costume or changes a citizen's role, schedule, or hitbox.
const FIGURES = Object.freeze({
  grandmother: 'people_grandma', regular: 'people_pedestrian_a', student: 'people_pedestrian_b',
  security: 'people_security', law: 'enemy_cop_street', 'pig-cop': 'enemy_pigcop_legacy',
  vendor: 'people_vendor_stall', outreach: 'people_outreach', dealer: 'people_dealer',
  connection: 'people_dealer_court', shopper: 'people_shopper', crew: 'people_construction_civil',
  courier: 'people_courier', musician: 'people_musician', conga: 'people_pedestrian_b',
  // Roles missing from this map resolve to no art, and drawPerson then paints
  // its legacy block: 10 x 24 px, a 0.31 x 0.75 m human beside a 1.5 m figure
  // (measured live with tools/sprite-live.mjs). These four bases ship all four
  // facings at _0, so they render at the spec's standard body (32 x 48).
  punk: 'people_punk', 'sex-worker': 'people_sro_resident',
  shopkeeper: 'people_chef', pharmacist: 'people_paramedic',
});
const FACING_ROWS = ['down', 'up', 'left', 'right'];
function bodyFacing(body) {
  if (FACING_ROWS.includes(body.facing)) return body.facing;
  const a = Number.isFinite(body.facing) ? body.facing : Math.atan2(body.vy || 0, body.vx || 0);
  if (!Number.isFinite(body.facing) && !body.vx && !body.vy) return 'down';
  return Math.abs(Math.cos(a)) > Math.SQRT1_2
    ? (Math.cos(a) < 0 ? 'left' : 'right') : (Math.sin(a) < 0 ? 'up' : 'down');
}

function npcSpriteKey(body) {
  const seed = String(body.id || body.name || '') + '|' + (body.type || '') + '|' + (body.role || '');
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return `npc_${String(h % 14).padStart(2, '0')}`;
}

function drawStreetFigure(ctx, body) {
  const dir = bodyFacing(body), x = Math.round(body.x - 16), y = Math.round(body.y - 38);
  // The wardrobe has clothing for the two vertical facings. The side
  // rows are bare silhouettes, so preserve their authored outfit sprites.
  if ((dir === 'down' || dir === 'up') && body.outfit?.sheetKey) {
    const sheet = getOutfitCanvas(body);
    if (sheet) {
      const h = sheet.height / FACING_ROWS.length;
      ctx.drawImage(sheet, 0, FACING_ROWS.indexOf(dir) * h, sheet.width, h, x, y, 32, 48);
      return true;
    }
  }
  const set = body.outfit?.generated?.set;
  if (set) {
    // Draw the dealt 64x96 source slice directly. A missing facing
    // never invalidates the other three as an all-or-nothing sheet would.
    const key = GeneratedArt.outfitKey(set, dir);
    if (Sprites.draw(ctx, key, x, y, 32, 48)) return true;
    if (Sprites.state(key) === 'loading') return false;
  }
  const figure = FIGURES[body.type] || FIGURES[body.role];
  if (!figure) return false;
  const key = GeneratedArt.key(figure + '_' + dir + '_0');
  return Sprites.has(key) && Sprites.draw(ctx, key, x, y, 32, 48);
}

function drawPopulationBody(ctx, body) {
  // A night-bus body is painted by the layer that authored it: the three
  // specials have their own vector plans, and the crowd layer knows its own
  // poses. Only when the layer declines (gone, unknown) does the body fall
  // through to the generic figure below.
  if (body.nightBusLayer && nightBusSeam().draw(ctx, body, { time: nightBusTime, facing: body.facing })) return;
  const color = POPULATION_COLORS[body.type] || POPULATION_COLORS[body.role] || '#77717b';
  // WO-10: the fall-down states (streetlife.js) — a body
  // that is down is drawn DOWN: lying along the ground,
  // GTA 2 knock-out flat, not standing at half height.
  // (RENDERER-SPEC §4.2: the lying body is the standard
  // body on its side, ~44px long.)
  if (body.state === 'down' || body.state === 'falling' || body.state === 'recovering') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(body.x - 20, body.y + 6, 40, 4);
    ctx.fillStyle = color;
    ctx.fillRect(body.x - 19, body.y + 1, 30, 8);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(body.x + 10, body.y + 1, 9, 8);
    if (body.state === 'falling') {
      ctx.fillStyle = 'rgba(233,39,169,0.8)';
      ctx.fillRect(body.x - 2, body.y - 12, 3, 8);
    }
    return;
  }
  if (body.state === 'kneeling') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(body.x - 13, body.y + 8, 26, 4);
    ctx.fillStyle = color;
    ctx.fillRect(body.x - 9, body.y - 8, 18, 16);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(body.x - 7, body.y - 20, 14, 12);
    return;
  }
  // RENDERER-SPEC §4.2: the standard body — authored 64x96,
  // displayed 32x48, feet line unchanged at body.y + 10.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(body.x - 13, body.y + 8, 26, 4);
  if (!drawStreetFigure(ctx, body) && !Sprites.draw(ctx, npcSpriteKey(body), Math.round(body.x - 16), Math.round(body.y - 38), 32, 48)) {
    ctx.fillStyle = '#17151f';
    ctx.fillRect(body.x - 10, body.y + 5, 9, 5);
    ctx.fillRect(body.x + 1, body.y + 5, 9, 5);
    ctx.fillStyle = '#24202a';
    ctx.fillRect(body.x - 9, body.y - 4, 8, 10);
    ctx.fillRect(body.x + 1, body.y - 4, 8, 10);
    ctx.fillStyle = '#17151f';
    ctx.fillRect(body.x - 12, body.y - 24, 24, 19);
    ctx.fillStyle = color;
    ctx.fillRect(body.x - 10, body.y - 24, 20, 17);
    ctx.fillRect(body.x - 14, body.y - 22, 4, 12);
    ctx.fillRect(body.x + 10, body.y - 22, 4, 12);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(body.x - 14, body.y - 11, 4, 4);
    ctx.fillRect(body.x + 10, body.y - 11, 4, 4);
    ctx.fillRect(body.x - 8, body.y - 38, 16, 15);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(body.x - 7, body.y - 36, 14, 12);
    ctx.fillStyle = '#24202a';
    ctx.fillRect(body.x - 8, body.y - 38, 16, 6);
  }
  // WO-10: the conga line's cardboard — a sign board on
  // the back, its text legible over the shoulder.
  if (body.signBack) {
    ctx.fillStyle = '#b08954';
    ctx.fillRect(body.x - 17, body.y - 46, 34, 15);
    ctx.strokeStyle = '#6e5327';
    ctx.strokeRect(body.x - 17, body.y - 46, 34, 15);
    ctx.fillStyle = '#2b1d08';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('KEN SIM!', body.x, body.y - 39);
    ctx.fillText('PRZ HERP!', body.x, body.y - 33);
  }
  if (body.name) label(ctx, String(body.name).toUpperCase(), body.x, body.y - (body.signBack ? 52 : 44), color);
}

function weatherView() {
  const fx = survivalEffects(weatherClient);
  return {
    mode: fx.mode,
    // 0..1 rain factor for traffic scaling — the baseline's own
    // normalization (live mm/5 clamped to [0.08, 1]; offline prior),
    // now computed off the weather client's state.
    rain: weatherClient.mode === 'LIVE' || weatherClient.mode === 'STALE'
      ? Math.max(0.08, Math.min(1, (weatherClient.rain || weatherClient.precipitation || 0) / 5))
      : weatherClient.cfg.offlineRain,
    temperature: fx.temperatureC,
    wind: fx.windKmh,
    code: weatherClient.weatherCode,
    effects: fx,
  };
}

function syncWeather() {
  updateWeather(weatherClient);
  weather = weatherView();
}
let vendorSequence = 0;
let personSequence = 0;

function random(seed) {
  let value = seed | 0;
  value = Math.imul(value ^ value >>> 16, 0x45d9f3b);
  value = Math.imul(value ^ value >>> 16, 0x45d9f3b);
  value ^= value >>> 16;
  return (value >>> 0) / 4294967296;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function moveToward(entity, target, speed, dt) {
  const dx = target.x - entity.x;
  const dy = target.y - entity.y;
  const length = Math.hypot(dx, dy);
  if (length < 0.01) return true;
  const step = Math.min(length, speed * dt);
  entity.x += dx / length * step;
  entity.y += dy / length * step;
  return length <= speed * dt + 0.01;
}

function weightedVehicle(index) {
  const total = VEHICLE_TYPES.reduce((sum, entry) => sum + entry[1], 0);
  let roll = random(index * 977 + 41) * total;
  for (const [type, weight] of VEHICLE_TYPES) {
    roll -= weight;
    if (roll <= 0) return type;
  }
  return 'car';
}

function walkable(x, y) {
  return !Map.isSolid(Math.floor(x / Map.tileSize), Math.floor(y / Map.tileSize));
}

function nearestWalkable(x, y) {
  if (walkable(x, y)) return { x, y };
  // LIVE-DEFECT fix (2026-11-23): the old search probed 8 rays
  // at 16px steps out to 96px — bodies dealt a few px from open
  // ground fell between the rays, and the fallback teleported
  // them to spawnPoints[0]. Measured: 8 of the 96 Hastings
  // dealers landed exactly on the player's spawn, stacked in a
  // pile the player spawns into. The search is now a dense
  // expanding lattice that finds the CLOSEST open ground to
  // where the body was dealt; a dealt spawn corner remains
  // only as the last resort for a point with no open ground
  // within 60 metres. The bound is
  // in metres (Map.pixelsPerMeter) so the search covers the
  // same ground whatever scale the world is compiled at.
  const maxRadius = 60 * Map.pixelsPerMeter;
  for (let radius = 4; radius <= maxRadius; radius += 4) {
    let best = null;
    let bestD = Infinity;
    // (v13 integration: walk the ring's perimeter cells
    // directly, in the same dx-then-dy order the old full-
    // square scan visited them, so the winner is identical —
    // the old scan visited (2r/4+1)^2 cells per ring to test
    // the ~8r/4 on the ring, which at the life-size frame's
    // 1,920px bound made a no-open-ground search ~37M probes:
    // measured at 94% of all CPU in the loop harness, where
    // snapServiceBase's off-world re-base targets exhausted
    // it several times a second. Same candidates, same
    // closest winner, ~40x less work.)
    const test = (dx, dy) => {
      const cx = x + dx;
      const cy = y + dy;
      if (walkable(cx, cy)) {
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = { x: cx, y: cy }; }
      }
    };
    for (let dx = -radius; dx <= radius; dx += 4) {
      if (Math.abs(dx) === radius) {
        for (let dy = -radius; dy <= radius; dy += 4) test(dx, dy);
      } else {
        test(dx, -radius);
        test(dx, radius);
      }
    }
    if (best) return best;
  }
  // Last resort (LIVE-DEFECT, 2026-11-23): never the player's
  // own spawn by default — that default IS the pile-up. Take
  // the nearest dealt spawn corner to the point instead (the
  // spawn corners are verified sidewalk), so the rare body
  // dealt over ground with nothing open within 60 m — e.g.
  // territory the world compiler has not dealt yet — lands
  // spread across the corners, not stacked on the player.
  const corners = [...Map.spawnPoints].sort(
    (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y),
  );
  for (const corner of corners) if (walkable(corner.x, corner.y)) return { x: corner.x, y: corner.y };
  return Map.spawnPoints[0];
}

// Service vehicles base on open street (LIVE-DEFECT fix,
// 2026-11-23). Their dealt bases were raw spawn-relative
// offsets, and 6 of the 8 landed inside building geometry —
// and since the patrol line is the base's y, those vehicles
// drove their whole shift along a line through the block. A
// base now snaps to the nearest avenue's lane and walks the
// lane to open ground (road bands carry solid blobs of their
// own, so the lane alone is not proof enough).
function snapServiceBase(point) {
  let street = null;
  for (const candidate of Map.streets) {
    if (!street || Math.abs(point.y - candidate.centerY) < Math.abs(point.y - street.centerY)) street = candidate;
  }
  const side = point.y >= street.centerY ? 18 : -18;
  for (const laneY of [street.centerY + side, street.centerY - side]) {
    for (const dx of [0, -24, 24, -48, 48, -96, 96, -192, 192, -384, 384, -768, 768]) {
      const x = point.x + dx;
      if (walkable(x, laneY)) return { x, y: laneY };
    }
  }
  return nearestWalkable(point.x, point.y);
}

// --- WO-18: PARKED RIDES, THE WAY THE BLOCK PARKS THEM --------
// The roster used to stand in ONE straight row west of spawn —
// every ride on the same baseline, 40px apart, colours cycling
// in roster order: a sprite sheet, not a street (Zack, playing
// the shipped game: "lined up like a fucking sprite sheet").
// Now placement is DEALT onto block frontages — the sidewalk
// lines where things actually get locked up — under rules that
// make a row impossible by construction:
//   · anchors are block-edge points ≥170px apart, so no two
//     clusters can ever read as one line;
//   · an anchor holds ONE ride, or TWO locked to the same
//     frontage — never three;
//   · a pair never shares a pose family or a colour;
//   · no two rides within 130px share a colour (the colour is
//     dealt from a shuffled bag with the neighbourhood excluded);
//   · every ride leans at its own dealt angle off the frontage.
// Pose family mirrors the draw branches in v1.js's glyph
// renderer, so "pose" here is the pose on the glass.
export function ridePoseFamily(id) {
  if (id === 'bicycle' || id.startsWith('vendor-bike')) return 'bike';
  if (id.includes('wheelchair') || id.includes('scooter')) return 'chair';
  if (id.includes('skate') || id === 'rollerblades' || id === 'crutches') return 'board';
  return 'generic';
}

// Candidate lock-up points: along each block's edges, inset to
// the building line. North/south edges run along the avenues
// (base angle 0); east/west edges along the cross streets (π/2).
export function rideParkingAnchors() {
  const anchors = [];
  const anchorInsetPx = 1.5 * Map.pixelsPerMeter;
  for (const block of Map.blocks) {
    if (block.width < 120 || block.height < 120) continue;
    for (const frac of [0.28, 0.55, 0.82]) {
      anchors.push({ x: block.x + block.width * frac, y: block.y + anchorInsetPx, baseAngle: 0, along: 'x' });
      anchors.push({ x: block.x + block.width * frac, y: block.y + block.height - anchorInsetPx, baseAngle: 0, along: 'x' });
    }
    anchors.push({ x: block.x + anchorInsetPx, y: block.y + block.height * 0.5, baseAngle: Math.PI / 2, along: 'y' });
    anchors.push({ x: block.x + block.width - anchorInsetPx, y: block.y + block.height * 0.5, baseAngle: Math.PI / 2, along: 'y' });
  }
  return anchors;
}

// A point can sit on a walkable tile yet inside a footprint
// polygon's sliver (the collision grid is coarser than the
// outline). A parked ride must clear the outline itself.
function insideFootprint(x, y) {
  for (const building of Map.buildings) {
    const b = building.bounds;
    if (x < b.x || x > b.x + b.width || y < b.y || y > b.y + b.height) continue;
    let inside = false;
    const pts = building.points;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) return true;
  }
  return false;
}

function parkingSpot(x, y) {
  const first = nearestWalkable(x, y);
  if (!insideFootprint(first.x, first.y)) return first;

  // The nearest walkable point can still sit in a footprint
  // sliver. Search outward from the requested point, rather
  // than ever falling back to that unchecked point. The first
  // search radius is the pre-rescale ring cap stated in metres
  // (16 m); if the surrounding footprint exhausts it, widen to
  // the same 60 m bound nearestWalkable uses for open ground.
  const ringCapPx = 16 * Map.pixelsPerMeter;
  const widenedCapPx = 60 * Map.pixelsPerMeter;
  const stepPx = 4;
  const searchRings = (fromRadiusPx, toRadiusPx) => {
    for (let radius = fromRadiusPx; radius <= toRadiusPx; radius += stepPx) {
      let best = null;
      let bestDistanceSq = Infinity;
      const test = (dx, dy) => {
        const candidate = { x: x + dx, y: y + dy };
        if (!walkable(candidate.x, candidate.y) || insideFootprint(candidate.x, candidate.y)) return;
        const distanceSq = dx * dx + dy * dy;
        if (distanceSq < bestDistanceSq) {
          bestDistanceSq = distanceSq;
          best = candidate;
        }
      };
      for (let dx = -radius; dx <= radius; dx += stepPx) {
        if (Math.abs(dx) === radius) {
          for (let dy = -radius; dy <= radius; dy += stepPx) test(dx, dy);
        } else {
          test(dx, -radius);
          test(dx, radius);
        }
      }
      if (best) return best;
    }
    return null;
  };
  const firstPass = searchRings(stepPx, ringCapPx);
  if (firstPass) return firstPass;
  const widened = searchRings(ringCapPx + stepPx, widenedCapPx);
  if (widened) return widened;

  // Spawn corners are the verified-sidewalk last resort used
  // by nearestWalkable, but they too must pass the footprint
  // check before one can be returned here.
  const corners = [...Map.spawnPoints].sort(
    (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y),
  );
  for (const corner of corners) {
    if (walkable(corner.x, corner.y) && !insideFootprint(corner.x, corner.y)) {
      return { x: corner.x, y: corner.y };
    }
  }
  throw new Error('parkingSpot: no footprint-free walkable point found');
}

export function planRideParking(specs = RIDE_SPECS) {
  let dealStep = 0;
  const deal = () => random(9182 + (dealStep += 1) * 131);
  // Deterministic shuffle of the anchor candidates, then a
  // greedy pick under the separation rule — the picked set is
  // the dealt geography, same every boot.
  const candidates = rideParkingAnchors()
    .map((anchor, index) => ({ anchor, key: random(5511 + index * 77) }))
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.anchor);
  const picked = [];
  for (const anchor of candidates) {
    if (picked.length >= specs.length + 4) break;
    if (picked.every((other) => Math.hypot(other.x - anchor.x, other.y - anchor.y) >= 170)) picked.push(anchor);
  }
  // Colour bag: dealt without replacement, reshuffled when out.
  let bag = [];
  const dealColor = (forbidden) => {
    for (let attempt = 0; attempt < 14; attempt += 1) {
      if (!bag.length) {
        bag = COLORS.map((color, index) => ({ color, key: random(3311 + index * 41 + attempt * 977 + picked.length) }))
          .sort((a, b) => a.key - b.key).map((entry) => entry.color);
      }
      const color = bag.pop();
      if (!forbidden.has(color)) return color;
      bag.unshift(color); // wrong colour for this spot: back to the bottom of the bag
    }
    return COLORS.find((color) => !forbidden.has(color)) || COLORS[0];
  };
  const placed = [];
  const remaining = specs.map(([id, name, speed]) => ({ id, name, speed, pose: ridePoseFamily(id) }));
  const placeAt = (anchor, spec, slot) => {
    const alongJitter = (deal() - 0.5) * 30;
    const lean = (deal() - 0.5) * 0.6;
    let x = anchor.x + (anchor.along === 'x' ? alongJitter : 0);
    let y = anchor.y + (anchor.along === 'y' ? alongJitter : 0);
    let angle = anchor.baseAngle + lean;
    if (slot === 2) {
      // The second ride on a frontage locks across the rack from
      // the first: stepped along, pushed to the other side of
      // the line, and leaned the other way by construction
      // (≥0.55 rad from its partner, whatever the deal gave).
      const first = placed[placed.length - 1];
      x += anchor.along === 'x' ? 14 : 9;
      y += anchor.along === 'y' ? 14 : 9;
      const away = deal() < 0.5 ? -1 : 1;
      angle = first.angle + away * (0.55 + deal() * 0.4);
    }
    const spot = parkingSpot(x, y);
    const forbidden = new Set();
    for (const other of placed) {
      if (Math.hypot(other.x - spot.x, other.y - spot.y) <= 130) forbidden.add(other.color);
    }
    placed.push({
      id: spec.id, name: spec.name, speed: spec.speed, pose: spec.pose,
      color: dealColor(forbidden), x: spot.x, y: spot.y, angle,
      anchor: { x: anchor.x, y: anchor.y },
    });
  };
  for (const anchor of picked) {
    if (!remaining.length) break;
    placeAt(anchor, remaining.shift(), 1);
    // A pair only when the deal asks AND a remaining ride can
    // stand there without matching the first's pose — if none
    // can, the anchor stays a single, honestly.
    if (remaining.length > 1 && deal() < 0.55) {
      const first = placed[placed.length - 1];
      const partnerIndex = remaining.findIndex((spec) => spec.pose !== first.pose);
      if (partnerIndex >= 0) placeAt(anchor, remaining.splice(partnerIndex, 1)[0], 2);
    }
  }
  // Capacity guard: the separation pick always yields at least
  // specs.length anchors on this map; if a future map shrank,
  // leftover rides fall back to their own anchors rather than
  // ever re-forming a row.
  for (const spec of remaining) {
    const corner = Map.spawnPoints[placed.length % Map.spawnPoints.length];
    placeAt({ x: corner.x + 26, y: corner.y + 18, baseAngle: 0, along: 'x' }, spec, 1);
  }
  return placed;
}

function init(entityContext) {
  context = entityContext;
  const spawn = Map.spawnPoints[0];
  const hastings = Map.namedRoads.hastings;
  rides = planRideParking();
  // Bases and start points snap to open street (snapServiceBase):
  // the raw offsets put 6 of these 8 inside building geometry.
  const policeBase = snapServiceBase({ x: spawn.x - 450, y: spawn.y - 40 });
  const medicalBase = snapServiceBase({ x: spawn.x - 600, y: spawn.y + 120 });
  const fireBase = snapServiceBase({ x: spawn.x - 750, y: spawn.y + 160 });
  const garbageBase = snapServiceBase({ x: spawn.x + 700, y: spawn.y - 40 });
  const engineeringBase = snapServiceBase({ x: spawn.x + 900, y: spawn.y - 40 });
  const sweeperBase = snapServiceBase({ x: spawn.x + 1100, y: spawn.y - 40 });
  const pig7Start = snapServiceBase({ x: policeBase.x - 60, y: policeBase.y + 25 });
  const pigSashayStart = snapServiceBase({ x: policeBase.x - 120, y: policeBase.y + 50 });
  serviceVehicles = [
    { type: 'police', name: 'PIGGY 6UP', x: policeBase.x, y: policeBase.y, base: policeBase, state: 'patrol', timer: 0, cooldown: 0, speed: serviceSpeedPx('police'), direction: 1 },
    { type: 'police', name: 'PIGGY 7UP', x: pig7Start.x, y: pig7Start.y, base: policeBase, state: 'patrol', timer: 0, cooldown: 0, speed: serviceSpeedPx('police'), direction: 1 },
    { type: 'police', name: 'PIGGY SASHAY', x: pigSashayStart.x, y: pigSashayStart.y, base: policeBase, state: 'patrol', timer: 0, cooldown: 0, speed: serviceSpeedPx('police'), direction: 1 },
    { type: 'ambulance', name: 'AMBULANCE', x: medicalBase.x, y: medicalBase.y, base: medicalBase, state: 'return', timer: 0, cooldown: 0, speed: serviceSpeedPx('ambulance'), direction: 1 },
    { type: 'fire', name: 'FIRE TRUCK', x: fireBase.x, y: fireBase.y, base: fireBase, state: 'return', timer: 5, cooldown: 0, speed: serviceSpeedPx('fire'), direction: 1 },
    { type: 'garbage', name: 'CITY GARBAGE', x: garbageBase.x, y: garbageBase.y, base: garbageBase, state: 'patrol', timer: 0, cooldown: 0, speed: serviceSpeedPx('garbage'), direction: 1 },
    { type: 'engineering', name: 'WHITE CITY ENGINEERING', x: engineeringBase.x, y: engineeringBase.y, base: engineeringBase, state: 'patrol', timer: 0, cooldown: 0, speed: serviceSpeedPx('engineering'), direction: 1 },
    { type: 'sweeper', name: 'STREET SWEEPER', x: sweeperBase.x, y: sweeperBase.y, base: sweeperBase, state: 'patrol', timer: 0, cooldown: 0, speed: serviceSpeedPx('sweeper'), direction: 1 },
  ];
  // The deal and the loop stay on the vehicle's own street
  // (F-02 fix, 2026-11-24): cars used to be dealt across and
  // wrapped around the whole WORLD frame (Map.width/height),
  // but the dealt avenues span only the slice (x from
  // SLICE_WEST — ~86k of the 220k frame) and the cross streets
  // only its south stretch (~55k of 181k), so most of every
  // car's loop ran through open territory where no street is
  // dealt. On the Hastings band a standing body could go
  // whole sessions with no car within kilometres (playtest
  // wave 2: zero contact at five band spots across hours
  // 7-12; the headless mirror's nearest car was 8,028px
  // away). The bus deck got this exact fix in map.js — its
  // routes enter and leave at the dealt network's own edges,
  // not the world frame's. Cars now deal and wrap on their
  // own road's extent, 150px past its ends (the old margin).
  traffic = Array.from({ length: 240 }, (_, index) => {
    const horizontal = index % 4 !== 0;
    const road = horizontal ? Map.streets[index % Map.streets.length] : Map.crossStreets[index % Map.crossStreets.length];
    const type = weightedVehicle(index + 1);
    const direction = index % 2 ? 1 : -1;
    const half = (horizontal ? road.height : road.width) / 2;
    const size = vehicleSize(type);
    const bike = BIKE_TYPES.includes(type);
    // Right-hand traffic: each direction keeps its own half of the
    // carriageway (eastbound rides south of the centreline,
    // southbound rides west). Two-wheelers ride the curb bike lane:
    // its centreline is 0.75 m off the curb — the centre of the
    // 1.5 m green band map.js paints, so the sim and the paint
    // share one cross-section. The update loop LOCKS the lateral
    // axis to this line every frame (no drift).
    const lane = bike ? Math.max(12, half - 0.75 * TRAFFIC_PX_PER_M) : Math.max(12, half * 0.35);
    const laneOffset = (horizontal ? direction : -direction) * lane;
    // Never deal a body mid-intersection: a spawn inside a crossing
    // box (plus half its own length and a 10 px stand-off) is pushed
    // past the box's far edge. Bands are dealt in ascending order,
    // so one pass clears every crossing on the road.
    const pad = size.lengthPx / 2 + 10;
    let x;
    let y;
    if (horizontal) {
      x = road.x + random(index * 31 + 7) * road.width;
      for (const cross of Map.crossStreets) {
        if (x > cross.x - pad && x < cross.x + cross.width + pad) x = cross.x + cross.width + pad;
      }
      y = road.centerY + laneOffset;
    } else {
      y = road.y + random(index * 37 + 9) * road.height;
      for (const avenue of Map.streets) {
        if (y > avenue.y - pad && y < avenue.y + avenue.height + pad) y = avenue.y + avenue.height + pad;
      }
      x = road.centerX + laneOffset;
    }
    return {
      id: `traffic-${index}`,
      type,
      road,
      horizontal,
      laneOffset,
      x,
      y,
      direction,
      baseSpeed: trafficSpeedPx(road, index * 43 + 11) * (TYPE_SPEED_FACTOR[type] || 1),
      ...size,
      active: true,
      state: 'cruise',
      timer: 0,
      cooldown: 0,
      angle: 0,
    };
  });
  people = [];
  const hastingsY = hastings.centerY;
  for (let index = 0; index < 260; index += 1) {
    const role = index % 9 === 0 ? 'vendor' : 'neighbor';
    // The band runs on Hastings' own extent — the F-02 shape.
    // The deal used to span the whole WORLD frame (Map.width),
    // but the dealt avenue network spans only the slice, so
    // most of the band stood west of it, on ground the world
    // compiler has not dealt (probe, receipts/PLAYTEST-NPC-DENSITY.md:
    // 96 of 202 legacy people stood outside the slice).
    const x = hastings.x + random(index * 53 + 17) * hastings.width;
    const y = hastingsY + (index % 2 ? -48 : 48) + (random(index * 67 + 19) - 0.5) * 28;
    addPerson(role, x, y, index);
  }
  for (const [placeIndex, place] of Map.places.entries()) {
    if (place.kind !== 'convenience') continue;
    for (let index = 0; index < 2; index += 1) addPerson(index === 0 ? 'neighbor' : 'vendor', place.x + index * 22 - 10, place.y + 18, personSequence + placeIndex * 7 + index);
  }
  for (let index = 0; index < 160; index += 1) {
    const role = PEOPLE_ROLES[index % PEOPLE_ROLES.length];
    // The scatter batch gets the same treatment: dealt onto
    // the street network's own ground — avenues and cross
    // streets in the traffic deal's own rotation, standing in
    // each road's edge band — never scattered across the open
    // frame, where most of the batch stood on undealt ground
    // (the roster's only pig-cops and sex-workers among them:
    // 1 of 4 pig-cops stood inside the slice).
    const horizontal = index % 4 !== 0;
    const road = horizontal
      ? Map.streets[index % Map.streets.length]
      : Map.crossStreets[index % Map.crossStreets.length];
    const side = index % 2 ? -1 : 1;
    const x = horizontal
      ? road.x + random(index * 73 + 23) * road.width
      : road.centerX + side * (48 + random(index * 73 + 23) * 28);
    const y = horizontal
      ? road.centerY + side * (48 + random(index * 79 + 29) * 28)
      : road.y + random(index * 79 + 29) * road.height;
    addPerson(role, x, y, personSequence);
  }
  updateClock();
  syncWeather();
}

// Two bodies dealt into the same solid footprint (the
// convenience-store pairs: both spots inside the store's own
// ground) used to snap to the same open edge point and stand
// inside each other, 2px apart. A dealt body settles on open
// ground that is not already somebody's spot.
function settleUncrowded(point) {
  const crowded = (cx, cy) => people.some((other) => Math.hypot(other.x - cx, other.y - cy) < 14);
  if (!crowded(point.x, point.y)) return point;
  const maxRadius = 16 * Map.pixelsPerMeter;
  for (let radius = 8; radius <= maxRadius; radius += 8) {
    for (let dx = -radius; dx <= radius; dx += 8) {
      for (let dy = -radius; dy <= radius; dy += 8) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
        const cx = point.x + dx;
        const cy = point.y + dy;
        if (walkable(cx, cy) && !crowded(cx, cy)) return { x: cx, y: cy };
      }
    }
  }
  return point;
}

function addPerson(role, x, y, seed) {
  const point = settleUncrowded(nearestWalkable(x, y));
  const id = `person-${personSequence++}`;
  people.push({
    id, role, x: point.x, y: point.y, homeX: point.x, homeY: point.y,
    color: COLORS[seed % COLORS.length], speed: 12 + random(seed * 83 + 5) * 22,
    direction: random(seed * 89 + 7) * Math.PI * 2, phase: random(seed * 97 + 13) * 10,
    offer: null, offerCooldown: random(seed * 101 + 17) * 10,
    name: role === 'pig-cop' ? 'PIGGY PATROL' : role.replaceAll('-', ' ').toUpperCase(),
  });
}

function updateClock() {
  const now = vancouverNow();
  clock.hour = now.hour;
  clock.hourFloat = now.hourFloat;
  clock.minute = now.minute;
  clock.weekday = new Date(Date.UTC(now.year, now.month - 1, now.day)).getUTCDay();
  clock.text = now.text;
  // The baseline's rush windows, now fed by weather.js's hourFloat.
  clock.rush = (now.hourFloat >= 7 && now.hourFloat < 9.5) || (now.hourFloat >= 15 && now.hourFloat < 18.5);
  if (context?.game) context.game.hour = now.hourFloat;
}

function update(dt, state) {
  clockTimer -= dt;
  if (clockTimer <= 0) {
    clockTimer = 1;
    updateClock();
  }
  // weather.js throttles itself by its refreshMs dial (10-min floor).
  syncWeather();
  // The night-bus chain: count arrivals from the live transit feed, deal who
  // comes off, step the encounters, then deal everyone else at the stop.
  // Bodies are re-derived every step, so the census and the draw see one set.
  nightBusTime += dt;
  nightBusBodies = nightBusSeam().step({
    dtMs: dt * 1000,
    nowMs: Date.now(),
    day: context?.game?.day || 1,
    hour: clock.hour,
    minuteOfDay: clock.hour * 60 + clock.minute,
    weekday: clock.weekday,
    weather: weather.effects,
    player: Player,
    view: Map.camera,
  }).bodies();
  updatePopulation();
  updateTraffic(dt, state);
  updateServices(dt, state);
  updatePeople(dt, state);
}

function updateTraffic(dt, state) {
  cyberWarningCooldown = Math.max(0, cyberWarningCooldown - dt);
  const activeCount = Math.min(traffic.length, Math.round((clock.rush ? 210 : (clock.hour < 6 || clock.hour > 22 ? 90 : 160)) * (1 + weather.rain * 0.25)));
  const speedScale = (clock.rush ? 0.42 : 0.85) * (1 - weather.rain * 0.3);
  for (const [index, vehicle] of traffic.entries()) {
    vehicle.active = index < activeCount;
    if (!vehicle.active) continue;
    vehicle.cooldown = Math.max(0, vehicle.cooldown - dt);
    // Lane lock: the lateral axis is pinned to the dealt lane
    // centreline every frame — right-hand side of the direction of
    // travel, bikes on the curb lane. Nothing drifts across lanes.
    // (The cybertruck's deliberate swerve is the one exception; its
    // cruise eases back onto its own lane line.)
    if (vehicle.type !== 'cybertruck') {
      if (vehicle.horizontal) vehicle.y = vehicle.road.centerY + vehicle.laneOffset;
      else vehicle.x = vehicle.road.centerX + vehicle.laneOffset;
    }
    if (vehicle.type === 'cybertruck') {
      updateCybertruck(vehicle, dt, state, speedScale);
      continue;
    }
    const speed = vehicle.baseSpeed * speedScale;
    if (vehicle.horizontal) {
      vehicle.x += vehicle.direction * speed * dt;
      if (vehicle.x < vehicle.road.x - 150) vehicle.x = vehicle.road.x + vehicle.road.width + 150;
      if (vehicle.x > vehicle.road.x + vehicle.road.width + 150) vehicle.x = vehicle.road.x - 150;
    } else {
      vehicle.y += vehicle.direction * speed * dt;
      if (vehicle.y < vehicle.road.y - 150) vehicle.y = vehicle.road.y + vehicle.road.height + 150;
      if (vehicle.y > vehicle.road.y + vehicle.road.height + 150) vehicle.y = vehicle.road.y - 150;
    }
    if (vehicle.cooldown <= 0) {
      // The run-over (Zack's ruling, 2026-11-23): a moving car
      // whose body reaches the player's body connects at full
      // weight. S6a / Lane C Unit 3: the damage funnel carries
      // its cause — traffic names this one for the stain.
      const along = vehicle.horizontal ? Player.x - vehicle.x : Player.y - vehicle.y;
      const cross = vehicle.horizontal ? Player.y - vehicle.y : Player.x - vehicle.x;
      const overlap = Math.abs(along) < vehicle.lengthPx / 2 + CAR_TUNING.playerHalfWidth
        && Math.abs(cross) < vehicle.widthPx / 2 + CAR_TUNING.playerHalfHeight;
      if (overlap) {
        vehicle.cooldown = CAR_TUNING.hitCooldownS;
        context.damage(CAR_TUNING.hitDamage, `${vehicleName(vehicle.type)} ran you over. Health -${CAR_TUNING.hitDamage}.`, 'traffic');
      } else if (distance(vehicle, Player) < 22 && Math.abs(cross) > vehicle.widthPx / 2 + CAR_TUNING.playerHalfHeight) {
        // A graze is a pass BESIDE the body. Head-on, the clip's
        // centre-distance reach fires a frame before the rects
        // meet and its cooldown would eat the run-over — so a
        // vehicle on a collision line never clips, it connects.
        vehicle.cooldown = CAR_TUNING.hitCooldownS;
        context.damage(CAR_TUNING.clipDamage, `${vehicleName(vehicle.type)} clipped your personal space. Health -${CAR_TUNING.clipDamage}.`, 'traffic');
      }
    }
  }
  // Car-following, per lane: leader first, every follower keeps a
  // speed-scaled headway (half both bodies + 24 px + 0.5 s of its
  // own speed) behind the vehicle ahead — no overlap stacking, no
  // rear-end teleport. A wrap-around neighbour sits a whole road
  // away (gap >= 0 test), so the clamp never fires across the seam.
  for (const arr of laneBuckets.values()) arr.length = 0;
  for (const vehicle of traffic) {
    if (!vehicle.active || vehicle.type === 'cybertruck') continue;
    const key = `${vehicle.horizontal ? 'h' : 'v'}|${vehicle.road.name}|${vehicle.direction}`;
    let arr = laneBuckets.get(key);
    if (!arr) { arr = []; laneBuckets.set(key, arr); }
    arr.push(vehicle);
  }
  for (const arr of laneBuckets.values()) {
    if (arr.length < 2) continue;
    const horizontal = arr[0].horizontal;
    const direction = arr[0].direction;
    arr.sort((a, b) => (horizontal ? b.x - a.x : b.y - a.y) * direction);
    for (let i = 1; i < arr.length; i += 1) {
      const leader = arr[i - 1];
      const follower = arr[i];
      const gap = direction * (horizontal ? leader.x - follower.x : leader.y - follower.y);
      const minGap = (leader.lengthPx + follower.lengthPx) / 2 + 24 + follower.baseSpeed * speedScale * 0.5;
      if (gap >= 0 && gap < minGap) {
        const push = minGap - gap;
        if (horizontal) follower.x -= direction * push;
        else follower.y -= direction * push;
      }
    }
  }
}

function updateCybertruck(vehicle, dt, state, speedScale) {
  vehicle.timer -= dt;
  if (vehicle.state === 'telegraph') {
    if (vehicle.timer <= 0) {
      vehicle.state = 'swerve';
      vehicle.timer = 1.5;
    }
    return;
  }
  if (vehicle.state === 'swerve') {
    const target = nearestPerson(vehicle) || Player;
    // The chase stops at building faces (LIVE-DEFECT fix,
    // 2026-11-23): a step that would land inside solid geometry
    // is refused — the truck mounts sidewalks after people, it
    // does not drive through buildings. A truck already inside
    // solid ground (a pre-fix swerve could leave it there) may
    // still move, so it can get out.
    const fromX = vehicle.x;
    const fromY = vehicle.y;
    const fromSolid = !walkable(fromX, fromY);
    moveToward(vehicle, target, 170 * speedScale, dt);
    if (!fromSolid && !walkable(vehicle.x, vehicle.y)) {
      vehicle.x = fromX;
      vehicle.y = fromY;
    }
    if (distance(vehicle, target) < 20 && vehicle.cooldown <= 0) {
      vehicle.cooldown = 4;
      // The swerve connects with whoever it aimed at — the
      // damage bills only when that body is the player's.
      // (Defect found by the spawn & traffic proofs, 2026-11-23:
      // the truck swerved at pedestrians anywhere on the block
      // and the player paid the 12 from across the map — the
      // phantom hits the sessions measured at spawn.)
      if (target === Player) {
        context.damage(12, 'Reckless Cybertruck swerve. Health -12. Its driver calls it innovation.', 'traffic');
      }
    }
    if (vehicle.timer <= 0) {
      vehicle.state = 'cruise';
      // A rest after every swerve (LIVE-DEFECT fix, 2026-11-23):
      // without it a truck beside a crowd re-telegraphs the
      // frame its swerve ends and orbits the same bodies
      // forever — before the fix, trucks spent 55% of their
      // active time telegraphing or swerving.
      vehicle.timer = 3;
    }
    return;
  }
  const target = nearestPerson(vehicle);
  if (target && vehicle.timer <= 0 && distance(vehicle, target) < 240) {
    vehicle.state = 'telegraph';
    vehicle.timer = 0.65;
    if (target === Player && cyberWarningCooldown <= 0) {
      cyberWarningCooldown = CYBER_WARNING_COOLDOWN_S;
      context.notify('CYBERTRUCK SWERVING — MOVE, YOU BEAUTIFUL IDIOT.');
    }
    return;
  }
  // Cruise rejoins the dealt lane (LIVE-DEFECT fix, 2026-11-23):
  // ease the cross-axis back onto the lane line the truck was
  // dealt on, drive its axis, and wrap at its street's edges
  // like the rest of traffic (F-02 fix, 2026-11-24: the wrap
  // rides the dealt road's extent, not the world frame's).
  // Before this, a post-swerve truck kept
  // whatever line the chase left it on — through buildings,
  // and off the east edge of the world for good (measured at
  // x 24,781 and x 28,926 in a 21,494-wide world).
  const step = vehicle.baseSpeed * speedScale * dt;
  if (vehicle.horizontal) {
    vehicle.x += vehicle.direction * step;
    const laneY = vehicle.road.centerY + (vehicle.laneOffset || 0);
    // Off the road band entirely, the truck cuts back at
    // return speed; on its street it aligns gently.
    const easeRate = Math.abs(vehicle.y - vehicle.road.centerY) > vehicle.road.height / 2 ? 90 : 40;
    vehicle.y += Math.max(-easeRate * dt, Math.min(easeRate * dt, laneY - vehicle.y));
    if (vehicle.x < vehicle.road.x - 150) vehicle.x = vehicle.road.x + vehicle.road.width + 150;
    if (vehicle.x > vehicle.road.x + vehicle.road.width + 150) vehicle.x = vehicle.road.x - 150;
  } else {
    vehicle.y += vehicle.direction * step;
    const laneX = vehicle.road.centerX + (vehicle.laneOffset || 0);
    const easeRate = Math.abs(vehicle.x - vehicle.road.centerX) > vehicle.road.width / 2 ? 90 : 40;
    vehicle.x += Math.max(-easeRate * dt, Math.min(easeRate * dt, laneX - vehicle.x));
    if (vehicle.y < vehicle.road.y - 150) vehicle.y = vehicle.road.y + vehicle.road.height + 150;
    if (vehicle.y > vehicle.road.y + vehicle.road.height + 150) vehicle.y = vehicle.road.y - 150;
  }
}

function nearestPerson(vehicle) {
  let target = distance(vehicle, Player) < 260 ? Player : null;
  let nearest = target ? distance(vehicle, Player) : 260;
  for (const person of people) {
    const current = distance(vehicle, person);
    if (current < nearest) {
      nearest = current;
      target = person;
    }
  }
  return target;
}

function updateServices(dt, state) {
  state.merchCooldown = Math.max(0, state.merchCooldown - dt);
  for (const vehicle of serviceVehicles) {
    vehicle.cooldown = Math.max(0, vehicle.cooldown - dt);
    vehicle.timer -= dt;
    if (vehicle.type === 'police') updatePolice(vehicle, dt, state);
    else if (vehicle.type === 'ambulance' || vehicle.type === 'fire') updateMedical(vehicle, dt, state);
    else updateCityTruck(vehicle, dt, state);
  }
}

function updatePolice(vehicle, dt, state) {
  // WO-006 blend: the LAW band's floor, speed scale and
  // aggro radius compose with moment-to-moment suspicion.
  // No governor → the identity blend, shipped behaviour.
  const effSuspicion = Math.max(state.suspicion, patrolPressureNow.suspicionFloor);
  if (effSuspicion > 60) {
    vehicle.state = 'pack';
    moveToward(vehicle, Player, vehicle.speed * patrolPressureNow.patrolSpeedScale, dt);
    if (distance(vehicle, Player) < 28) {
      context.changeCash(-Math.min(15, context.getState().cash));
      state.suspicion = 0;
      Player.x = vehicle.base.x;
      Player.y = vehicle.base.y;
      // S6a / Lane B Unit 5.7: arrest confiscates product —
      // every held bag and good leaves through the dealing
      // ledger's takers' hooks, so the loss is receipted,
      // not silent.
      const dealing = context?.game?.dealing;
      if (dealing) {
        for (const bag of dealing.getHoldings().bags) dealing.loseBag(bag.id, 'arrest-confiscation');
        for (const [itemId, qty] of Object.entries(dealing.getHoldings().goods)) {
          dealing.loseGoods(itemId, qty, 'arrest-confiscation');
        }
      }
      context.gameJournal('Piggy Patrol took you to the fantasy holding cell. $15 processing fee.');
      context.notify('PIGGY PATROL TOOK YOU TO JAIL. Fishnets were immaculate.');
    }
    return;
  }
  if (effSuspicion > 10) {
    if (distance(vehicle, Player) > patrolPressureNow.aggroRadiusPx) moveToward(vehicle, Player, vehicle.speed * 0.65 * patrolPressureNow.patrolSpeedScale, dt);
    else vehicle.state = 'observe';
    return;
  }
  vehicle.state = 'patrol';
  patrol(vehicle, dt, 0.65 * patrolPressureNow.patrolSpeedScale);
}

function updateMedical(vehicle, dt, state) {
  const needsHelp = Player.stats.health < 45 || state.downed;
  if (vehicle.state === 'medical') {
    if (vehicle.timer <= 0) {
      Player.stats.health = Math.max(Player.stats.health, 70);
      state.downed = false;
      context.changeCash(-Math.min(5, context.getState().cash));
      vehicle.state = 'return';
      context.notify(`${vehicle.name}: medical complete. Back into traffic.`);
    }
    return;
  }
  if (needsHelp) {
    vehicle.state = 'responding';
    if (moveToward(vehicle, Player, vehicle.speed, dt) || distance(vehicle, Player) < 34) {
      vehicle.state = 'medical';
      vehicle.timer = vehicle.type === 'fire' ? 1.8 : 3;
      context.notify(`${vehicle.name} is providing fictional roadside assistance.`);
    }
    return;
  }
  if (vehicle.state === 'jackknife') {
    vehicle.angle = Math.PI / 2;
    if (vehicle.timer <= 0) {
      // The gag ends (LIVE-DEFECT fix, 2026-11-23): the expiry
      // check used to sit ABOVE this state, so the frame the
      // jackknife timer ran out it re-triggered itself —
      // banner every 2.2 s, truck sideways forever, never
      // returning to duty (measured: ~79 banners in 180 s, the
      // whole non-cybertruck share of the notice slot). Now it
      // un-jackknifes and stays quiet for a long stretch.
      vehicle.state = 'return';
      vehicle.angle = 0;
      vehicle.timer = 45;
    }
    return;
  }
  vehicle.angle = 0;
  if (vehicle.type === 'fire' && vehicle.timer <= 0) {
    vehicle.state = 'jackknife';
    vehicle.timer = 2.2;
    // A sight gag is announced only to someone who can see it.
    if (distance(vehicle, Player) < 900) {
      context.notify('FIRE TRUCK JACKKNIFED ACROSS TRAFFIC. It returns to base theatrically.');
    }
    return;
  }
  if (moveToward(vehicle, vehicle.base, vehicle.speed * 0.85, dt)) {
    // (v13 integration: the far-side target is clamped into
    // the world. Unclamped, at the life-size frame the
    // ±0.65-width jump from a near-edge base lands up to
    // ~143,000px off the map; snapServiceBase's fallback
    // then returned a spawn corner beside the vehicle, so
    // it "arrived" within frames and re-snapped — each cycle
    // burning a full nearestWalkable exhaustion. The intent
    // is unchanged: base on the far side of the map.)
    const targetX = vehicle.base.x + (vehicle.base.x < Map.width / 2 ? Map.width * 0.65 : -Map.width * 0.65);
    vehicle.base = snapServiceBase({ x: Math.max(64, Math.min(Map.width - 64, targetX)), y: vehicle.base.y });
    if (vehicle.type === 'fire') vehicle.timer = 8;
  }
}

function updateCityTruck(vehicle, dt, state) {
  patrol(vehicle, dt, 0.55);
  const inventory = context.getState().inventory;
  if (distance(vehicle, Player) < 28 && state.merchCooldown <= 0) {
    const item = ['phone', 'soup', 'ditch_share'].find(id => inventory[id] > 0);
    if (item) {
      inventory[item] -= 1;
      state.merchCooldown = 15;
      context.notify(`${vehicle.name} confiscated one ${item.replaceAll('_', ' ')}. Municipal convenience.`);
      AudioSFX.play('warning');
    }
  }
}

function patrol(vehicle, dt, scale) {
  vehicle.x += vehicle.direction * vehicle.speed * scale * dt;
  if (vehicle.x > Map.width - 100) vehicle.direction = -1;
  if (vehicle.x < 100) vehicle.direction = 1;
  if (Math.abs(vehicle.x - Map.namedRoads.mainStreet.centerX) < 8) vehicle.y += 35;
  vehicle.y = Math.max(40, Math.min(Map.height - 40, vehicle.y));
}

function updatePeople(dt, state) {
  for (const person of people) {
    person.phase += dt;
    person.offerCooldown = Math.max(0, person.offerCooldown - dt);
    if (person.role === 'vendor' && !person.offer && person.offerCooldown <= 0 && distance(person, Player) < 180) {
      const offerType = vendorSequence++ % 4;
      person.offer = [
        { id: 'bicycle', price: 20, label: 'slightly theoretical bicycle' },
        { id: 'phone', price: 6, label: 'phone with one owner and twelve cousins' },
        { id: 'soup', price: 4, label: 'artisanal emergency soup' },
        { id: 'collectible', price: 9, label: 'rare municipal bottle cap' },
      ][offerType];
    }
    if (person.role === 'vendor' && person.offer && distance(person, Player) > 35 && distance(person, Player) < 220) {
      moveToward(person, Player, person.speed * 1.5, dt);
    } else if (person.role !== 'pig-cop' && Math.sin(person.phase * 0.35 + person.direction) > 0.4) {
      const next = { x: person.x + Math.cos(person.direction) * person.speed * dt, y: person.y + Math.sin(person.direction) * person.speed * dt };
      if (walkable(next.x, next.y) && distance(next, { x: person.homeX, y: person.homeY }) < 90) {
        person.x = next.x;
        person.y = next.y;
      } else {
        person.direction += Math.PI * 0.65;
      }
    }
  }
}

function nearestTarget() {
  const targets = [];
  for (const person of people) targets.push({ type: 'person', ref: person, distance: distance(Player, person) });
  for (const place of Map.places) targets.push({ type: 'place', ref: place, distance: distance(Player, place) });
  return targets.filter(target => target.distance <= 70).sort((a, b) => a.distance - b.distance)[0] || null;
}

function prompt(target) {
  if (target.type === 'person') {
    return target.ref.offer ? `E buy ${target.ref.offer.label} ($${target.ref.offer.price})` : `E talk to ${target.ref.name}`;
  }
  const status = businessStatus(target.ref);
  return `${status.open ? 'E enter' : 'CLOSED'} ${target.ref.name} · ${status.text}`;
}

function interact(target) {
  if (target.type === 'person') return interactPerson(target.ref);
  return interactPlace(target.ref);
}

function interactPerson(person) {
  if (person.offer) {
    const offer = person.offer;
    if (context.getState().cash < offer.price) {
      context.showDialogue(person.name, `You need $${offer.price}. Come back when your portfolio is less embarrassing.`, null, 1);
      return;
    }
    context.changeCash(-offer.price);
    if (offer.id === 'bicycle') {
      const ride = { id: `vendor-bike-${vendorSequence}`, name: 'Vendor bicycle', speed: 76, color: '#ff941f', x: person.x + 20, y: person.y + 10 };
      rides.push(ride);
      context.getState().inventory.vendor_bike = (context.getState().inventory.vendor_bike || 0) + 1;
    } else if (offer.id === 'collectible') {
      context.getState().inventory.collectible = (context.getState().inventory.collectible || 0) + 1;
    } else {
      context.getState().inventory[offer.id] = (context.getState().inventory[offer.id] || 0) + 1;
    }
    person.offer = null;
    person.offerCooldown = 28;
    AudioSFX.play('cash');
    context.showDialogue(person.name, 'Pleasure doing allegedly legitimate business with you.', null, 1);
    return;
  }
  const line = person.role === 'pig-cop'
    ? '7 UP! Check yo Sprite! Fishnets are regulation. Goop Badger is off-duty.'
    : person.role === 'sex-worker'
      ? 'Adults only, safe commerce, no free advice. Mira still owes me forty dollars.'
      : AMBIENT[Math.floor(context.getState().time / 4 + person.phase) % AMBIENT.length];
  context.showDialogue(person.name, line, null, 1);
}

function businessStatus(place) {
  const decimal = clock.hour + clock.minute / 60;
  const hours = place.hours;
  if (hours === '24/7') return { open: true, text: '24/7 listed hours' };
  const defaultRange = place.kind === 'pharmacy' ? [9, 18] : (place.kind === 'convenience' ? [8, 23] : [10, 23]);
  const match = String(hours || '').match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  let start = defaultRange[0];
  let end = defaultRange[1];
  if (match) {
    start = Number(match[1]) + Number(match[2]) / 60;
    end = Number(match[3]) + Number(match[4]) / 60;
  }
  const open = end >= start ? decimal >= start && decimal < end : decimal >= start || decimal < end;
  return { open, text: hours ? `listed ${hours}` : `typical ${start}:00–${end}:00` };
}

function interactPlace(place) {
  const status = businessStatus(place);
  if (!status.open) {
    context.showDialogue(place.name.toUpperCase(), `Closed. ${status.text}. The rain remains open.`, null, 1);
    return;
  }
  // S6a / Lane C Unit 4 (phone battery writer, host rule):
  // a dying phone charges at a pharmacy or a till — +25
  // for $1 (Lane C's suggested dial values), and the press
  // means the charge while the battery is low.
  if ((place.kind === 'pharmacy' || place.kind === 'convenience')
    && Player.stats.battery <= 75 && context.getState().cash >= 1) {
    context.changeCash(-1);
    Player.stats.battery = Math.min(100, Player.stats.battery + 25);
    context.notify('Phone charged +25 for $1. The fairy phone approves of outlets.');
    AudioSFX.play('cash');
    return;
  }
  // WO-10: InSite functions as itself — a supervised
  // consumption site. Staff reverse an overdose on the
  // spot (the loop's own survival state, reversed through
  // survival.js's one door); anyone else gets a naloxone
  // kit and the site's plain offer.
  if (/^insite$/i.test(place.name || '')) {
    const survival = context?.game?.survival;
    if (survival && survival.od) {
      reverseOverdose(survival);
      context.showDialogue('INSITE', 'Staff are on you before the sentence ends — naloxone, oxygen, a chair. Supervised. You come back up in the site, not the alley.', null, 1);
      AudioSFX.play('success');
      return;
    }
    V1Economy.addItem('naloxone', 1, 'insite', place.id);
    context.showDialogue('INSITE', 'Supervised consumption, sterile kit, staff who have seen everything twice. A naloxone kit for the book — free.', null, 1);
    return;
  }
  // WO-10: VANDU functions as itself — the drug-user
  // union's door hands out harm-reduction supplies, free,
  // from the members to whoever asks.
  if (/^vandu$/i.test(place.name || '')) {
    V1Economy.addItem('naloxone', 1, 'vandu', place.id);
    context.showDialogue('VANDU', 'The union of people who use drugs, run by people who use drugs. Naloxone for the book, works for the asking — solidarity is a supply chain.', null, 1);
    AudioSFX.play('success');
    return;
  }
  // S6a / Lane C Unit 1: the Overdose Prevention Society
  // hands out naloxone free, as it should — into the
  // economy book, where the use verb reads it.
  if (/overdose prevention/i.test(place.name || '')) {
    V1Economy.addItem('naloxone', 1, 'ops', place.id);
    context.notify('The OPS hands you a naloxone kit. Free, no form. It rides in your book.');
  }
  // S6a / Lane C Unit 1: food places WORK now. The day's
  // line (main.js's createFoodLine over the DTES places)
  // deals finite servings; services and named food banks
  // serve free into the book, kitchens sell at the catalog
  // price through the book. An empty line says so.
  const foodLine = context?.game?.foodLine;
  if (foodLine && ['food', 'services', 'pub'].includes(place.kind)) {
    const key = place.id || place.name;
    const menu = foodLine.menuAt(key);
    if (menu) {
      if (menu.servingsLeft <= 0) {
        context.showDialogue(place.name.toUpperCase(), 'The line is done for today. The block feeds people early — come at dawn.', null, 1);
        return;
      }
      if (!menu.free) {
        const bought = V1Economy.buy('meal', 1, { reason: 'food-line', source: key });
        if (!bought.ok) {
          context.notify(`The kitchen's meal is on the board, but the book says no (${bought.code}).`);
          return;
        }
        foodLine.serve(key);
        context.showDialogue(place.name.toUpperCase(), `A hot meal — ${menu.servingsLeft - 1} left on today's line. Space eats it when the street gives you a breath.`, null, 1);
      } else {
        const served = foodLine.serve(key);
        if (!served.ok) {
          context.showDialogue(place.name.toUpperCase(), 'The line is done for today. The block feeds people early — come at dawn.', null, 1);
          return;
        }
        V1Economy.addItem('meal', 1, 'food-line', key);
        context.showDialogue(place.name.toUpperCase(), `A meal, free — ${served.servingsLeft} left on today's line. Space eats it when the street gives you a breath.`, null, 1);
      }
      AudioSFX.play('cash');
      return;
    }
  }
  if (place.kind === 'pharmacy') {
    if (context.getState().cash < 5) {
      context.notify('Fictional recovery costs $5. No medical advice is being sold.');
      return;
    }
    context.changeCash(-5);
    Player.stats.health = Math.min(100, Player.stats.health + 25);
    context.getState().slow = 0;
    // S6a / Lane C Unit 1: the pharmacy adds a free naloxone
    // kit to the book with every visit — as it is, free.
    V1Economy.addItem('naloxone', 1, 'pharmacy', place.id);
    AudioSFX.play('success');
    context.showDialogue('PHARMACY', 'Fictional recovery +25 HP, and a naloxone kit for the book — free. For actual emergencies, use actual emergency services.', null, 1);
    return;
  }
  if (place.kind === 'convenience') {
    const state = context.getState();
    if (state.inventory.phone > 0) {
      state.inventory.phone -= 1;
      context.changeCash(10);
      context.showDialogue(place.name.toUpperCase(), 'Phone for $10. No receipt, no questions, no warranty.', null, 1);
      AudioSFX.play('cash');
    } else if (state.cash >= 3) {
      context.changeCash(-3);
      state.inventory.soup += 1;
      context.showDialogue(place.name.toUpperCase(), 'Soup for $3. Real business hours, fictional accounting.', null, 1);
      AudioSFX.play('cash');
    } else {
      // S6a / Lane C Unit 1: the till's stock list gains the
      // catalog's snack + energy drink, at catalog prices,
      // settled in the economy book (the purse the catalog
      // keeps) when the hand is short for soup.
      const snack = V1Economy.buy('snack', 1, { reason: 'convenience', source: place.id });
      if (snack.ok) {
        context.showDialogue(place.name.toUpperCase(), 'A snack from the book — $2. It eats like it matters, because it does.', null, 1);
        AudioSFX.play('cash');
        return;
      }
      const drink = V1Economy.buy('energy_drink', 1, { reason: 'convenience', source: place.id });
      if (drink.ok) {
        context.showDialogue(place.name.toUpperCase(), 'An energy drink from the book — $5. Sleep is a rumour anyway.', null, 1);
        AudioSFX.play('cash');
        return;
      }
      context.showDialogue(place.name.toUpperCase(), 'You need $3. The register is not a charity.', null, 1);
    }
    return;
  }
  context.showDialogue(place.name.toUpperCase(), `${place.address}. ${place.legacy ? 'Fictional legacy placement; current address unverified.' : 'OpenStreetMap-listed location.'}`, null, 1);
}

function vehicleName(type) {
  return ({ cybertruck: 'Tesla Cybertruck', ups: 'UPS', fedex: 'FedEx', pedicab: 'MOTUS pedicab', amazon: 'Amazon truck', 'canada-post': 'Canada Post', transport: 'Transport truck', 'creepy-van': 'Creepy white van', 'spray-box': 'Spray-paint box truck', taxi: 'Yellow-orange-black cab', bicycle: 'City bicycle', ebike: 'Lime e-bike', moto: 'Moto Guzzi', bus: 'TransLink bus' })[type] || 'Car';
}

function draw(ctx, state) {
  for (const ride of rides) {
    if (state.mounted && state.ride === ride) continue;
    drawRide(ctx, ride);
  }
  drawWorld(ctx);
}

// draw() minus the parked rides: the traffic, the service
// vehicles and the legacy street people. The rides stay
// v1.js's own pass (U-047 — dealt angles and name labels
// this module's drawRide does not carry), so the shipped
// loop calls THIS, from the same frame as drawPopulation.
// Until it existed, draw() had no caller at all: every dealt
// car, pedicab, patrol car and legacy pedestrian simulated —
// colliding, arresting, offering — invisibly
// (receipts/PLAYTEST-NPC-DENSITY.md).
function drawWorld(ctx) {
  // Viewport culling: bodies outside the camera (plus a body-length
  // margin) are never drawn — the whole 240-car deal simulates, only
  // the on-screen share rasterizes.
  const view = Map.camera;
  const pad = 160;
  const inView = (x, y) => x > view.x - pad && x < view.x + view.width + pad
    && y > view.y - pad && y < view.y + view.height + pad;
  for (const vehicle of traffic) if (vehicle.active && inView(vehicle.x, vehicle.y)) drawTraffic(ctx, vehicle);
  for (const vehicle of serviceVehicles) if (inView(vehicle.x, vehicle.y)) drawService(ctx, vehicle);
  for (const person of people) if (inView(person.x, person.y)) drawPerson(ctx, person);
}

function drawRide(ctx, ride) {
  ctx.strokeStyle = ride.color;
  ctx.lineWidth = 3;
  if (ride.id.includes('wheelchair') || ride.id.includes('scooter')) {
    ctx.strokeRect(ride.x - 12, ride.y - 2, 24, 12);
    ctx.beginPath();
    ctx.arc(ride.x - 8, ride.y + 11, 5, 0, Math.PI * 2);
    ctx.arc(ride.x + 8, ride.y + 11, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ride.id.includes('skate') || ride.id === 'rollerblades' || ride.id === 'crutches') {
    ctx.beginPath();
    ctx.moveTo(ride.x - 14, ride.y + 8);
    ctx.lineTo(ride.x + 14, ride.y + 3);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(ride.x - 10, ride.y + 8, 7, 0, Math.PI * 2);
    ctx.arc(ride.x + 10, ride.y + 8, 7, 0, Math.PI * 2);
    ctx.moveTo(ride.x - 10, ride.y + 8);
    ctx.lineTo(ride.x, ride.y - 3);
    ctx.lineTo(ride.x + 10, ride.y + 8);
    ctx.lineTo(ride.x - 10, ride.y + 8);
    ctx.stroke();
  }
  label(ctx, ride.name.toUpperCase(), ride.x, ride.y - 12, ride.color);
}

// Traffic PAINTS at the size its art ships but KEEPS its physics box. The
// dealt vehicle's lengthPx/widthPx come from vehicleSize() and are what hit
// detection, rider logic and curb clearance read, so growing the raster moves
// nothing you can bump into. The mismatch was severe: drawn car 40 x 20 px =
// 1.25 m and bus 84 x 26 px = 2.6 m beside a 1.5 m pedestrian, while the
// source PNGs are 150 x 56 and 220 x 96 (4.7 x 1.75 m and 6.9 x 3 m — the
// 3 m bus width docs/WORLD-SCALE.md already claims). Types with no shipped
// vehicle art keep drawing at the physics box rather than being inflated.
const TRAFFIC_RENDER_SOURCE = Object.freeze({
  car: { lengthPx: 150, widthPx: 56 },
  taxi: { lengthPx: 150, widthPx: 56 },
  cybertruck: { lengthPx: 150, widthPx: 56 },
  transport: { lengthPx: 185, widthPx: 56 },
  ups: { lengthPx: 160, widthPx: 56 },
  fedex: { lengthPx: 160, widthPx: 56 },
  amazon: { lengthPx: 160, widthPx: 56 },
  'canada-post': { lengthPx: 160, widthPx: 56 },
  bus: { lengthPx: 220, widthPx: 96 },
});
function trafficRenderSize(type) {
  return TRAFFIC_RENDER_SOURCE[type] || vehicleSize(type);
}

const TRAFFIC_ART = Object.freeze({
  car: 'sedan', taxi: 'taxi', cybertruck: 'cybertruck', transport: 'moving_truck',
  ups: 'delivery_van', fedex: 'delivery_van', amazon: 'delivery_van', 'canada-post': 'delivery_van',
});
const SERVICE_ART = Object.freeze({
  police: 'cop_car_vpd', ambulance: 'ambulance', fire: 'fire_truck',
  garbage: 'garbage_truck', engineering: 'engineering_truck', sweeper: 'street_sweeper',
});

function drawGroundShadow(ctx, body, size) {
  const shadow = TrafficPaint.shadowRect(body, size);
  ctx.fillStyle = shadow.fill;
  ctx.fillRect(shadow.x, shadow.y, shadow.width, shadow.height);
}

function drawTraffic(ctx, vehicle) {
  const x = vehicle.x;
  const y = vehicle.y;
  const type = vehicle.type;
  const long = ['transport', 'amazon', 'canada-post', 'ups', 'fedex', 'spray-box', 'bus'].includes(type);
  // Paint box only. vehicleSize() stays the collision/clearance figure; the
  // art ships at native car scale, so squeezing it into 40x20 made every live
  // car 1.25 m long on screen.
  const paint = trafficRenderSize(type);
  const { lengthPx: width, widthPx: height } = paint;
  const colors = { car: '#596773', taxi: '#ff941f', cybertruck: '#aeb6b3', ups: '#5c3a24', fedex: '#35145d', pedicab: '#f5e84a', amazon: '#23364a', 'canada-post': '#df3b35', transport: '#77717b', 'creepy-van': '#f1f0d8', 'spray-box': '#e927a9', bicycle: '#28d6dc', ebike: '#46ff7d', moto: '#3a3542', bus: '#f1f0d8' };
  ctx.save();
  drawGroundShadow(ctx, vehicle, paint);
  ctx.translate(x, y);
  if (!vehicle.horizontal) ctx.rotate(Math.PI / 2);
  if (vehicle.direction < 0) ctx.rotate(Math.PI);
  const art = type === 'bus' ? (clock.hour >= 19 || clock.hour < 6 ? 'bus_night' : 'bus_day') : TRAFFIC_ART[type];
  if (!art || !Sprites.draw(ctx, GeneratedArt.vehicleKey(art), -width / 2, -height / 2, width, height)) {
    ctx.fillStyle = colors[type] || '#596773';
    if (type === 'bicycle' || type === 'ebike' || type === 'moto') {
      ctx.fillRect(-width / 2, -height / 2 + 2, width, height - 4);
      ctx.fillStyle = '#171426';
      ctx.beginPath();
      ctx.arc(-width / 2 + 3, 0, 3, 0, Math.PI * 2);
      ctx.arc(width / 2 - 3, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a066';
      ctx.fillRect(-3, -4, 7, 8);
      if (type === 'ebike') {
        ctx.fillStyle = '#46ff7d';
        ctx.fillRect(-width / 2 + 5, -2, 6, 4);
      }
    } else if (type === 'cybertruck') {
      ctx.beginPath();
      ctx.moveTo(-width / 2, height * 0.4);
      ctx.lineTo(-width * 0.35, -height * 0.45);
      ctx.lineTo(width * 0.2, -height * 0.65);
      ctx.lineTo(width / 2, -height * 0.1);
      ctx.lineTo(width * 0.42, height * 0.45);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-width / 2, -height / 2, width, height);
      // Panel shading: sunlit top edge, shadowed lower edge — the
      // body reads as a pressed-metal volume, not a flat decal.
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(-width / 2, -height / 2, width, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(-width / 2, height / 2 - 3, width, 3);
      ctx.fillStyle = '#171426';
      ctx.fillRect(width * 0.1, -height / 2 + 2, width * 0.28, height - 4);
      // Windshield glint on the leading edge of the glass.
      ctx.fillStyle = 'rgba(160,200,220,0.35)';
      ctx.fillRect(width * 0.1, -height / 2 + 2, width * 0.06, height - 4);
      ctx.fillStyle = 'rgba(243,236,217,0.25)';
      ctx.fillRect(-width * 0.35, -height / 2 + 2, width * 0.22, height - 4);
      // Roof panel: the cached ribbed-metal tile from map.js, laid
      // between the glasses up close (LOD — flat roof far out).
      if (Map.getZoom() >= 0.7) {
        const roof = Map.textures.pattern('metal');
        if (roof) {
          ctx.save();
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = roof;
          ctx.fillRect(-width * 0.12, -height / 2 + 2, width * 0.22, height - 4);
          ctx.restore();
        }
      }
      if (type === 'bus') {
        ctx.fillStyle = '#28d6dc';
        for (let i = 0; i < 6; i += 1) ctx.fillRect(-width / 2 + 8 + i * 12, -height / 2 + 4, 8, 5);
        ctx.fillStyle = '#ff941f';
        ctx.fillRect(-width / 2, -height / 2, width, 3);
      }
      if (type === 'taxi') {
        ctx.fillStyle = '#171426';
        ctx.fillRect(-4, -3, 8, 6);
      }
      if (type === 'pedicab') {
        ctx.fillStyle = '#f1f0d8';
        ctx.fillRect(-width / 2 + 2, -height / 2 - 3, width * 0.6, 3);
        ctx.strokeStyle = '#f5e84a';
        ctx.beginPath();
        ctx.arc(-width / 2 + 4, height / 2 + 2, 4, 0, Math.PI * 2);
        ctx.arc(width / 2 - 4, height / 2 + 2, 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
  if (long || type !== 'car') label(ctx, type === 'pedicab' ? 'MOTUS' : vehicleName(type).toUpperCase(), x, TrafficPaint.labelAnchorY(vehicle, paint), vehicle.state === 'telegraph' ? '#f5e84a' : '#f1f0d8');
}

// The service art already ships at the true size: vehicle_cop_car_vpd.png is
// 150x56, which at 32 px/m is 4.7 x 1.75 m — a real car, same scale as the
// 220x96 bus. drawService asked for it into a 54x20 box, so the pigs read as
// toys beside an 84 px traffic bus (measured live: 54 x 20 px = 1.69 x 0.63 m,
// art path included). These are the shipped source dimensions per type.
const SERVICE_SIZE = Object.freeze({
  police: { lengthPx: 150, widthPx: 56 },
  ambulance: { lengthPx: 170, widthPx: 56 },
  fire: { lengthPx: 180, widthPx: 56 },
  garbage: { lengthPx: 175, widthPx: 56 },
  engineering: { lengthPx: 150, widthPx: 56 },
  sweeper: { lengthPx: 150, widthPx: 56 },
});

function drawService(ctx, vehicle) {
  const x = vehicle.x;
  const y = vehicle.y;
  const paint = SERVICE_SIZE[vehicle.type] || { lengthPx: 150, widthPx: 56 };
  const { lengthPx, widthPx } = paint;
  const color = { police: '#35145d', ambulance: '#f1f0d8', fire: '#df6b5f', garbage: '#52634b', engineering: '#f1f0d8', sweeper: '#f5e84a' }[vehicle.type];
  ctx.save();
  drawGroundShadow(ctx, vehicle, paint);
  ctx.translate(x, y);
  ctx.rotate(vehicle.angle || 0);
  const art = SERVICE_ART[vehicle.type];
  if (!art || !Sprites.draw(ctx, GeneratedArt.vehicleKey(art), -lengthPx / 2, -widthPx / 2, lengthPx, widthPx)) {
    ctx.fillStyle = color;
    ctx.fillRect(-lengthPx / 2, -widthPx / 2, lengthPx, widthPx);
    // Panel shading, same rule as the traffic bodies.
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(-lengthPx / 2, -widthPx / 2, lengthPx, widthPx * 0.11);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(-lengthPx / 2, widthPx * 0.25, lengthPx, widthPx * 0.11);
    ctx.fillStyle = vehicle.type === 'ambulance' ? '#df3b35' : '#171426';
    ctx.fillRect(-lengthPx * 0.35, -widthPx * 0.3, lengthPx * 0.37, widthPx * 0.4);
    if (vehicle.type === 'police') {
      // The PIGGY patrol keeps its face at the new scale: gold snout above
      // the roof, pink ears, pale eyes, all at the front of the car.
      ctx.fillStyle = '#e6ad67';
      ctx.fillRect(lengthPx * 0.17, -widthPx * 0.7, lengthPx * 0.24, widthPx * 0.5);
      ctx.fillStyle = '#e927a9';
      ctx.fillRect(lengthPx * 0.21, -widthPx * 0.45, lengthPx * 0.05, widthPx * 0.7);
      ctx.fillRect(lengthPx * 0.31, -widthPx * 0.45, lengthPx * 0.05, widthPx * 0.7);
      ctx.fillStyle = '#f1f0d8';
      ctx.fillRect(lengthPx * 0.21, -widthPx * 0.1, lengthPx * 0.05, widthPx * 0.11);
      ctx.fillRect(lengthPx * 0.31, widthPx * 0.05, lengthPx * 0.05, widthPx * 0.11);
    }
    if (vehicle.type === 'fire') {
      ctx.strokeStyle = '#f1f0d8';
      ctx.beginPath();
      ctx.moveTo(-lengthPx * 0.37, -widthPx * 0.64);
      ctx.lineTo(lengthPx * 0.37, -widthPx * 0.64);
      ctx.stroke();
    }
  }
  ctx.restore();
  label(ctx, vehicle.name, x, TrafficPaint.labelAnchorY(vehicle, paint, TrafficPaint.SERVICE_LABEL_GAP_PX), vehicle.state === 'observe' ? '#f5e84a' : '#f1f0d8');
}

function drawPerson(ctx, person) {
  const sitting = person.role === 'neighbor';
  const drawn = !sitting && drawStreetFigure(ctx, person);
  if (!drawn) {
    // Fallback vector body — used while a figure is still loading, and for the
    // seated neighbours who have no standing art. It carries the standard
    // body's proportions (22 px wide, 48 px tall, feet at person.y + 10), not
    // the legacy 10 x 24 px crumb that measured 0.31 x 0.75 m live.
    const x = person.x;
    const y = person.y;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x - 12, y + 8, 24, 4);
    if (sitting) {
      ctx.fillStyle = person.color;
      ctx.fillRect(x - 10, y - 13, 20, 21);
      ctx.fillStyle = '#d9a066';
      ctx.fillRect(x - 8, y - 27, 16, 13);
    } else {
      ctx.fillStyle = '#17151f';
      ctx.fillRect(x - 9, y + 4, 8, 6);
      ctx.fillRect(x + 1, y + 4, 8, 6);
      ctx.fillStyle = person.role === 'pig-cop' ? '#e927a9' : '#24202a';
      ctx.fillRect(x - 8, y - 4, 7, 9);
      ctx.fillRect(x + 1, y - 4, 7, 9);
      ctx.fillStyle = person.color;
      ctx.fillRect(x - 11, y - 24, 22, 20);
      ctx.fillStyle = '#d9a066';
      ctx.fillRect(x - 8, y - 37, 16, 14);
      if (person.role === 'pig-cop') {
        ctx.fillStyle = '#e6ad67';
        ctx.fillRect(x - 9, y - 38, 18, 7);
      }
    }
  }
  if (person.role === 'vendor' && person.offer) label(ctx, `$${person.offer.price}`, person.x, person.y - (drawn ? 44 : 46), '#f5e84a');
}

function label(ctx, text, x, y, color) {
  if (Map.getZoom() < 0.45) return; // LOD: name paint unreadable far out
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawOverlay(ctx) {
  const x = ctx.canvas.width - 310;
  ctx.fillStyle = 'rgba(15,15,29,0.86)';
  ctx.fillRect(x, 204, 298, 62);
  ctx.strokeStyle = '#52634b';
  ctx.strokeRect(x + 1, 205, 296, 60);
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = '#e0f780';
  ctx.fillText(`${clock.text} · ${weather.mode}`, x + 10, 224);
  ctx.fillStyle = '#aeb6b3';
  const temperature = weather.temperature === null ? 'offline rain model' : `${weather.temperature}°C · wind ${weather.wind} km/h`;
  ctx.fillText(temperature, x + 10, 242);
  ctx.fillText(`${clock.rush ? 'RUSH HOUR' : 'NORMAL FLOW'} · modeled traffic`, x + 10, 258);
}

function getDebug() {
  return {
    rides, serviceVehicles, traffic, people, weather, clock, weatherClient,
    population, barCrowds: barCrowdBodies, stallCrowds: stallCrowdBodies, grandmothers: grandmotherBodies, court: courtBodies, tribes: tribeBodies, patrol: patrolPressureNow,
    streetCorners: streetCornerBodies, serviceDoors: serviceDoorBodies, conga: congaBodies,
    streetLife: { events: streetLifeNow.events, bodies: streetLifeNow.bodies, acts: streetLifeNow.acts },
    congaScatter,
    // The night-bus chain, read live: what the seam counted, who is standing
    // here, and what each reducer refused. The arrival observer's tally is the
    // only arrival number in the game — nothing else counts the transit feed.
    nightBus: {
      bodies: nightBusBodies,
      stats: nightBus ? nightBus.stats() : null,
      time: nightBusTime,
    },
    zoneNow: zoneAtAll(Player.x, Player.y)?.id ?? null,
    encounterLedger: encounterRunner ? encounterRunner.ledger : [],
    dialogue: {
      active: dialogue ? dialogue.activeSession : null,
      bodyName: dialogueBody ? dialogueBody.name : null,
    },
  };
}

export const Entities = {
  init, update, nearestTarget, prompt, interact, businessStatus, draw, drawOverlay, getDebug,
  populationBodies, populationPrompt, encounterInteract, dialogueChoose, drawPopulation, drawWorld,
  nightBus: () => nightBus,
  // Safe before the seam exists: a restore that arrives during boot is held
  // until the first update builds it, and an encode before then returns null
  // rather than forcing the layers to construct before map init.
  nightBusRestore(data) { if (nightBus) nightBus.restore(data); else if (data) nightBusPending = data; },
  // The app's storage adapter, handed over at boot: main.js owns the slot
  // store, and the seam needs it before it is first built.
  nightBusBindStorage(store) { if (!nightBus) nightBusStorage = store; },
  nightBusEncode() { return nightBus ? nightBus.encode() : null; },
  trafficList: () => traffic,
  takeTraffic(id) {
    const i = traffic.findIndex((v) => v.id === id);
    return i >= 0 ? traffic.splice(i, 1)[0] : null;
  },
  // WO-10: the ambient street's witness acts — the loop
  // feeds these to the same witness system as the
  // player's acts (main.js stepIntegration).
  ambientActs: () => streetLifeNow.acts,
  // S6a seams: the host starts authored trees on bodies the
  // loop names (the grandmothers' court) and reads the
  // vendor state a body deals (Lane B Unit 5.4's shape).
  startDialogue: (body, treeId) => dialogueInteract(body, treeId),
  vendorStateFor,
};
