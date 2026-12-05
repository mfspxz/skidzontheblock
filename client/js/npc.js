// npc.js — U-028 ZONE-SPECIFIC NPC SPAWNING: the block's
// population, dealt per zone.
//
// Who stands on a corner is not rolled (CHANCE-DOCTRINE:
// chance is input, never output). The cast for a zone is
// DEALT from three inputs the player can read before
// committing — the zone itself (its compiled rules: vendors
// on the merch blankets, outreach on the Native Block,
// dealers on the benches, and NO generic hangout crowd where
// the compiled record says none), the hour (each type works
// a window), and the faction state (the WO-005 governor's
// meters and the WO-006 patrol pressure: a strong dealer
// standing packs the benches deeper; heat thins the dealers
// out and puts Sergeant Park on the ground). Same zone +
// hour + state in → same cast out, every spawn carrying its
// `because` — the inputs that dealt it.
//
// Names come from the npc-exchange.js roster where a name
// exists for the type (Vic deals, Ana outreaches, Doyle
// walks security, Sergeant Park is the law); the rest of the
// cast is street population, unnamed by design.
//
// The spawner is loop-driven (G2): the host calls sync()
// with the corner tracker's current zone and the hour; when
// the dealt cast changes — zone crossed, window opened or
// closed, heat rose — the old cast despawns and the new one
// stands. Positions are deterministic points inside the zone
// polygon (U-026 runtime), spread by index.
//
// Gates: G1 offline data model. G3 every count, window, and
// threshold is a dial in NPC_SPAWN_DIALS. G4 manual section
// drafted in receipts/U-028-laneC.md.
//
// U-031 IDENTITIES + CORE ROUTINES: on top of the dealt cast
// stand a small table of persistent people (client/data/
// npc-routines.json). An identity is a person — a stable id
// and role (dusty_2023, dealer) — whose routine rotates them
// through a circuit of stops on a fixed cycle: Dusty sells
// on the merch block, then loiters on the Native Block,
// flipping every cycle (30 game-minutes by dial). Where an
// identity stands is a pure function of the minute of the
// day: schedule and state, dealt — never rolled (chance
// doctrine). Each stop carries a dialogue tag tying the
// person to the block data file their lines anchor in
// (merch-block.json#dusty while selling, native-block.json#
// dusty while loitering). The identity layer is opt-in
// (createZoneSpawner({ routines: true }) and a minuteOfDay
// on sync); with it off the spawner is exactly U-028.
//
// U-034 VENDOR ROUTINES + MERCH CYCLES: an identity may
// carry its own cycle length and phase offset in the table
// (cycleMinutes / offset) — Tina (tina_2010, vendor) runs
// a 15-minute cycle through the same machinery: selling
// (hold the merch out) on the blanket, restocking (walk
// to the lane), idle (sit on the benches). Her stock is a
// dealt ledger folded from the day's start (vendorStockAt)
// from her vendorCycles record in merch-block.json — see
// the vendor section below and the Economy gap spec in
// receipts/U-034-laneC.md.
//
// U-035 WEATHER + ROUTINE OVERRIDES: rain moves the outdoor
// population, by rule, not by roll. When the day's weather
// state (systems/day.js's snapshot, weather.js's
// survivalEffects surface) says rain, the weather layer
// below rewrites dealt states: dealers adjust in place —
// they huddle on the benches; vendors and the crowd seek
// cover at Carnegie; alley stops (the vendor's restocking
// lane) are vacated; a stop anchored at a place the
// compiled zone rules keep open (the NW corner's big
// pharmacy) stands as dealt. Every moved body carries its
// destination and its because. Clear the weather and the
// dealt routines return exactly — the override is a layer
// on the deal, never a re-deal.
//
// U-033 UNI KIDS + BAR CROWDS: some population belongs to
// a place and a night, not a zone. The barCrowds table in
// npc-routines.json deals a crowd at a bar's entrance on
// its nights — the package's pair: two uni kids (role
// student, routine bar-hop) at the Lamplighter on Friday
// from 23:00, lingering at the entrance, gone by 01:00,
// and sharing ONE dialogue group (dialogue-street.json#
// uni-group) so their lines overlap by construction. The
// weekday comes from the day cycle's Vancouver reading
// (weekdayOf, over the reading's own date fields).

// U-038 DEALER ASK: a dealer standing on a corner quotes the
// registry's benchmark good (merch-block.json registry:
// Black Market) at the price of the ground he stands on —
// the v1-merch.js zone check, carried on the body. On
// merch-blanket ground the registry's blanket terms price it
// ($12 catalog → $9); on any other ground the ask is the
// catalog price. The arithmetic is v1-economy.js's one
// pricing core (blanketPriceFor — the catalog owns prices),
// called here over the same registry data v1-merch.js reads,
// so the ask on a body and the zoneGoodPrice check in
// v1-merch.js cannot drift; tools/blanket_pricing_test.mjs
// pins the two surfaces equal in every zone. (npc.js cannot
// import v1-merch.js headless — its chain needs a DOM — so
// the shared core lives in dep-free v1-economy.js.) Dealt
// cast dealers carry the ask at all hours they stand; a
// dealer identity (Dusty) carries it on his selling stop.
// Prices are data and state, never rolls.

import { SHIPPED_NPCS } from './npc-exchange.js';
import { Factions } from './systems/factions.js';
import { densityFactorAt } from './systems/density.js';
import { zoneById, zonesByKind, pointInPolygon } from './v1-corners.js';
import { ITEMS, blanketPriceFor } from './v1-economy.js';
import ROUTINE_DATA from '../data/npc-routines.json' with { type: 'json' };
import STREET_DATA from '../data/street-life.json' with { type: 'json' };
import MERCH_DATA from '../data/merch-block.json' with { type: 'json' };
import STREET_DIALOGUE from '../data/dialogue-street.json' with { type: 'json' };
// Percyphon live wiring: every dealt body gets a resident (outfit,
// voice pack, street lines) and every day gets a scene bag — all
// presentation, never behaviour (RFC-004 addendum). The engine
// (charactergen.js) is reused verbatim through the wire helper.
import { presentBody, sceneEventsFor, getOutfitCanvas, getGeneratedOutfitCanvas, dealOutfitArtBag, dealZoneBillboards } from './systems/percyphon-wire.js';
// Draw hooks for the render host (v1-entities.js draws people; its
// owner wires these): getGeneratedOutfitCanvas(body) → the dealt
// PART2 generated-art sheet (cached, null = fall back to
// getOutfitCanvas's layer sheet, else procedural); dealZoneBillboards
// (zone, daySeed) → generated people/pig scenery near the centroid;
// dealOutfitArtBag(daySeed) → the day's finite outfit-art bag.
export { getOutfitCanvas, getGeneratedOutfitCanvas, dealOutfitArtBag, dealZoneBillboards };

// CROWD_MULT — the street reads denser than GTA2: applied at the
// spawner's target counts (rowCount) and the per-zone cap. A dial
// of the spawner only; a direct dealCast call without it deals
// exactly the shipped cast.
export const CROWD_MULT = 1.6;

// The day seed for the Percyphon bags: the loop's own day number
// when supplied, else the calendar date the sync already carries
// (v1-entities passes date: new Date()), else the standing day 1.
// Data, never a roll.
function percyDaySeed(input = {}) {
  if (input.day !== undefined) return `day-${input.day}`;
  if (input.date instanceof Date && !Number.isNaN(input.date.getTime())) return `date-${input.date.toISOString().slice(0, 10)}`;
  return 'day-1';
}

// ---------------------------------------------------------------- dials

export const NPC_SPAWN_DIALS = {
  // hard cap on bodies per zone, whatever the table deals
  // (WO-10: raised 12 → 30 — the street was a sprinkle; the
  // cap now binds only the thickest derived faces at peak)
  maxPerZone: 30,
  // faction-state modifiers (dealt inputs, read at sync time)
  dealerMeterBonusAt: 30,    // DEALERS meter ≥ this → +1 dealer where dealers stand
  dealerMeterPenaltyAt: -30, // DEALERS meter ≤ this → −1 dealer
  outreachMeterBonusAt: 30,  // OUTREACH meter ≥ this → +1 outreach where outreach stands
  heatDealerCutAt: 2,        // patrol level ≥ this → dealers thin by (level − 1)
  lawPatrolAt: 2,            // patrol level ≥ this → the law stands (level − 1) strong, every zone
  // the cast table, per zone kind (U-026 kinds; rows are
  // { type, faction, base, hours: [start, end) } — the window
  // wraps midnight when start > end). A type with no row in a
  // kind NEVER stands in that kind: the table is the whole law.
  cast: {
    'merch-blanket': [
      { type: 'vendor', faction: 'DEALERS', base: 3, hours: [6, 24] },
      { type: 'regular', faction: null, base: 3, hours: [0, 24] },
      { type: 'dealer', faction: 'DEALERS', base: 1, hours: [18, 6] },
    ],
    'native-block': [
      { type: 'vendor', faction: null, base: 2, hours: [7, 23] },
      { type: 'outreach', faction: 'OUTREACH', base: 2, hours: [8, 22] },
      // compiled rule: no generic hangout crowd — no regular row
    ],
    benches: [
      { type: 'dealer', faction: 'DEALERS', base: 3, hours: [0, 24] },
      { type: 'regular', faction: null, base: 3, hours: [0, 24] },
    ],
    carnegie: [
      { type: 'regular', faction: null, base: 3, hours: [7, 23] },
      { type: 'outreach', faction: 'OUTREACH', base: 1, hours: [9, 21] },
      { type: 'security', faction: 'SECURITY', base: 1, hours: [7, 23] },
    ],
    'nw-corner': [
      { type: 'vendor', faction: null, base: 2, hours: [7, 23] },
      { type: 'security', faction: 'SECURITY', base: 1, hours: [0, 24] },
      // compiled rule: no hanging-out crowd — no regular row
    ],
    // ---- derived kinds (population pass, Wave 13): the set
    // pieces' tables generalized over the whole map. Same
    // row law: a type with no row in a kind NEVER stands in
    // that kind. Hour windows by kind: pubs peak late,
    // services peak morning, retail peaks day, doorways
    // peak evening.
    'retail-frontage': [
      { type: 'vendor', faction: 'DEALERS', base: 2, hours: [7, 22] },
      { type: 'regular', faction: null, base: 3, hours: [7, 23] },
      { type: 'dealer', faction: 'DEALERS', base: 1, hours: [18, 6] },
    ],
    'bar-frontage': [
      { type: 'regular', faction: null, base: 3, hours: [17, 2] },
      { type: 'security', faction: 'SECURITY', base: 1, hours: [18, 2] },
      { type: 'dealer', faction: 'DEALERS', base: 1, hours: [20, 4] },
    ],
    'service-ground': [
      // the morning queue: the Carnegie's regulars, dealt
      // at opening — gone by noon, this ground works days
      { type: 'regular', faction: null, base: 3, hours: [7, 12] },
      { type: 'outreach', faction: 'OUTREACH', base: 2, hours: [8, 20] },
      { type: 'security', faction: 'SECURITY', base: 1, hours: [8, 18] },
    ],
    'anchored-retail': [
      // the NW corner's own table, generalized verbatim:
      // vendors work the anchor, its security always stands,
      // and there is no hanging-out crowd
      { type: 'vendor', faction: null, base: 2, hours: [7, 23] },
      { type: 'security', faction: 'SECURITY', base: 1, hours: [0, 24] },
    ],
    'doorway-ground': [
      { type: 'regular', faction: null, base: 2, hours: [6, 24] },
      { type: 'outreach', faction: 'OUTREACH', base: 1, hours: [10, 18] },
      { type: 'dealer', faction: 'DEALERS', base: 1, hours: [20, 6] },
    ],
    'bench-ground': [
      // the benches' law on thinner ground: dealers and
      // crowd, all hours — one dealer fewer than THE
      // benches deal, because a derived cluster is not
      // the benches
      { type: 'dealer', faction: 'DEALERS', base: 2, hours: [0, 24] },
      { type: 'regular', faction: null, base: 3, hours: [0, 24] },
    ],
  },
  // Density scaling for derived zones (population pass):
  // a zone record that carries memberCount (the compiler's
  // count of the real places standing on its face) deals
  // its rows scaled by the band the count falls in —
  // count = floor(base × mult), applied before the meter
  // and heat modifiers, and named in the row's because.
  // A 14-place food strip is busier than a 2-place one
  // because the data says so, not because a die said so.
  // Set-piece records carry no memberCount: their casts
  // are exactly as U-028 dealt them. Bands ascend by
  // minPlaces; the last band at/under the count applies.
  densityBands: [
    { minPlaces: 0, mult: 1.5 },
    { minPlaces: 5, mult: 2.25 },
    { minPlaces: 10, mult: 3 },
    { minPlaces: 18, mult: 4 },
  ],
};

