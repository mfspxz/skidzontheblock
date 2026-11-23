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

import { SHIPPED_NPCS } from './npc-exchange.js';
import { Factions } from './systems/factions.js';
import { zoneById, pointInPolygon } from './v1-corners.js';

// ---------------------------------------------------------------- dials

export const NPC_SPAWN_DIALS = {
  // hard cap on bodies per zone, whatever the table deals
  maxPerZone: 12,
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
  },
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

export function dealCast(zone, hour, governor = null, dialOverrides = {}) {
  if (!zone) return [];
  const dials = mergeDials(dialOverrides);
  const meters = governor ? Factions.meters(governor) : null;
  const patrol = governor ? Factions.patrolPressure(governor) : null;
  const ctx = { kind: zone.kind, hour, meters, patrol, dials };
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
        because: [...because],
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

// -------------------------------------------------------------- spawner

export function createZoneSpawner(options = {}) {
  const governor = options.governor || null;
  const dials = mergeDials(options.dials || {});
  let activeList = [];
  let signature = null;

  // Bring the standing cast in line with the dealt cast for
  // (zone, hour). Zone may be a U-026 zone record, a zone id,
  // or null (open street — nobody stands). Returns
  // { spawned, despawned, active }; an unchanged deal is a
  // no-op, so the host can call this every frame.
  function sync(input = {}) {
    const zone = typeof input.zone === 'string' ? zoneById(input.zone) : (input.zone || null);
    const hour = input.hour !== undefined ? input.hour : 12;
    const specs = dealCast(zone, hour, governor, dials);
    const next = specs.map((spec, i) => {
      const pt = standingPoint(zone, i, specs.length);
      return {
        id: `${zone.id}:${spec.type}:${spec.name}`,
        ...spec,
        zoneId: zone.id,
        x: pt.x, y: pt.y,
      };
    });
    const sig = JSON.stringify(next.map((n) => [n.id, n.x, n.y]));
    if (sig === signature) return { spawned: [], despawned: [], active: [...activeList] };
    const despawned = activeList;
    activeList = next;
    signature = sig;
    return { spawned: [...next], despawned: [...despawned], active: [...next] };
  }

  return {
    dials,
    sync,
    active: () => [...activeList],
    activeIn: (zoneId) => activeList.filter((n) => n.zoneId === zoneId),
  };
}