// Roster names by type, from the npc-exchange cast: the first
// body of a type in a zone claims the name and the exchange
// id; later bodies of that type are unnamed street population.
const ROSTER_BY_TYPE = {
  dealer: SHIPPED_NPCS.find((n) => n.faction === 'DEALERS'),
  outreach: SHIPPED_NPCS.find((n) => n.faction === 'OUTREACH'),
  security: SHIPPED_NPCS.find((n) => n.faction === 'SECURITY'),
  law: SHIPPED_NPCS.find((n) => n.faction === 'LAW'),
};

function mergeDials(overrides = {}) {
  const dials = { ...NPC_SPAWN_DIALS, ...overrides };
  dials.cast = { ...NPC_SPAWN_DIALS.cast, ...(overrides.cast || {}) };
  return dials;
}

function inWindow(hour, [start, end]) {
  if (start <= end) return hour >= start && hour < end;
  return hour >= start || hour < end;
}

// ------------------------------------------------------------ the deal
//
// Pure: the cast a zone deals at an hour under a governor's
// state. Returns one spec per body — { type, faction, name,
// npcId, named, because } — with every count decision traced.

// The density band a member-place count falls in (the
// last band whose minPlaces the count reaches).
function densityBand(memberCount, dials) {
  let band = dials.densityBands[0];
  for (const b of dials.densityBands) {
    if (memberCount >= b.minPlaces) band = b;
  }
  return band;
}

// Resolve one cast row to a count under the current state.
function rowCount(row, ctx) {
  const { hour, meters, patrol, dials } = ctx;
  const because = [`${row.type} row for ${ctx.kind}: base ${row.base}`];
  if (!inWindow(hour, row.hours)) {
    because.push(`hour ${hour} outside window [${row.hours[0]}, ${row.hours[1]}) → 0`);
    return { count: 0, because };
  }
  because.push(`hour ${hour} inside window [${row.hours[0]}, ${row.hours[1]})`);
  let count = row.base;
  // Density (population pass): only a record carrying a
  // member-place count scales — derived zones do, set
  // pieces do not, so set-piece casts stay byte-identical.
  if (Number.isFinite(ctx.memberCount)) {
    const band = densityBand(ctx.memberCount, dials);
    const scaled = Math.floor(row.base * band.mult);
    because.push(`density: ${ctx.memberCount} member places → band ×${band.mult} (≥ ${band.minPlaces} places) → base ${row.base} dealt as ${scaled}`);
    count = scaled;
  }
  // Population density (v13 integration): the SOURCED model
  // (systems/density.js over client/data/population-density
  // .json — receipts/DENSITY.md) ebbs and flows the derived
  // zones by hour of day: the spawner, which knows the
  // zone's ground and the date, rides the hour's factor on
  // the dials. Same rule as the band above — derived zones
  // only, so set-piece casts stay byte-identical — and
  // absent a factor (off the model's ground, or a direct
  // dealCast call) the deal is exactly as it was.
  if (Number.isFinite(ctx.memberCount) && Number.isFinite(dials.densityFactor)) {
    const scaled = Math.floor(count * dials.densityFactor);
    because.push(`population density: ${dials.densityNote || 'sourced model'} → ×${dials.densityFactor} → ${count} dealt as ${scaled}`);
    count = scaled;
  }
  // CROWD_MULT (spawner only): the denser-than-GTA2 street. Every
  // row scales — derived and set-piece alike — and the deal says so.
  if (Number.isFinite(dials.crowdMult) && dials.crowdMult !== 1) {
    const scaled = Math.floor(count * dials.crowdMult);
    because.push(`CROWD_MULT ×${dials.crowdMult}: the street reads denser than GTA2 → ${count} dealt as ${scaled}`);
    count = scaled;
  }
  if (meters) {
    if (row.type === 'dealer' && meters.DEALERS >= dials.dealerMeterBonusAt) {
      count += 1; because.push(`DEALERS meter ${meters.DEALERS} ≥ ${dials.dealerMeterBonusAt} → +1`);
    } else if (row.type === 'dealer' && meters.DEALERS <= dials.dealerMeterPenaltyAt) {
      count -= 1; because.push(`DEALERS meter ${meters.DEALERS} ≤ ${dials.dealerMeterPenaltyAt} → −1`);
    }
    if (row.type === 'outreach' && meters.OUTREACH >= dials.outreachMeterBonusAt) {
      count += 1; because.push(`OUTREACH meter ${meters.OUTREACH} ≥ ${dials.outreachMeterBonusAt} → +1`);
    }
  }
  if (patrol && row.type === 'dealer' && patrol.level >= dials.heatDealerCutAt) {
    const cut = patrol.level - 1;
    count -= cut; because.push(`patrol pressure level ${patrol.level} → dealers −${cut} (heat)`);
  }
  return { count: Math.max(0, count), because };
}

// The dealer ask for a zone (U-038): the benchmark good
// priced by the ground, via the one pricing core. Null when
// the registry or the good is missing — a dealer with no
// registry quotes nothing rather than inventing a price.
function dealerAsk(zone) {
  const registry = MERCH_DATA.registry || null;
  const goodId = registry?.benchmarkGood || null;
  const item = goodId ? ITEMS[goodId] : null;
  if (!registry || !item || !zone) return null;
  const priced = blanketPriceFor(item, registry.blanketTerms || null, zone.kind);
  if (!priced) return null;
  return { item: goodId, price: priced.price, catalog: item.buyPrice, blanket: priced.blanket, discount: priced.discount };
}

function askBecause(ask, zone) {
  const name = ITEMS[ask.item]?.name || ask.item;
  return ask.blanket
    ? `dealer ask: $${ask.price} for ${name} on ${zone.label} — blanket terms −${Math.round(ask.discount * 100)}% off the $${ask.catalog} catalog (merch registry)`
    : `dealer ask: $${ask.price} for ${name} on ${zone.label} — the catalog ask; blanket terms reach merch-blanket ground only`;
}

export function dealCast(zone, hour, governor = null, dialOverrides = {}) {
  if (!zone) return [];
  const dials = mergeDials(dialOverrides);
  const meters = governor ? Factions.meters(governor) : null;
  const patrol = governor ? Factions.patrolPressure(governor) : null;
  const ctx = { kind: zone.kind, hour, meters, patrol, dials, memberCount: zone.memberCount };
  const rows = (dials.cast[zone.kind] || []).map((row) => ({ row, ...rowCount(row, ctx) }));
  // Heat puts the law on the ground in every zone — a state
  // row, not a table row, and it says so in its because.
  if (patrol && patrol.level >= dials.lawPatrolAt) {
    rows.push({
      row: { type: 'law', faction: 'LAW', base: patrol.level - 1, hours: [0, 24] },
      count: patrol.level - 1,
      because: [`patrol pressure level ${patrol.level} ≥ ${dials.lawPatrolAt} → the law stands ${patrol.level - 1} strong`],
    });
  }
  const specs = [];
  const claimed = new Set();
  for (const { row, count, because } of rows) {
    // U-038: every dealer the cast deals carries the ask for
    // the ground the whole cast stands on — computed once per
    // row, quoted in its because.
    const ask = row.type === 'dealer' ? dealerAsk(zone) : null;
    for (let k = 0; k < count; k += 1) {
      if (specs.length >= dials.maxPerZone) break;
      const roster = ROSTER_BY_TYPE[row.type];
      const named = Boolean(roster) && !claimed.has(row.type);
      if (named) claimed.add(row.type);
      specs.push({
        type: row.type,
        faction: row.faction,
        name: named ? roster.name : `${row.type}-${k + 1}`,
        npcId: named ? roster.id : null,
        named,
        because: ask ? [...because, askBecause(ask, zone)] : [...because],
        ...(ask ? {
          askItem: ask.item, askPrice: ask.price, askCatalog: ask.catalog, askBlanket: ask.blanket,
        } : {}),
      });
    }
  }
  return specs;
}

// ------------------------------------------------------------ placement
//
// Deterministic standing points inside a zone polygon: a
// fixed grid scan of the bbox (step is a module constant of
// the placement, not a tuning dial — it deals the same points
// every run), spawns spread evenly across the inside points.

const PLACEMENT_STEP_PX = 16;
const insideCache = new Map();

function insidePoints(zone) {
  if (insideCache.has(zone.id)) return insideCache.get(zone.id);
  const pts = [];
  const { minX, minY, maxX, maxY } = zone.bbox;
  for (let y = minY + PLACEMENT_STEP_PX / 2; y < maxY; y += PLACEMENT_STEP_PX) {
    for (let x = minX + PLACEMENT_STEP_PX / 2; x < maxX; x += PLACEMENT_STEP_PX) {
      if (pointInPolygon(x, y, zone.poly)) pts.push({ x, y });
    }
  }
  if (!pts.length) pts.push({ x: Math.round(zone.centroid.x), y: Math.round(zone.centroid.y) });
  insideCache.set(zone.id, pts);
  return pts;
}

function standingPoint(zone, index, total) {
  const pts = insidePoints(zone);
  const pick = Math.min(pts.length - 1, Math.floor(((index + 0.5) * pts.length) / Math.max(1, total)));
  return pts[pick];
}

// ------------------------------------------- identities (U-031)
//
// The routine table (client/data/npc-routines.json): each
// identity's circuit is a list of stops { activity, zone,
// anchor }. The stop an identity is on is dealt from the
// minute of the day — phase = floor(minute / cycleMinutes),
// offset by the identity's place in the table so the block's
// people are not synchronized — and the dialogue tag for a
// stop is `anchor#slug`, the package's own format.

export const NPC_ROUTINE_DIALS = {
  cycleMinutes: 30,        // each circuit stop lasts this long (an identity
                           // may carry its own cycleMinutes — vendors run 15)
  maxIdentitiesPerZone: 4, // hard cap on identity bodies per zone
};

export const NPC_IDENTITIES = ROUTINE_DATA.identities;

function routineDials(overrides = {}) {
  return { ...NPC_ROUTINE_DIALS, ...overrides };
}

// An identity's clock: its own cycleMinutes / offset from
// the table when it carries them (U-034 vendors), else the
// dial cycle and its place in the table.
function routineClock(identity, dialOverrides = {}, tableIndex = -1) {
  const dials = routineDials(dialOverrides);
  const offset = Number.isInteger(identity.offset)
    ? identity.offset
    : (tableIndex >= 0 ? tableIndex : Math.max(0, NPC_IDENTITIES.indexOf(identity)));
  const cycle = Number.isFinite(identity.cycleMinutes) && identity.cycleMinutes > 0
    ? identity.cycleMinutes
    : dials.cycleMinutes;
  return { cycle, offset };
}

// Where one identity stands at a minute of the day. Pure:
// same identity + minute in → same stop out, every run.
export function routineStateAt(identity, minuteOfDay, dialOverrides = {}, tableIndex = -1) {
  const { cycle, offset } = routineClock(identity, dialOverrides, tableIndex);
  const minute = ((Math.floor(minuteOfDay) % 1440) + 1440) % 1440;
  const phase = (Math.floor(minute / cycle) + offset) % identity.circuit.length;
  const stop = identity.circuit[phase];
  return {
    identityId: identity.id,
    slug: identity.slug,
    name: identity.name,
    role: identity.role,
    faction: identity.faction || null,
    activity: stop.activity,
    zoneId: stop.zone,
    anchor: stop.anchor,
    dialogueTag: `${stop.anchor}#${identity.slug}`,
    phase,
    cycleMinutes: cycle,
    minuteOfDay: minute,
    because: [
      `identity ${identity.id} (${identity.role}): circuit stop ${phase + 1}/${identity.circuit.length} — ${stop.activity} on ${stop.zone}`,
      `phase dealt from minute ${minute} (cycle ${cycle}m, offset ${offset}) — schedule, not a roll`,
    ],
  };
}

// Every identity's state at a minute of the day.
export function dealIdentities(minuteOfDay, dialOverrides = {}, data = ROUTINE_DATA) {
  return data.identities.map((identity, i) => routineStateAt(identity, minuteOfDay, dialOverrides, i));
}

// The identities whose routine puts them in a zone now.
export function identitiesInZone(zoneId, minuteOfDay, dialOverrides = {}, data = ROUTINE_DATA) {
  if (!zoneId) return [];
  const dials = routineDials(dialOverrides);
  return dealIdentities(minuteOfDay, dialOverrides, data)
    .filter((state) => state.zoneId === zoneId)
    .slice(0, dials.maxIdentitiesPerZone);
}

// ------------------------------------------- vendor cycles (U-034)
//
// A vendor identity's working layer, on top of its routine
// state: where the body stands for the stop (the spot), and
// the stock ledger. The stock is DEALT, folded from the
// day's start — movements land when a stop begins:
//
//   selling     hold-out: the crate goes out on the blanket
//               (held = crate stock, crate = 0)
//   restocking  the stop just ended sells its dealt count
//               (soldPerStop, from the vendor's data — a
//               routine number, not a roll); the unsold
//               returns to the crate; the crate refills to
//               parStock from the alley supply
//   idle        nothing moves; the stock sits in the crate
//
// Buckets are conserved: crate + held + alley + soldTotal
// is the day's opening total at every minute. Each movement
// is a ledger record in the shape v1-economy.js keeps its
// history in (reason + source + item quantity) — but NOT in
// the Economy itself: its item catalog is a closed
// player-inventory list that rejects the vendor's line as
// an unknown item, and its single pool is the player's.
// Gap spec: receipts/U-034-laneC.md. Until the catalog or
// the Economy grows a vendor account, this ledger is the
// tracking record, shaped to fold into that history.

export const VENDOR_CYCLES = MERCH_DATA.vendorCycles || [];

// The game's street-side standing convention: street-side
// points sit at road edge + 16 (map.js snapToStreet,
// v1-merch.js SIDEWALK_OFFSET). A south-side zone's north
// edge IS the road edge, so +16 from it is the sidewalk.
const STREET_SIDE_PX = 16;

export function vendorRecordFor(identityId, merchData = MERCH_DATA) {
  return (merchData.vendorCycles || []).find((v) => v.identityId === identityId) || null;
}

function nearestInsidePoint(zone, tx, ty) {
  const pts = insidePoints(zone);
  let best = pts[0];
  let bestD = Infinity;
  for (const p of pts) {
    const d = (p.x - tx) * (p.x - tx) + (p.y - ty) * (p.y - ty);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

// Where the vendor stands for a routine stop: selling on
// the blanket row at her home along-position, restocking
// on the lane that crosses the block (laneY is measured
// data in her record), idle at the heart of the benches.
function vendorSpot(state, record) {
  const zone = zoneById(state.zoneId);
  if (!zone) return null;
  const along = record && Number.isFinite(record.homeAlongInZone) ? record.homeAlongInZone : 0.5;
  const homeX = zone.bbox.minX + along * (zone.bbox.maxX - zone.bbox.minX);
  if (state.activity === 'restocking') {
    return nearestInsidePoint(zone, homeX, record && Number.isFinite(record.laneY) ? record.laneY : zone.centroid.y);
  }
  if (state.activity === 'selling') {
    return nearestInsidePoint(zone, homeX, zone.bbox.minY + STREET_SIDE_PX);
  }
  return nearestInsidePoint(zone, zone.centroid.x, zone.centroid.y);
}

// The stock fold. Pure: same identity + record + minute
// in → same buckets and ledger out, every run.
export function vendorStockAt(identity, record, minuteOfDay, dialOverrides = {}, tableIndex = -1) {
  const { cycle, offset } = routineClock(identity, dialOverrides, tableIndex);
  const minute = ((Math.floor(minuteOfDay) % 1440) + 1440) % 1440;
  let crate = record.parStock;
  let held = 0;
  let alley = record.alleySupply;
  let soldTotal = 0;
  const ledger = [];
  const push = (k, movement, qty) => {
    if (qty <= 0) return;
    ledger.push({
      id: `vendor-stock-${ledger.length + 1}`,
      minute: k * cycle,
      movement,
      itemId: record.merch,
      qty,
      reason: 'vendor-cycle',
      source: `vendor:${identity.id}`,
      after: { crate, held, alley, soldTotal },
    });
  };
  const stopsBegun = Math.floor(minute / cycle);
  for (let k = 0; k <= stopsBegun; k += 1) {
    const stop = identity.circuit[(k + offset) % identity.circuit.length];
    if (stop.activity === 'selling') {
      const qty = crate;
      held += crate;
      crate = 0;
      push(k, 'hold-out', qty);
    } else if (stop.activity === 'restocking') {
      const sold = Math.min(record.soldPerStop, held);
      held -= sold;
      soldTotal += sold;
      push(k, 'sold', sold);
      const back = held;
      crate += held;
      held = 0;
      push(k, 'return', back);
      const take = Math.min(record.parStock - crate, alley);
      crate += take;
      alley -= take;
      push(k, 'refill', take);
    }
    // idle: nothing moves — the stock sits in the crate.
  }
  return { crate, held, alley, soldTotal, ledger };
}

// --------------------------------- train-fed vendors (U-037)
//
// The package's bench vendor, re-expressed under the
// chance doctrine. The package text rolled for his state
// — spawns with 30% 'hungry', respawns with 80%
// 'supplied' after a SkyTrain arrival — flat output
// rolls, banned. As built, his state is DEALT and
// DERIVED, never rolled:
//
//   - he starts the day with an empty slot, so he spawns
//     hungry ALWAYS — not 30% of the time; the day
//     starts unstocked, and that is a fact of the deal;
//   - a SkyTrain arrival at his station is INPUT: dealt
//     minutes, derived from the transit layer's vehicles
//     by arrivalsFromVehicleFrames (the same derivation
//     over the bundled sim or the live feed — the frames
//     share one shape), handed in by the caller like
//     U-035's weather and U-039's tax record. An arrival
//     while he is short fills his slot to par;
//   - sales come off the top good at his selling stops,
//     the U-034 idiom (movements land when a stop
//     begins; at a shared minute the train is processed
//     first — the fill lands, then the sale);
//   - his need state is READ OFF THE BOOKS: an empty
//     slot is 'hungry' (the blinking stomach is data on
//     the state, not a sprite decision), a stocked slot
//     is 'supplied', and every state names its cause —
//     the arrival minute that filled him, the next
//     train's minute while he waits. Same dealt day +
//     same arrivals in → same vendor out, every run.
//
// His goods are the package's slot verbatim: 5x 'Black
// Market' at the $12 catalog ask (the U-037 fixed price,
// U-036 data) and 3x 'Snacks' at $3 — both carried in
// his vendorCycles record, both registry lines, his
// stock in his own ledger under coordinator ruling (c),
// exactly like Tina's syringes.

// Derive dealt arrival minutes from transit vehicle
// frames. A frame is { minute, vehicles } with vehicles
// in the transit layer's own shape (updateSimulation's
// output and the repeater's decoded vehicles share it:
// kind, dwelling, atStopIndex, id). An arrival at a stop
// is a vehicle of the named kind NEWLY dwelling at that
// stop index — dwelling there in this frame, not in the
// previous one. Pure: same frames in → same minutes out.
export function arrivalsFromVehicleFrames(frames, stopIndex, kind = 'skytrain') {
  const dwellingBefore = new Set();
  const minutes = [];
  const ordered = [...(frames || [])].sort((a, b) => a.minute - b.minute);
  for (const frame of ordered) {
    const now = new Set();
    for (const v of frame.vehicles || []) {
      if (v && v.kind === kind && v.dwelling && v.atStopIndex === stopIndex) now.add(v.id);
    }
    for (const id of now) {
      if (!dwellingBefore.has(id)) minutes.push(frame.minute);
    }
    dwellingBefore.clear();
    for (const id of now) dwellingBefore.add(id);
  }
  return [...new Set(minutes)].sort((a, b) => a - b);
}

// A train-fed vendor's need, read off his books. Stock
// only ever enters his slot by train, so a stocked slot
// is a supplied vendor and an empty one is hungry —
// there is no third source to wonder about.
function needForTrainVendor({ heldTotal, lastRefillMinute, arrivalsSupplied, nextArrival, soldTotal }) {
  if (heldTotal > 0) {
    return {
      state: 'supplied',
      icon: 'crate',
      blink: false,
      because: [
        `stocked: ${heldTotal} in the slot`,
        `the minute-${lastRefillMinute} train filled it (arrival dealt by the transit layer)`,
      ],
    };
  }
  const because = [
    soldTotal > 0
      ? `sold through: the slot emptied after the minute-${lastRefillMinute} fill`
      : 'the day started with an empty slot — he spawns hungry',
  ];
  if (!arrivalsSupplied) because.push('no arrivals supplied — the dealt day-start state stands');
  else if (nextArrival !== null) because.push(`next train at minute ${nextArrival} — scoutable, dealt, not rolled`);
  else because.push('no more trains today in the dealt arrivals');
  return { state: 'hungry', icon: 'stomach', blink: true, because };
}

// The train-fed stock fold. Pure: same identity + record
// + minute + dealt arrivals in → same books out. The
// ledger is in the U-034 shape; every movement names its
// cause (the arrival that filled, the stop that sold).
export function trainVendorStockAt(identity, record, minuteOfDay, arrivals = null, dialOverrides = {}, tableIndex = -1) {
  const { cycle, offset } = routineClock(identity, dialOverrides, tableIndex);
  const minute = ((Math.floor(minuteOfDay) % 1440) + 1440) % 1440;
  const goods = record.goods || [];
  const par = {};
  const held = {};
  const soldByGood = {};
  for (const g of goods) { par[g.itemId] = g.parStock; held[g.itemId] = 0; soldByGood[g.itemId] = 0; }
  const parTotal = goods.reduce((n, g) => n + g.parStock, 0);
  const heldTotal = () => goods.reduce((n, g) => n + held[g.itemId], 0);
  let soldTotal = 0;
  let lastRefillMinute = null;
  const ledger = [];
  const push = (atMinute, movement, itemId, qty, reason, source) => {
    if (qty <= 0) return;
    ledger.push({
      id: `train-stock-${ledger.length + 1}`,
      minute: atMinute,
      movement,
      itemId,
      qty,
      reason,
      source,
      after: { held: { ...held }, soldTotal },
    });
  };
  const dealtArrivals = [...new Set((arrivals || [])
    .map((a) => Math.floor(a))
    .filter((a) => Number.isFinite(a) && a >= 0 && a <= minute))]
    .sort((a, b) => a - b);
  const runArrival = (atMinute) => {
    if (heldTotal() >= parTotal) return; // at par: the train passes, nothing to fill
    for (const g of goods) {
      const qty = par[g.itemId] - held[g.itemId];
      if (qty > 0) {
        held[g.itemId] += qty;
        push(atMinute, 'train-refill', g.itemId, qty, 'skytrain-arrival', `transit:skytrain@${record.stationStop}`);
      }
    }
    lastRefillMinute = atMinute;
  };
  const stopsBegun = Math.floor(minute / cycle);
  let ai = 0;
  for (let k = 0; k <= stopsBegun; k += 1) {
    const stopMinute = k * cycle;
    while (ai < dealtArrivals.length && dealtArrivals[ai] <= stopMinute) {
      runArrival(dealtArrivals[ai]);
      ai += 1;
    }
    const stop = identity.circuit[(k + offset) % identity.circuit.length];
    if (stop.activity === 'selling') {
      let toSell = Math.min(record.soldPerStop || 0, heldTotal());
      for (const g of goods) {
        if (toSell <= 0) break;
        const qty = Math.min(toSell, held[g.itemId]);
        if (qty > 0) {
          held[g.itemId] -= qty;
          soldByGood[g.itemId] += qty;
          soldTotal += qty;
          toSell -= qty;
          push(stopMinute, 'sold', g.itemId, qty, 'vendor-cycle', `vendor:${identity.id}`);
        }
      }
    }
  }
  while (ai < dealtArrivals.length) {
    runArrival(dealtArrivals[ai]);
    ai += 1;
  }
  const futureArrivals = (arrivals || [])
    .map((a) => Math.floor(a))
    .filter((a) => Number.isFinite(a) && a > minute)
    .sort((a, b) => a - b);
  const need = needForTrainVendor({
    heldTotal: heldTotal(),
    lastRefillMinute,
    arrivalsSupplied: arrivals !== null && arrivals !== undefined,
    nextArrival: futureArrivals.length > 0 ? futureArrivals[0] : null,
    soldTotal,
  });
  return { held, par, soldTotal, soldByGood, lastRefillMinute, ledger, need };
}

// Enrich a routine state with its vendor layer: the spot
// computed from THE STATE GIVEN (so a weather-overridden
// state spots at its destination — U-035), and the stock
// fold, which is dealt from the identity's circuit and does
// not move with the weather: the override moves bodies,
// not books.
function enrichVendorState(state, identity, minuteOfDay, dialOverrides = {}, tableIndex = -1, merchData = MERCH_DATA, extras = {}) {
  const record = vendorRecordFor(identity.id, merchData);
  if (!record) return state;
  if (record.feed === 'train') {
    // U-037: the train-fed vendor's books fold from the
    // dealt arrivals (extras.arrivals — the caller's
    // transit-derived minutes, or unsupplied, in which
    // case the day-start state stands), and his need
    // state rides on the vendor block.
    const stock = trainVendorStockAt(identity, record, minuteOfDay, extras.arrivals, dialOverrides, tableIndex);
    return {
      ...state,
      vendor: {
        merch: record.merch || record.goods[0].itemId,
        goods: record.goods.map((g) => ({ ...g, held: stock.held[g.itemId] || 0 })),
        spot: vendorSpot(state, record),
        stock: {
          held: stock.held, par: stock.par,
          soldTotal: stock.soldTotal, lastRefillMinute: stock.lastRefillMinute,
        },
        need: stock.need,
        ledger: stock.ledger,
      },
    };
  }
  const stock = vendorStockAt(identity, record, minuteOfDay, dialOverrides, tableIndex);
  return {
    ...state,
    vendor: {
      merch: record.merch,
      spot: vendorSpot(state, record),
      stock: { crate: stock.crate, held: stock.held, alley: stock.alley, soldTotal: stock.soldTotal },
      ledger: stock.ledger,
    },
  };
}

// One vendor's full state at a minute: the routine state,
// its spot, and its stock. An identity with no vendor
// record returns the plain routine state with vendor null.
export function vendorStateAt(identity, minuteOfDay, dialOverrides = {}, tableIndex = -1, merchData = MERCH_DATA, extras = {}) {
  const state = routineStateAt(identity, minuteOfDay, dialOverrides, tableIndex);
  const record = vendorRecordFor(identity.id, merchData);
  if (!record) return { ...state, vendor: null };
  return enrichVendorState(state, identity, minuteOfDay, dialOverrides, tableIndex, merchData, extras);
}

// Every dealt vendor's state at a minute of the day.
export function dealVendorStates(minuteOfDay, dialOverrides = {}, routineData = ROUTINE_DATA, merchData = MERCH_DATA, extras = {}) {
  return (merchData.vendorCycles || [])
    .map((record) => routineData.identities.find((i) => i.id === record.identityId))
    .filter(Boolean)
    .map((identity) => vendorStateAt(
      identity, minuteOfDay, dialOverrides,
      routineData.identities.indexOf(identity), merchData, extras,
    ));
}

// ------------------------------------------- weather overrides (U-035)
//
// The package's law, composed from three readable inputs —
// the weather state, the zone record, and the dealt state:
//
//   dealer        adjusts in place: huddles on the benches
//   vendor/crowd  seeks cover: Carnegie Community Centre
//   alley stops   vacated — nobody stands in the lane in
//                 the rain unless the zone record allows
//   open anchors  a stop in a zone whose compiled rules
//                 name an indoor anchor that stays open
//                 (the NW corner's big pharmacy) stands as
//                 dealt — the pharmacy remains open
//
// Outreach, security, and the law work in the rain; their
// states pass through unmoved. The decision for a state is
// pure, and applying it never re-deals: the dealt fields
// stay, zoneId/activity move, and the move is recorded on
// the state as `weatherOverride` with its destination and
// its because. Weather cleared → the same function returns
// the dealt states untouched, exactly.

export const NPC_WEATHER_DIALS = {
  coverZoneId: 'carnegie_sw',    // seek-cover destination (Carnegie CC)
  coverActivity: 'under-cover',
  huddleZoneId: 'benches_south', // dealers huddle near the benches
  huddleActivity: 'huddling',
  huddleRoles: ['dealer'],       // adjust in place
  coverRoles: ['vendor', 'regular'], // seek cover (identities by
                                 // role, the cast by type — the
                                 // crowd is the cast's 'regular')
  alleyActivities: ['restocking'], // stops that stand in the lane
  openAnchorPattern: 'pharmacy', // zone rules naming this anchor
                                 // keep the stop open in the rain
};

function weatherDials(overrides = {}) {
  return { ...NPC_WEATHER_DIALS, ...overrides };
}

// Normalize a weather input: a day.js snapshot, a
// survivalEffects() surface, or a plain { raining, condition }
// — the three shapes the host can honestly hold. Returns
// null when no weather was supplied at all.
export function weatherStateOf(weather) {
  if (!weather) return null;
  const fx = weather.effects || weather;
  const condition = fx.condition || weather.weatherPhase || weather.condition || null;
  const raining = typeof fx.raining === 'boolean'
    ? fx.raining
    : (condition === 'rain' || condition === 'drizzle' || condition === 'storm');
  return { raining, condition };
}

// A zone whose compiled rules name an indoor anchor that
// remains open in the rain (corners.json: the NW corner's
// rules name the big pharmacy). Read from the record, not
// from a list kept here.
function zoneStaysOpen(zone, dials) {
  if (!zone || !Array.isArray(zone.rules)) return false;
  const needle = String(dials.openAnchorPattern).toLowerCase();
  return zone.rules.some((rule) => String(rule).toLowerCase().includes(needle));
}

// The weather decision for one dealt state (a routine state
// or a cast spec — both carry role/type + zoneId). Pure.
export function weatherDecisionFor(state, weather, dialOverrides = {}) {
  const dials = weatherDials(dialOverrides);
  const w = weatherStateOf(weather);
  const role = state.role || state.type || null;
  const from = { zoneId: state.zoneId || null, activity: state.activity || state.type || null };
  const stay = (action, because) => ({
    action, from, to: { ...from }, destinationZoneId: from.zoneId, alleyVacated: false,
    condition: w ? w.condition : null, because,
  });
  if (!w) return stay('none', ['no weather supplied — the dealt state stands']);
  if (!w.raining) return stay('none', [`weather ${w.condition || 'clear'}: not raining — the dealt state stands`]);
  const zone = state.zoneId ? zoneById(state.zoneId) : null;
  if (zoneStaysOpen(zone, dials)) {
    return stay('stay-open-anchor', [
      `rain (${w.condition}): ${zone.id}'s compiled rules name the ${dials.openAnchorPattern} — the anchor remains open, the stop stands`,
    ]);
  }
  if (state.zoneId === dials.coverZoneId) {
    return stay('stay-under-cover', [
      `rain (${w.condition}): already under cover at ${dials.coverZoneId} — the stop stands`,
    ]);
  }
  if (role && dials.huddleRoles.includes(role)) {
    return {
      action: 'huddle',
      from,
      to: { zoneId: dials.huddleZoneId, activity: dials.huddleActivity },
      destinationZoneId: dials.huddleZoneId,
      alleyVacated: false,
      condition: w.condition,
      because: [
        `rain (${w.condition}): ${role} adjusts in place — huddle near the benches (${dials.huddleZoneId})`,
      ],
    };
  }
  if (role && dials.coverRoles.includes(role)) {
    const alleyVacated = dials.alleyActivities.includes(state.activity);
    return {
      action: 'cover',
      from,
      to: { zoneId: dials.coverZoneId, activity: dials.coverActivity },
      destinationZoneId: dials.coverZoneId,
      alleyVacated,
      condition: w.condition,
      because: [
        `rain (${w.condition}): ${role} seeks cover at ${dials.coverZoneId} (Carnegie CC)`,
        ...(alleyVacated ? [`the ${state.activity} stop stands in the lane — alleys empty in the rain, the stop is vacated`] : []),
      ],
    };
  }
  return stay('none', [
    `rain (${w.condition}): ${role || 'unroled'} works in the rain — the dealt state stands`,
  ]);
}

// Apply the decision to one dealt state. Moved states keep
// every dealt field (the dialogue tag stays the person's —
// their lines do not change because it rains); zoneId and
// activity move to the destination and the decision rides
// on the state as `weatherOverride`. Unmoved states are
// returned as-is.
export function applyWeatherOverride(state, weather, dialOverrides = {}) {
  const decision = weatherDecisionFor(state, weather, dialOverrides);
  if (decision.action !== 'huddle' && decision.action !== 'cover') return state;
  return {
    ...state,
    zoneId: decision.to.zoneId,
    activity: decision.to.activity,
    because: [...(state.because || []), ...decision.because],
    weatherOverride: decision,
  };
}

export function applyWeatherOverrides(states, weather, dialOverrides = {}) {
  return states.map((state) => applyWeatherOverride(state, weather, dialOverrides));
}

// The cast form of the same law (U-028 specs): every spec is
// annotated with its decision as `weatherOverride`, the
// decision carrying `standsHere` — false when the body has
// gone to its destination zone, where the population layer
// (identities, below) is the conserved record. No weather
// or no rain → the specs pass through untouched.
export function overrideCastSpecs(zone, specs, weather, dialOverrides = {}) {
  const w = weatherStateOf(weather);
  if (!w || !w.raining || !zone) return specs;
  return specs.map((spec) => {
    const decision = weatherDecisionFor({ ...spec, zoneId: zone.id }, weather, dialOverrides);
    const standsHere = decision.action !== 'huddle' && decision.action !== 'cover'
      ? true
      : decision.to.zoneId === zone.id;
    return { ...spec, weatherOverride: { ...decision, standsHere } };
  });
}

// The whole named population at a minute: every identity's
// routine state, vendor-enriched where a record exists,
// weather-overridden when a weather state is supplied. This
// is the population the override law governs — persistent
// people, conserved across zones: a moved body leaves its
// dealt zone and stands at its named destination.
export function populationStatesAt(minuteOfDay, options = {}) {
  const data = options.data || ROUTINE_DATA;
  const merchData = options.merchData || MERCH_DATA;
  return data.identities.map((identity, i) => {
    let state = routineStateAt(identity, minuteOfDay, options.routineDials || {}, i);
    if (options.weather) {
      state = applyWeatherOverride(state, options.weather, options.weatherDials || {});
    }
    if (vendorRecordFor(identity.id, merchData)) {
      state = enrichVendorState(state, identity, minuteOfDay, options.routineDials || {}, i, merchData, { arrivals: options.arrivals });
    }
    return state;
  });
}

// The population standing in a zone at a minute, weather
// applied — who is actually here now.
export function populationInZone(zoneId, minuteOfDay, options = {}) {
  if (!zoneId) return [];
  const dials = routineDials(options.routineDials || {});
  return populationStatesAt(minuteOfDay, options)
    .filter((state) => state.zoneId === zoneId)
    .slice(0, dials.maxIdentitiesPerZone);
}

// ------------------------------------------- bar crowds (U-033)
//
// A bar crowd record (npc-routines.json `barCrowds`) deals
// its bodies at a place's entrance on its days inside its
// minute window. The window may run past midnight
// (endMinute 1500 = 01:00): the tail after midnight belongs
// to the start day's crowd — Friday's kids are still at the
// door at 00:30 Saturday, and gone by 01:00. Every body in
// a crowd shares one movement record (they linger together)
// and one dialogue group tag (their lines overlap). The
// crowd is place-anchored population, dealt alongside the
// zone population — the host merges the bodies into the
// world (integration note in receipts/U-033-laneC.md).

export const BAR_CROWDS = ROUTINE_DATA.barCrowds || [];

export const BAR_CROWD_DIALS = {
  lingerSpreadPx: 16, // each kid stands this far either side of the door
  lingerDropPx: 14,   // and this far street-side of it
};

// The weekday (0 = Sunday … 5 = Friday) of a vancouverNow()
// reading, from its own date fields — the day cycle's clock
// is the only calendar the game keeps.
export function weekdayOf(now) {
  return new Date(Date.UTC(now.year, now.month - 1, now.day)).getUTCDay();
}

function barCrowdActive(rec, weekday, minute) {
  if (rec.days.includes(weekday) && minute >= rec.startMinute
    && minute < Math.min(rec.endMinute, 1440)) return true;
  if (rec.endMinute > 1440 && rec.days.includes((weekday + 6) % 7)
    && minute < rec.endMinute - 1440) return true;
  return false;
}

// Deal every bar crowd standing at a weekday + minute.
// Input: { weekday, minuteOfDay } or { now } with a
// vancouverNow()-shaped reading (weekday and minute are
// derived from it). Pure: same night in → same crowd out.
export function dealBarCrowds(input = {}, dialOverrides = {}, data = ROUTINE_DATA) {
  const dials = { ...BAR_CROWD_DIALS, ...dialOverrides };
  const weekday = input.weekday !== undefined
    ? input.weekday
    : (input.now ? weekdayOf(input.now) : null);
  const minute = input.minuteOfDay !== undefined
    ? Math.floor(input.minuteOfDay)
    : (input.now ? input.now.hour * 60 + input.now.minute : null);
  if (weekday === null || minute === null) return [];
  const bodies = [];
  for (const rec of data.barCrowds || []) {
    if (!barCrowdActive(rec, weekday, minute)) continue;
    for (let k = 0; k < rec.count; k += 1) {
      bodies.push({
        id: `${rec.id}:${rec.role}:${k + 1}`,
        crowdId: rec.id,
        place: rec.place,
        role: rec.role,
        routine: rec.routine,
        name: `${rec.role}-${k + 1}`,
        named: false,
        dialogueTag: `${rec.anchor}#${rec.group}`,
        anchor: rec.anchor,
        group: rec.group,
        x: rec.entrance.x + (k - (rec.count - 1) / 2) * 2 * dials.lingerSpreadPx,
        y: rec.entrance.y + dials.lingerDropPx,
        entrance: { ...rec.entrance },
        movement: {
          pattern: 'linger',
          anchor: 'entrance',
          leavesAtMinute: rec.endMinute % 1440,
          sharedWith: rec.count,
        },
        because: [
          `bar crowd ${rec.id}: ${rec.place} deals ${rec.count} ${rec.role}s on day(s) ${rec.days.join('/')} from minute ${rec.startMinute} to ${rec.endMinute}`,
          `weekday ${weekday}, minute ${minute}: inside the window — lingering at the entrance, gone by minute ${rec.endMinute % 1440}`,
        ],
      });
    }
  }
  return bodies;
}

// ------------------------------------------- stall crowds (Wave-3)
//
// The dealing stall stands on open street: zoneAtAll
// returns no zone at Pigeon Park, so the zone-scoped cast
// above deals NOBODY within witness range of a serve — a
// witnessed serve was geometrically impossible (S6a
// receipt, named gap 1; Session Two F2). The fix is cast,
// not witness math: a stall crowd record (npc-routines.json
// `stallCrowds`) deals the people a trading stall implies,
// by the census's own rules — hour-scoped, deterministic,
// no rolls, every body carrying its because:
//
//   - the QUEUE: buyers waiting where the jam queue is
//     drawn (the record carries the queue's own offsets).
//     They face the stall; a serve happens in front of
//     them, and the reaction table reads them as the
//     civilians they are (dealing → watch).
//   - a LOOKOUT across the street, facing the stall —
//     DEALERS faction: he watches the street, and the
//     table has him ignore the sale itself.
//   - PASSERS-BY on the stall's own street, rotating by
//     dealt 30-minute phases (the routine cycle's own
//     period): who passes is dealt from the record's
//     roster, never rolled. The corner-store guard walks
//     his break here and watches the corner (his record
//     says watching: he faces the stall — SECURITY reads
//     dealing as report); the rest face along the street.
//
// Windows wrap midnight like the bar crowds': endMinute
// 1740 = 05:00, and the tail after midnight belongs to
// the start day's crowd. Outside the window the stall's
// street deals empty — the control case stays honest.

export const STALL_CROWDS = ROUTINE_DATA.stallCrowds || [];

function stallCrowdActive(rec, minute) {
  if (rec.endMinute > 1440) return minute >= rec.startMinute || minute < rec.endMinute - 1440;
  return minute >= rec.startMinute && minute < rec.endMinute;
}

function faceToward(from, to) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

// Deal every stall crowd standing at a minute of the day.
// Pure: same minute in → same cast out.
export function dealStallCrowds(input = {}, data = ROUTINE_DATA) {
  const minute = input.minuteOfDay !== undefined
    ? Math.floor(input.minuteOfDay)
    : (input.now ? input.now.hour * 60 + input.now.minute : null);
  if (minute === null || !Number.isFinite(minute)) return [];
  const bodies = [];
  for (const rec of data.stallCrowds || []) {
    if (!stallCrowdActive(rec, minute)) continue;
    const stall = rec.stall;
    const windowLine = `stall crowd ${rec.id}: ${rec.place} deals its cast from minute ${rec.startMinute} to ${rec.endMinute}; minute ${minute} is inside the window`;
    for (let k = 0; k < rec.queue.count; k += 1) {
      const x = stall.x + rec.queue.dx;
      const y = stall.y + rec.queue.dy + k * rec.queue.spacing;
      bodies.push({
        id: `${rec.id}:buyer:${k + 1}`,
        crowdId: rec.id,
        place: rec.place,
        role: 'buyer',
        type: 'regular',
        name: `buyer-${k + 1}`,
        named: false,
        faction: null,
        standing: true,
        x, y,
        facing: faceToward({ x, y }, stall),
        because: [
          windowLine,
          `a queue is people: buyer ${k + 1} waits at the jam queue's own offset (${rec.queue.dx}, ${rec.queue.dy + k * rec.queue.spacing}) from the stall, facing it`,
        ],
      });
    }
    {
      const x = stall.x + rec.lookout.dx;
      const y = stall.y + rec.lookout.dy;
      bodies.push({
        id: `${rec.id}:lookout`,
        crowdId: rec.id,
        place: rec.place,
        role: 'lookout',
        type: 'lookout',
        name: 'lookout',
        named: false,
        faction: 'DEALERS',
        standing: true,
        x, y,
        facing: faceToward({ x, y }, stall),
        because: [
          windowLine,
          'the lookout stands across the street facing the stall — the dealer\'s own eyes, watching the street',
        ],
      });
    }
    const pb = rec.passersBy;
    if (pb && stallCrowdActive({ startMinute: rec.startMinute, endMinute: pb.endMinute }, minute)) {
      const phase = Math.floor(minute / pb.phaseMinutes);
      for (let s = 0; s < pb.spots.length; s += 1) {
        const member = pb.roster[(phase + s) % pb.roster.length];
        const x = stall.x + pb.spots[s].dx;
        const y = stall.y + pb.spots[s].dy;
        bodies.push({
          id: `${rec.id}:passer:${member.name}`,
          crowdId: rec.id,
          place: rec.place,
          role: member.type,
          type: member.type,
          name: member.name,
          named: false,
          faction: member.faction,
          standing: true,
          x, y,
          facing: member.watching ? faceToward({ x, y }, stall) : 0,
          because: [
            windowLine,
            `passer-by phase ${phase} (dealt ${pb.phaseMinutes}-minute rotation) puts ${member.name} (${member.type}) on the stall's street at spot ${s + 1}${member.watching ? ' — on his break, watching the corner: he faces the stall' : ' — facing along the street'}`,
          ],
        });
      }
    }
  }
  return bodies;
}

// ------------------------------------------- grandmothers (Wave-3)
//
// The court's bodies. Until Wave-3 the grandmothers
// existed as a dialogue tree, a summons state, and a
// synthetic name at the court anchor — but no grandmother
// BODY stood in the cast, so the waves data's bench-sight
// trigger ("selling within sight of the benches") and
// Lane G's reaction-table role row had nobody to attach
// to (S6a receipt, named gap 3). The records
// (npc-routines.json `grandmothers`) deal them like the
// other place-anchored casts: at the bench corners (the
// zone centroid ± the record's offsets, facing the
// centroid — they watch their ground), daytime-weighted
// by dealt windows that thin honestly into the evening
// and empty at night. Role 'grandmother' is the whole
// point: the reaction table's first row is theirs.

export const GRANDMOTHERS = ROUTINE_DATA.grandmothers || [];

// Deal every grandmother standing at a minute of the
// day. Pure: same minute in → same court out.
export function dealGrandmothers(input = {}, data = ROUTINE_DATA) {
  const minute = input.minuteOfDay !== undefined
    ? Math.floor(input.minuteOfDay)
    : (input.now ? input.now.hour * 60 + input.now.minute : null);
  if (minute === null || !Number.isFinite(minute)) return [];
  const bodies = [];
  for (const rec of data.grandmothers || []) {
    const win = (rec.windows || []).find((w) => minute >= w.startMinute && minute < w.endMinute);
    if (!win) continue;
    for (const zone of zonesByKind(rec.zoneKind)) {
      const count = Math.min(win.count, rec.offsets.length);
      for (let k = 0; k < count; k += 1) {
        const [dx, dy] = rec.offsets[k];
        const x = Math.round(zone.centroid.x + dx);
        const y = Math.round(zone.centroid.y + dy);
        bodies.push({
          id: `${rec.id}:${zone.id}:${k + 1}`,
          crowdId: rec.id,
          place: rec.place,
          role: 'grandmother',
          type: 'grandmother',
          name: `grandmother-${k + 1}`,
          named: false,
          faction: null,
          standing: true,
          zoneId: zone.id,
          x, y,
          // She faces her ground: toward the centroid
          // from where she stands; a body on the centroid
          // itself faces down, the block's reading dir.
          facing: (dx === 0 && dy === 0) ? 'down' : Math.atan2(-dy, -dx),
          because: [
            `grandmother record ${rec.id}: ${rec.place} deals ${win.count} grandmother(s) from minute ${win.startMinute} to ${win.endMinute}; minute ${minute} is inside the window`,
            `she stands at the bench corner (${dx >= 0 ? '+' : ''}${dx}, ${dy >= 0 ? '+' : ''}${dy}) from the ${zone.id} centroid, facing the ground she watches`,
          ],
        });
      }
    }
  }
  return bodies;
}

// ------------------------------------------- dealer court (Wave-4)
//
// The Connection's body. The dealer-court tree (Lane E)
// and its goof mouth (Last Remainders) were wired with no
// cast body to open them — proven only through the loop's
// startDialogue seam (LAST-REMAINDERS, named remainder).
// The bible gives the court a holder and a seat: THE
// CONNECTION sits above the blanket (§3: "Room: the
// blanket, and above it the Connection's court"), the
// bank's court lines (dlg-044..049) are all zoned
// merch_block_main_east at night, and Act III's set piece
// fixes the hour — "the court sits at midnight." The
// record (npc-routines.json `dealerCourt`) deals him like
// the grandmothers: place-anchored at his zone's centroid
// (his table), hour-scoped (23:00–01:00 around the
// sitting), finite, no rolls. Dusty's word is the door;
// this body is who the audience is taken with — the
// loop's interact routes type 'connection' to the
// dealer-court tree (v1-entities.js).

export const DEALER_COURT = ROUTINE_DATA.dealerCourt || [];

// Deal the court's holder at a minute of the day. Pure:
// same minute in → same court out.
export function dealDealerCourt(input = {}, data = ROUTINE_DATA) {
  const minute = input.minuteOfDay !== undefined
    ? Math.floor(input.minuteOfDay)
    : (input.now ? input.now.hour * 60 + input.now.minute : null);
  if (minute === null || !Number.isFinite(minute)) return [];
  const bodies = [];
  for (const rec of data.dealerCourt || []) {
    const win = (rec.windows || []).find((w) => (w.endMinute > 1440
      ? minute >= w.startMinute || minute < w.endMinute - 1440
      : minute >= w.startMinute && minute < w.endMinute));
    if (!win) continue;
    const zone = zoneById(rec.zoneId);
    if (!zone) continue;
    const count = Math.min(win.count, rec.offsets.length);
    for (let k = 0; k < count; k += 1) {
      const [dx, dy] = rec.offsets[k];
      const x = Math.round(zone.centroid.x + dx);
      const y = Math.round(zone.centroid.y + dy);
      bodies.push({
        id: `${rec.id}:${zone.id}`,
        crowdId: rec.id,
        place: rec.place,
        role: 'connection',
        type: 'connection',
        name: rec.name,
        named: true,
        faction: 'DEALERS',
        standing: true,
        zoneId: zone.id,
        x, y,
        // He sits at his table: on the centroid itself he
        // faces down, the block's reading direction; off
        // it, he faces his ground like the grandmothers do.
        facing: (dx === 0 && dy === 0) ? 'down' : Math.atan2(-dy, -dx),
        because: [
          `dealer-court record ${rec.id}: ${rec.place} deals its holder from minute ${win.startMinute} to ${win.endMinute} (the court sits at midnight); minute ${minute} is inside the window`,
          'the Connection holds the dealer-court: the bank\'s court lines (dlg-044..049) carry his role and this zone; Dusty\'s word is the door, his ear is the court',
        ],
      });
    }
  }
  return bodies;
}

// ------------------------------------------- tribes (Wave-4)
//
// The flags get bodies. The goof economy's third rung —
// a tribe member hears the word and no grandmother is in
// earshot, so the answer goes physical — was named, not
// built (LAST-REMAINDERS): the shipped cast dealt no
// tribe-typed bodies, so the rung had no hearers. The
// bible places all three flags (§3, and the tribes' own
// bank lines): ROCK holds the east blanket (dlg-108),
// DOWN holds the benches (dlg-109), SIDE holds the north
// corners (dlg-110). The records (npc-routines.json
// `tribes`) deal two bodies per flag at its zone, at the
// flag's own hours — the blanket's dealing hours for
// rock, the night watch from dusk for down, the night
// shift for side — place-anchored like the grandmothers,
// finite, no rolls. Typing is the point: role/type
// 'tribe', a `tribe` field naming the flag, faction
// DEALERS (three flags, one blanket, one tax — dlg-049),
// so Lane G's reaction table reads them on the DEALERS
// rows and the goof's hearer resolution can find them by
// the tribe field.

export const TRIBES = ROUTINE_DATA.tribes || [];

// Deal every tribe body standing at a minute of the day.
// Pure: same minute in → same flags out.
export function dealTribes(input = {}, data = ROUTINE_DATA) {
  const minute = input.minuteOfDay !== undefined
    ? Math.floor(input.minuteOfDay)
    : (input.now ? input.now.hour * 60 + input.now.minute : null);
  if (minute === null || !Number.isFinite(minute)) return [];
  const bodies = [];
  for (const rec of data.tribes || []) {
    const win = (rec.windows || []).find((w) => (w.endMinute > 1440
      ? minute >= w.startMinute || minute < w.endMinute - 1440
      : minute >= w.startMinute && minute < w.endMinute));
    if (!win) continue;
    const zone = zoneById(rec.zoneId);
    if (!zone) continue;
    const count = Math.min(win.count, rec.offsets.length);
    for (let k = 0; k < count; k += 1) {
      const [dx, dy] = rec.offsets[k];
      const x = Math.round(zone.centroid.x + dx);
      const y = Math.round(zone.centroid.y + dy);
      bodies.push({
        id: `${rec.id}:${zone.id}:${k + 1}`,
        crowdId: rec.id,
        place: rec.place,
        role: 'tribe',
        type: 'tribe',
        tribe: rec.tribe,
        name: `${rec.tribe}-${k + 1}`,
        named: false,
        faction: 'DEALERS',
        standing: true,
        zoneId: zone.id,
        x, y,
        facing: (dx === 0 && dy === 0) ? 'down' : Math.atan2(-dy, -dx),
        because: [
          `tribe record ${rec.id}: ${rec.tribe} holds ${rec.place} from minute ${win.startMinute} to ${win.endMinute}; minute ${minute} is inside the window`,
          `${rec.tribe} body ${k + 1} stands at (${dx >= 0 ? '+' : ''}${dx}, ${dy >= 0 ? '+' : ''}${dy}) from the ${zone.id} centroid, facing the ground the flag holds`,
        ],
      });
    }
  }
  return bodies;
}

// ------------------------------------------- the street, alive (WO-10)
//
// Density + the real corners. The records live in
// client/data/street-life.json and deal like every other
// place-anchored cast in this file: finite, hour-scoped,
// no rolls, every body carrying its because. RFC-004 as
// corrected by its GOVERNING addendum ("portray the block
// specifically", 2026-11-23) rules the whole section: the
// block is portrayed SPECIFICALLY — Zack's firsthand
// corner directions are authored design input, and the
// people standing the corners are NAMED, VARIED
// individuals (each record's `people` roster: name,
// community, languages, look, voice, goal). Identity
// informs self-presentation, community ties, language and
// context ONLY — it never determines criminality,
// hostility, intelligence, equipment or moral worth:
// windows, counts, prices, roles and reactions are dealt
// from the record's place/role data exactly as if the
// people were unnamed (the wo10 suite proves it by
// dealing against people-stripped data).

export const STREET_LIFE_DIALS = {
  // The corner price of a pack of smokes at the smokes
  // corners — cheap is the corner's whole point (the
  // catalog's cigarettes carry buyPrice 7 in v1-economy).
  smokesPrice: 4,
  smokesItem: 'cigarettes',
  // The conga line (data: street-life.json congaLines):
  // count dealt by the day from a finite range, spacing
  // and speed as dials. 13 + (daySeed mod 13) → 13..25.
  congaCountBase: 13,
  congaCountRange: 13,
  // (v13 integration: restated on the life-size frame —
  // 30 px spacing = 3.75 m → 120; 1,200 px/min = 150 m/min
  // → 4,797. Same real line, same real pace.)
  congaSpacingPx: 120,
  congaSpeedPxPerMin: 4797,
};

export const STREET_CORNERS = STREET_DATA.streetCorners || [];
export const SERVICE_DOORS = STREET_DATA.serviceDoors || [];
export const STREET_CREWS = STREET_DATA.streetCrews || [];
export const CONGA_LINES = STREET_DATA.congaLines || [];

// A record window may wrap midnight (endMinute > 1440:
// the tail after midnight belongs to the start day).
function streetWindowAt(rec, minute) {
  return (rec.windows || []).find((w) => (w.endMinute > 1440
    ? minute >= w.startMinute || minute < w.endMinute - 1440
    : minute >= w.startMinute && minute < w.endMinute)) || null;
}

function streetMinuteOf(input) {
  if (input.minuteOfDay !== undefined) return Math.floor(input.minuteOfDay);
  if (input.now) return input.now.hour * 60 + input.now.minute;
  return null;
}

// Deal the corner casts (smokes sellers, hustlers) and the
// crew/mutant presences: one record shape, one dealer.
// Pure: same minute in → same street out.
export function dealStreetCorners(input = {}, data = STREET_DATA) {
  const minute = streetMinuteOf(input);
  if (minute === null || !Number.isFinite(minute)) return [];
  const bodies = [];
  const dealRecord = (rec, source) => {
    const win = streetWindowAt(rec, minute);
    if (!win) return;
    const count = Math.min(win.count, rec.offsets.length);
    for (let k = 0; k < count; k += 1) {
      const [dx, dy] = rec.offsets[k];
      const x = Math.round(rec.anchor.x + dx);
      const y = Math.round(rec.anchor.y + dy);
      // The person is attached AFTER every mechanical
      // field above is settled — name, community,
      // languages, look, voice, goal are who is standing
      // there, never why the corner deals them.
      const person = (rec.people || [])[k] || null;
      bodies.push({
        id: `${rec.id}:${k + 1}`,
        crowdId: rec.id,
        source,
        place: rec.place,
        role: rec.role,
        type: rec.type,
        name: person ? person.name : `${rec.role}-${k + 1}`,
        named: Boolean(person),
        ...(person ? {
          community: person.community, languages: person.languages,
          look: person.look, voice: person.voice, goal: person.goal,
        } : {}),
        faction: rec.faction ?? null,
        standing: true,
        x, y,
        facing: 'down',
        ...(rec.goods ? { goods: rec.goods, smokesPrice: STREET_LIFE_DIALS.smokesPrice } : {}),
        because: [
          `street record ${rec.id}: ${rec.place} deals ${win.count} ${rec.role}(s) from minute ${win.startMinute} to ${win.endMinute}; minute ${minute} is inside the window`,
          `${rec.role} ${k + 1} stands at (${dx >= 0 ? '+' : ''}${dx}, ${dy >= 0 ? '+' : ''}${dy}) from the corner's anchor — dealt by place and role`,
          ...(person ? [`${person.name} stands this slot — ${person.community}. Their community, language and look are who they are (RFC-004 addendum); the corner's dealing never reads them`] : []),
        ],
      });
    }
  };
  for (const rec of data.streetCorners || []) dealRecord(rec, 'street-corner');
  for (const rec of data.streetCrews || []) dealRecord(rec, 'street-crew');
  // Percyphon: the corner people are street people too — same
  // presentation deal as the cast (cached per daySeed|body.id, so
  // the per-frame re-deal costs one Map hit, never a re-hash).
  const daySeed = percyDaySeed(input);
  const hour = Math.floor(minute / 60) % 24;
  for (const b of bodies) presentBody(b, { daySeed, hour, zoneId: b.place || null });
  return bodies;
}

// Deal the service doors' people: staff and the queue at
// InSite, the OPS, and VANDU. The services themselves
// function in the loop's place interactions (naloxone at
// the OPS, reversal at InSite, supplies at VANDU —
// v1-entities interactPlace); this dealer stands their
// people at their doors.
export function dealServiceDoors(input = {}, data = STREET_DATA) {
  const minute = streetMinuteOf(input);
  if (minute === null || !Number.isFinite(minute)) return [];
  const bodies = [];
  for (const rec of data.serviceDoors || []) {
    const win = streetWindowAt(rec, minute);
    if (!win) continue;
    const windowLine = `service door ${rec.id}: ${rec.place} deals its people from minute ${win.startMinute} to ${win.endMinute}; minute ${minute} is inside the window`;
    const staffCount = Math.min(win.staff || 0, (rec.offsets.staff || []).length);
    for (let k = 0; k < staffCount; k += 1) {
      const [dx, dy] = rec.offsets.staff[k];
      const person = (rec.people?.staff || [])[k] || null;
      bodies.push({
        id: `${rec.id}:staff:${k + 1}`,
        crowdId: rec.id,
        source: 'service-door',
        place: rec.place,
        service: rec.service,
        role: rec.service === 'vandu' ? 'vandu-member' : 'staff',
        type: 'outreach',
        name: person ? person.name : (rec.service === 'vandu' ? `vandu-member-${k + 1}` : `${rec.service}-staff-${k + 1}`),
        named: Boolean(person),
        ...(person ? {
          community: person.community, languages: person.languages,
          look: person.look, voice: person.voice, goal: person.goal,
        } : {}),
        faction: 'OUTREACH',
        standing: true,
        x: Math.round(rec.anchor.x + dx),
        y: Math.round(rec.anchor.y + dy),
        facing: 'down',
        because: [
          windowLine,
          `${rec.place} is staffed by its own people — the door's cast is part of the service functioning as itself`,
          ...(person ? [`${person.name} works this door — ${person.community}`] : []),
        ],
      });
    }
    const queueCount = Math.min(win.queue || 0, (rec.offsets.queue || []).length);
    for (let k = 0; k < queueCount; k += 1) {
      const [dx, dy] = rec.offsets.queue[k];
      const person = (rec.people?.queue || [])[k] || null;
      bodies.push({
        id: `${rec.id}:queue:${k + 1}`,
        crowdId: rec.id,
        source: 'service-door',
        place: rec.place,
        service: rec.service,
        role: 'client',
        type: 'regular',
        name: person ? person.name : `waiting-${k + 1}`,
        named: Boolean(person),
        ...(person ? {
          community: person.community, languages: person.languages,
          look: person.look, voice: person.voice, goal: person.goal,
        } : {}),
        faction: null,
        standing: true,
        x: Math.round(rec.anchor.x + dx),
        y: Math.round(rec.anchor.y + dy),
        facing: 'down',
        because: [
          windowLine,
          `a queue is people: ${person ? person.name : `client ${k + 1}`} waits at the door of ${rec.place}`,
        ],
      });
    }
  }
  const doorDaySeed = percyDaySeed(input);
  const doorHour = Math.floor(minute / 60) % 24;
  for (const b of bodies) presentBody(b, { daySeed: doorDaySeed, hour: doorHour, zoneId: b.place || null });
  return bodies;
}

// FNV-1a over a string — the block's dealt-hash (the same
// shape sleep.js's night deal uses): a day seed that is
// data, never a roll.
function streetHash(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// The conga line's dealt count for a day (1-based day
// number, the loop's own count): 13..25, finite range,
// same day → same line.
export function congaCountFor(day = 1, dials = STREET_LIFE_DIALS) {
  return dials.congaCountBase + (streetHash(`conga:day-${day}`) % dials.congaCountRange);
}

// Deal the Ken Sim conga line at a minute of a day. The
// line walks its route east at the dial speed; body k
// trails the head by k spacings. Positions are a pure
// function of (day, minuteFloat) — the line is where the
// minute says it is, like every routine in this file.
// input: { day, minuteOfDay } or { day, minuteFloat }.
export function dealCongaLines(input = {}, data = STREET_DATA, dials = STREET_LIFE_DIALS) {
  const day = input.day !== undefined ? input.day : 1;
  const minuteFloat = input.minuteFloat !== undefined
    ? input.minuteFloat
    : (input.minuteOfDay !== undefined ? input.minuteOfDay : (input.now ? input.now.hour * 60 + input.now.minute : null));
  if (minuteFloat === null || !Number.isFinite(minuteFloat)) return [];
  const minute = Math.floor(minuteFloat);
  const bodies = [];
  for (const rec of data.congaLines || []) {
    if (minute < rec.startMinute || minute >= rec.endMinute) continue;
    const count = congaCountFor(day, dials);
    const route = rec.route;
    const routeLen = route.x2 - route.x1;
    const lineLen = count * dials.congaSpacingPx;
    const travel = (minuteFloat - rec.startMinute) * dials.congaSpeedPxPerMin;
    const head = route.x1 + (travel % (routeLen + lineLen)) - lineLen;
    for (let k = 0; k < count; k += 1) {
      const x = Math.round(head + k * dials.congaSpacingPx);
      if (x < route.x1 || x > route.x2) continue;
      const broName = (rec.names || [])[k % (rec.names || []).length] || null;
      bodies.push({
        id: `${rec.id}:${day}:${k + 1}`,
        crowdId: rec.id,
        source: 'conga-line',
        place: rec.place,
        role: 'conga',
        type: 'conga',
        name: broName || `ken-sim-guy-${k + 1}`,
        named: Boolean(broName),
        ...(rec.look ? { look: rec.look } : {}),
        faction: null,
        standing: true,
        x,
        y: route.y + (k % 3) * 16 - 16,
        facing: 0,
        signBack: 'Ken Sim! Prz herp!',
        chant: 'bro bro bro bro',
        congaIndex: k,
        congaCount: count,
        because: [
          `conga record ${rec.id}: day ${day} deals ${count} sign guys (13 + day-seed mod 13); minute ${minute} is inside the walk window ${rec.startMinute}-${rec.endMinute}`,
          `${broName || `guy ${k + 1}`} walks the Hastings south sidewalk at the line's dealt pace, sign on his back, chanting with the line`,
        ],
      });
    }
  }
  const congaDaySeed = percyDaySeed(input);
  const congaHour = Math.floor(minute / 60) % 24;
  for (const b of bodies) presentBody(b, { daySeed: congaDaySeed, hour: congaHour, zoneId: b.place || null });
  return bodies;
}

// Resolve a dialogue tag (anchor#slug) against the street
// dialogue sheet: a group tag like dialogue-street.json#
// uni-group returns the group with its lines resolved —
// the referenced sheet lines (lineIds) plus the group's
// own shared pool. Anything else returns null.
export function dialogueGroupFor(tag, data = STREET_DIALOGUE) {
  if (typeof tag !== 'string') return null;
  const hash = tag.lastIndexOf('#');
  if (hash < 0 || tag.slice(0, hash) !== 'dialogue-street.json') return null;
  const slug = tag.slice(hash + 1);
  const group = (data.groups || {})[slug];
  if (!group) return null;
  const byId = new Map((data.lines || []).map((line) => [line.id, line]));
  return {
    slug,
    roles: group.roles || [],
    shared: group.shared === true,
    lineIds: group.lineIds || [],
    lines: group.lines || [],
    resolvedLines: [
      ...(group.lineIds || []).map((id) => byId.get(id)).filter(Boolean),
      ...(group.lines || []),
    ],
  };
}

// -------------------------------------------------------------- spawner

export function createZoneSpawner(options = {}) {
  const governor = options.governor || null;
  const dials = mergeDials(options.dials || {});
  // U-031: the identity layer is opt-in. `routines: true`
  // ships the table from npc-routines.json; a data object
  // supplies a different table. Off (default) the spawner
  // behaves exactly as U-028 dealt it.
  const routineData = options.routines === true
    ? ROUTINE_DATA
    : (options.routines && Array.isArray(options.routines.identities) ? options.routines : null);
  const rDials = routineDials(options.routineDials || {});
  const wDials = options.weatherDials || {};
  let activeList = [];
  let signature = null;
  let lastScenes = null;

  // Bring the standing cast in line with the dealt cast for
  // (zone, hour). Zone may be a U-026 zone record, a zone id,
  // or null (open street — nobody stands). With routines on,
  // sync also takes minuteOfDay (default: hour × 60) and the
  // zone's identity bodies stand alongside the cast. A
  // weather state on the input (U-035) turns the override
  // layer on for both the cast and the identities. Returns
  // { spawned, despawned, active }; an unchanged deal is a
  // no-op, so the host can call this every frame.
  function sync(input = {}) {
    const zone = typeof input.zone === 'string' ? zoneById(input.zone) : (input.zone || null);
    const hour = input.hour !== undefined ? input.hour : 12;
    // U-035: a weather state on the sync input turns the
    // override layer on. Absent or clear, the deal below is
    // exactly U-028/U-031 — the layer is opt-in by input.
    const wx = weatherStateOf(input.weather);
    const raining = Boolean(wx && wx.raining);
    // Population density (v13 integration): the zone's
    // ground + the hour + the calendar read the sourced
    // model's ebb/flow factor, ridden into the deal on the
    // dials. The factor fires only when the host supplies
    // the calendar (a date or a timestamp — the loop always
    // does): a dateless sync deals the cast exactly as
    // dealCast does, so the two surfaces cannot drift.
    // Off the model's ground → no factor at all.
    const density = zone && zone.centroid && (input.date || input.nowMs !== undefined)
      ? densityFactorAt(zone.centroid.x, zone.centroid.y, {
        hour,
        weekend: input.weekend,
        date: input.date || null,
        nowMs: input.nowMs,
      })
      : null;
    const castDials = {
      ...(density
        ? { ...dials, densityFactor: density.factor, densityNote: density.note }
        : dials),
      // CROWD_MULT rides the spawner's deal only (a direct dealCast
      // call is unchanged); the cap scales with it so the multiplier
      // actually reaches the street.
      crowdMult: CROWD_MULT,
      maxPerZone: Math.ceil(dials.maxPerZone * CROWD_MULT),
    };
    let specs = dealCast(zone, hour, governor, castDials);
    if (raining && zone) {
      specs = overrideCastSpecs(zone, specs, input.weather, wDials)
        .filter((spec) => spec.weatherOverride.standsHere);
    }
    const minuteOfDay = input.minuteOfDay !== undefined ? input.minuteOfDay : hour * 60;
    const idStates = routineData && zone
      ? (raining
        ? populationInZone(zone.id, minuteOfDay, { weather: input.weather, routineDials: rDials, weatherDials: wDials, data: routineData })
        : identitiesInZone(zone.id, minuteOfDay, rDials, routineData))
      : [];
    const total = specs.length + idStates.length;
    const next = specs.map((spec, i) => {
      const pt = standingPoint(zone, i, total);
      return {
        id: `${zone.id}:${spec.type}:${spec.name}`,
        ...spec,
        zoneId: zone.id,
        x: pt.x, y: pt.y,
      };
    });
    for (let k = 0; k < idStates.length; k += 1) {
      const state = idStates[k];
      const pt = standingPoint(zone, specs.length + k, total);
      // U-038: a dealer identity on his selling stop carries
      // the same ask as a cast dealer on the same ground.
      const ask = state.role === 'dealer' && state.activity === 'selling' ? dealerAsk(zone) : null;
      next.push({
        id: `identity:${state.identityId}`,
        identityId: state.identityId,
        slug: state.slug,
        name: state.name,
        type: state.role,
        role: state.role,
        faction: state.faction,
        activity: state.activity,
        dialogueTag: state.dialogueTag,
        anchor: state.anchor,
        identity: true,
        named: true,
        npcId: null,
        because: ask ? [...state.because, askBecause(ask, zone)] : state.because,
        ...(ask ? {
          askItem: ask.item, askPrice: ask.price, askCatalog: ask.catalog, askBlanket: ask.blanket,
        } : {}),
        ...(state.weatherOverride ? { weatherOverride: state.weatherOverride } : {}),
        zoneId: zone.id,
        x: pt.x, y: pt.y,
      });
    }
    // Percyphon live wiring: every standing body — cast and
    // identity alike — is dealt a resident (outfit files + cached
    // sheet key), a voice pack from the day's finite WAV bag, and
    // 1-3 authored street lines. Presentation only (RFC-004): the
    // faction, type and mechanics above are untouched.
    const daySeed = percyDaySeed(input);
    const scenes = sceneEventsFor(daySeed);
    for (const body of next) presentBody(body, { daySeed, hour, zoneId: zone.id });
    // Scene barks — the simplest visible trigger for the dealt
    // encounters: each scene's first authored line rides a standing
    // body (bark + barkBecause) and joins its street lines, so the
    // talk path speaks it. The wave consumer (main.js game.waves)
    // reads the same deal via spawner.events() / sceneEventsFor().
    // No new mechanics are invented.
    scenes.events.forEach((ev, k) => {
      if (!next.length || !ev.bark) return;
      const body = next[k % next.length];
      body.bark = ev.bark;
      body.barkBecause = [...ev.because];
      body.streetLines = [
        { id: `${ev.id}:bark`, line: ev.bark, role: body.role || body.type, time: 'any', zone: zone.id },
        ...body.streetLines,
      ];
    });
    lastScenes = scenes;
    const sig = JSON.stringify({
      w: wx ? (wx.raining ? `rain:${wx.condition || ''}` : 'clear') : null,
      d: daySeed,
      bodies: next.map((n) => [n.id, n.x, n.y, n.activity || null]),
    });
    if (sig === signature) return { spawned: [], despawned: [], active: [...activeList], events: lastScenes };
    const despawned = activeList;
    activeList = next;
    signature = sig;
    return { spawned: [...next], despawned: [...despawned], active: [...next], events: lastScenes };
  }

  return {
    dials,
    routineDials: rDials,
    sync,
    active: () => [...activeList],
    activeIn: (zoneId) => activeList.filter((n) => n.zoneId === zoneId),
    // The day's dealt scene bag (encounters-waves.json), with
    // because[] — the hook the existing wave system consumes.
    events: () => lastScenes,
  };
}
