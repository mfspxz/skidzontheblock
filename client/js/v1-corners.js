// v1-corners.js — U-026 CORNER ZONES RUNTIME (production package).
//
// The corner zones of Main & Hastings as a runtime: zone lookup
// at any world point, a current-zone tracker, and boundary
// rendering with a distinct visual style per zone kind — the
// merch blanket, the Native Block, and the benches each read as
// themselves on the twin.
//
// Data: client/data/corners.json — geometry and rules are the
// U-004 compiled record, recompiled in the playable frame
// (ZONE-FRAME, Lane C Wave 10: build-corners over measured
// playable anchors, Main × Hastings at px 162586,137111
// at the LIFE-SIZE frame — docs/WORLD-SCALE.md); the
// presentation layer (label, kind, style)
// was merged in for this unit. Geometry is data, never code.
//
// OVERLAP RULE: the compiled zones overlap (the benches sit
// inside the Carnegie quadrant's reach; the Main-east merch
// strip crosses the south merch block). Lookup resolves
// deterministically: the SMALLEST containing zone wins — the
// most specific ground under your feet is the zone you are in.
// zonesAt() returns every containing zone in that order, so
// callers that want the full stack can have it. No dice anywhere
// in this module (chance doctrine: lookup is pure geometry).
//
// THE DERIVED LAYER (population pass, Lane C Wave 13): the six
// zones above are set pieces the principal filled out from
// memory — one corner of many. The same record carries a
// DERIVED layer (corners.json `derivedZones`): a zone for
// every qualifying block face across the whole map, derived
// by the corner compiler from the real place data by
// generalizing the set pieces' vocabulary (pharmacy →
// anchored retail, pub cluster → bar frontage, SRO frontage
// → doorway ground, …). Every derived zone carries its
// provenance in `derived` (face, rule, member places). The
// set pieces stay authoritative: derived ground is clipped
// against them at compile time and never overlaps them.
// zoneAt/zonesAt/zonesByKind/drawCorners keep their
// set-piece meaning exactly; ALL_ZONES, zoneAtAll and
// zonesAtAll resolve across both layers, and zoneById finds
// either. Places in no zone are listed in the record's
// openStreets with their reason — open street is data too.
//
// Gates: G1 offline data model, no invariant touched. G2 zero
// polling — the tracker moves when the host feeds it a position.
// G3 every render number lives in the zone's style data in
// corners.json. G4 manual section drafted in
// receipts/U-026-laneC.md.

import DATA from '../data/corners.json' with { type: 'json' };
import { Factions } from './systems/factions.js';
import { FACTION_IDS } from './systems/governor.js';

export const CORNERS_META = DATA.meta;

// ------------------------------------------------------------ geometry

function polyAreaPx(poly) {
  let sum = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

function polyBBox(poly) {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return {
    minX: Math.min(...xs), minY: Math.min(...ys),
    maxX: Math.max(...xs), maxY: Math.max(...ys),
  };
}

function polyCentroid(poly) {
  const n = poly.length;
  return {
    x: poly.reduce((s, p) => s + p[0], 0) / n,
    y: poly.reduce((s, p) => s + p[1], 0) / n,
  };
}

// Ray-cast point-in-polygon over world px coordinates.
export function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

// --------------------------------------------------------------- zones

function normalizeZone(raw) {
  const zone = {
    id: raw.zone,
    label: raw.label,
    kind: raw.kind,
    poly: raw.poly,
    rules: raw.rules || [],
    style: raw.style,
    bbox: polyBBox(raw.poly),
    areaPx: polyAreaPx(raw.poly),
    centroid: polyCentroid(raw.poly),
  };
  // Derived zones carry their provenance: the compiler's
  // derivation record (face, rule, trace, member places).
  // memberCount/members are hoisted onto the zone because
  // the spawner's density dials read them off the record.
  if (raw.derived) {
    zone.derived = raw.derived;
    zone.memberCount = raw.derived.memberCount;
    zone.members = raw.derived.members;
  }
  return zone;
}

export const CORNER_ZONES = DATA.zones.map(normalizeZone);

// The derived layer: compiler-generalized zones for the rest
// of the map (population pass). Empty when the record predates
// the layer.
export const DERIVED_ZONES = (DATA.derivedZones || []).map(normalizeZone);

// Places in no zone, each with its reason (the record's own
// coverage ledger — see tools/zone_derivation_test.mjs).
export const OPEN_STREETS = DATA.openStreets || [];

// Both layers, set pieces first: the whole zoned map.
export const ALL_ZONES = [...CORNER_ZONES, ...DERIVED_ZONES];

// Most specific first: smallest area wins an overlap.
const BY_PRECEDENCE = [...CORNER_ZONES].sort((a, b) => a.areaPx - b.areaPx);
const BY_PRECEDENCE_ALL = [...ALL_ZONES].sort((a, b) => a.areaPx - b.areaPx);

export function zoneById(id) {
  return ALL_ZONES.find((z) => z.id === id) || null;
}

export function zonesByKind(kind) {
  return CORNER_ZONES.filter((z) => z.kind === kind);
}

// Every zone containing the point, most specific first.
export function zonesAt(x, y) {
  return BY_PRECEDENCE.filter((z) => pointInPolygon(x, y, z.poly));
}

// The zone you are standing in: smallest containing zone, or
// null on open street (the intersection itself belongs to no
// corner — it is the crossing, not a corner).
export function zoneAt(x, y) {
  return zonesAt(x, y)[0] || null;
}

// Every zone of either layer containing the point, most
// specific first. Derived ground never overlaps a set piece
// (compiler-asserted), so a point in a set piece resolves
// exactly as zoneAt does.
export function zonesAtAll(x, y) {
  return BY_PRECEDENCE_ALL.filter((z) => pointInPolygon(x, y, z.poly));
}

// The zone under your feet anywhere on the map: set piece or
// derived, or null on open street.
export function zoneAtAll(x, y) {
  return zonesAtAll(x, y)[0] || null;
}

// ------------------------------------------------------------- tracker

// Current-zone tracker for the host loop: feed it a position,
// it reports the zone and any boundary crossing since the last
// feed. U-027 (status tracking) and U-030 (transition events)
// build on this; the runtime itself only reports.
export function createCornerTracker() {
  let currentZone = null;
  return {
    current: () => currentZone,
    update(x, y) {
      const next = zoneAt(x, y);
      const nextId = next ? next.id : null;
      const curId = currentZone ? currentZone.id : null;
      if (nextId === curId) return { zone: next, entered: null, exited: null };
      const event = { zone: next, entered: next, exited: currentZone };
      currentZone = next;
      return event;
    },
  };
}

// ------------------------------------------------------- zone status
//
// U-027 ZONE STATUS TRACKING. A zone's status is DERIVED state,
// never rolled (CHANCE-DOCTRINE): for each faction, a presence
// score composed from named parts —
//
//   base      the zone kind's standing affinity (dial table:
//             dealers work the benches, outreach holds the
//             Native Block and the Carnegie quadrant, …)
//   meter     the WO-005 governor's faction meter, banded by
//             dials: your standing with a faction precedes you
//             into every zone (±1 past the dial thresholds)
//   patrol    LAW only: the WO-006 patrol-pressure level —
//             heat is a physical presence on the block
//   occupants bodies physically inside the zone right now,
//             counted from the positions the host feeds in
//
// Every part is named in the status record's `sources`, so any
// presence level on screen can be traced to its causes. The
// score bands into a level: absent / light / present / heavy.
//
// The feed is loop-driven (G2): the host feeds positions, the
// feed derives. Status is exported state — statusFor(),
// snapshot(), current() — and changes ride out as events from
// update() and to subscribe() listeners: zone-enter, zone-exit,
// presence-change. Leaving a zone (and its occupants leaving)
// returns its status to the dealt baseline exactly.

export const ZONE_STATUS_DIALS = {
  // governor meter at/above this shifts presence +1 in every
  // zone; at/below meterLow shifts −1 (dials, read at call time)
  meterHigh: 30,
  meterLow: -30,
  // occupant bodies counted toward presence, per faction
  occupantCap: 3,
  // score → level: >= heavyAt 'heavy', >= presentAt 'present',
  // >= lightAt 'light', below that 'absent'
  lightAt: 1,
  presentAt: 2,
  heavyAt: 3,
  // standing faction affinity per zone kind (the block's facts,
  // from the compiled zone rules — U-004/U-026)
  basePresence: {
    'merch-blanket': { DEALERS: 2, OUTREACH: 0, SECURITY: 0, LAW: 1 },
    'native-block': { DEALERS: 0, OUTREACH: 2, SECURITY: 0, LAW: 0 },
    benches: { DEALERS: 3, OUTREACH: 0, SECURITY: 0, LAW: 1 },
    carnegie: { DEALERS: 0, OUTREACH: 2, SECURITY: 1, LAW: 0 },
    'nw-corner': { DEALERS: 1, OUTREACH: 0, SECURITY: 1, LAW: 1 },
    // derived kinds (population pass): the same vocabulary
    // generalized — anchored retail reads the NW corner's
    // own row, bench ground the benches', service ground
    // the Carnegie's
    'retail-frontage': { DEALERS: 2, OUTREACH: 0, SECURITY: 0, LAW: 1 },
    'bar-frontage': { DEALERS: 1, OUTREACH: 0, SECURITY: 1, LAW: 1 },
    'service-ground': { DEALERS: 0, OUTREACH: 2, SECURITY: 1, LAW: 0 },
    'anchored-retail': { DEALERS: 1, OUTREACH: 0, SECURITY: 1, LAW: 1 },
    'doorway-ground': { DEALERS: 1, OUTREACH: 1, SECURITY: 0, LAW: 0 },
    'bench-ground': { DEALERS: 2, OUTREACH: 0, SECURITY: 0, LAW: 1 },
  },
};

export const PRESENCE_LEVELS = ['absent', 'light', 'present', 'heavy'];

function presenceLevel(score, dials) {
  if (score >= dials.heavyAt) return 'heavy';
  if (score >= dials.presentAt) return 'present';
  if (score >= dials.lightAt) return 'light';
  return 'absent';
}

// Compose one zone's faction presence from its named parts —
// the single derivation the status feed (live governor state +
// census) and deriveStandingStatus (the zone kind's standing
// facts alone) both read, so the two can never drift apart.
// Sources strings are part of the record's contract: every part
// that moved a score is named.
function composePresence(zone, { meters, patrol, occ, dials }) {
  const base = dials.basePresence[zone.kind] || {};
  const presence = {};
  for (const faction of FACTION_IDS) {
    const sources = [];
    let score = base[faction] || 0;
    if (score) sources.push(`base ${score} (${zone.kind})`);
    if (meters) {
      const meter = meters[faction];
      if (meter >= dials.meterHigh) { score += 1; sources.push(`meter ${faction} ${meter} ≥ ${dials.meterHigh} → +1`); }
      else if (meter <= dials.meterLow) { score -= 1; sources.push(`meter ${faction} ${meter} ≤ ${dials.meterLow} → −1`); }
    } else {
      sources.push('no governor — meters neutral');
    }
    if (faction === 'LAW' && patrol) {
      const shift = patrol.level - 1;
      if (shift !== 0) { score += shift; sources.push(`patrol pressure level ${patrol.level} → ${shift > 0 ? '+' : ''}${shift}`); }
    }
    const bodies = Math.min(occ.byFaction[faction] || 0, dials.occupantCap);
    if (bodies) { score += bodies; sources.push(`${bodies} ${faction} bodies in zone → +${bodies}`); }
    presence[faction] = { score, level: presenceLevel(score, dials), sources };
  }
  return presence;
}

// The standing status of a zone: its kind's dealt facts with no
// governor consulted and no census fed — the record a surface
// shows when no live feed is wired (U-030 zone UI fallback,
// U-029b merch rules). Same shape as a feed record, flagged
// `standing: true` so no reader mistakes it for live state.
export function deriveStandingStatus(zone, dials = ZONE_STATUS_DIALS) {
  if (!zone) return null;
  return {
    zoneId: zone.id, kind: zone.kind, label: zone.label,
    playerHere: true,
    presence: composePresence(zone, {
      meters: null, patrol: null, occ: { total: 0, byFaction: {} }, dials,
    }),
    patrol: null,
    occupants: { total: 0, byFaction: {} },
    standing: true,
  };
}

export function createZoneStatusFeed(options = {}) {
  const governor = options.governor || null;
  const dials = { ...ZONE_STATUS_DIALS, ...(options.dials || {}) };
  const tracker = createCornerTracker();
  const listeners = new Set();
  let occupants = [];            // last census the host fed in
  let playerZoneId = null;       // zone the player stands in
  const signatures = new Map();  // zoneId -> last status signature
  let seq = 0;

  // Census: bodies per zone per faction, from raw positions.
  // Resolves across both layers (zoneAtAll): bodies standing
  // on derived ground count toward that zone's status. Set
  // pieces are unaffected — derived ground never overlaps
  // them, so a body on a set piece resolves exactly as it
  // did through zoneAt.
  function census(list) {
    const byZone = new Map();
    for (const occ of list || []) {
      const zone = zoneAtAll(occ.x, occ.y);
      if (!zone) continue;
      if (!byZone.has(zone.id)) {
        byZone.set(zone.id, { total: 0, byFaction: {} });
      }
      const entry = byZone.get(zone.id);
      entry.total += 1;
      if (occ.faction) entry.byFaction[occ.faction] = (entry.byFaction[occ.faction] || 0) + 1;
    }
    return byZone;
  }

  // Derive one zone's status from current governor state + the
  // last census. Pure read: same state in, same status out.
  function derive(zone, censusByZone) {
    const meters = governor ? Factions.meters(governor) : null;
    const patrol = governor ? Factions.patrolPressure(governor) : null;
    const occ = censusByZone.get(zone.id) || { total: 0, byFaction: {} };
    return {
      zoneId: zone.id, kind: zone.kind, label: zone.label,
      playerHere: playerZoneId === zone.id,
      presence: composePresence(zone, { meters, patrol, occ, dials }),
      patrol: patrol ? { level: patrol.level, law: patrol.law, suspicionFloor: patrol.suspicionFloor } : null,
      occupants: { total: occ.total, byFaction: { ...occ.byFaction } },
    };
  }

  function signatureOf(status) {
    return JSON.stringify([
      status.playerHere, status.occupants.total,
      ...FACTION_IDS.map((f) => status.presence[f].level),
    ]);
  }

  // Feed the player's position (and optionally the block's
  // bodies). Returns { current, events }: current is the status
  // of the zone under the player's feet (null on open street);
  // events name every status change this feed caused.
  function update(x, y, occ = []) {
    occupants = occ || [];
    const crossing = tracker.update(x, y);
    playerZoneId = crossing.zone ? crossing.zone.id : null;
    const censusByZone = census(occupants);
    const events = [];
    if (crossing.entered) events.push({ type: 'zone-enter', zoneId: crossing.entered.id });
    if (crossing.exited) events.push({ type: 'zone-exit', zoneId: crossing.exited.id });
    for (const zone of CORNER_ZONES) {
      const status = derive(zone, censusByZone);
      const sig = signatureOf(status);
      const prev = signatures.get(zone.id);
      if (prev !== undefined && prev !== sig) {
        const prevLevels = JSON.parse(prev);
        FACTION_IDS.forEach((faction, i) => {
          const from = prevLevels[2 + i];
          const to = status.presence[faction].level;
          if (from !== to) {
            events.push({ type: 'presence-change', zoneId: zone.id, faction, from, to });
          }
        });
        if (prevLevels[0] !== status.playerHere || prevLevels[1] !== status.occupants.total) {
          events.push({ type: 'occupancy-change', zoneId: zone.id, playerHere: status.playerHere, occupants: status.occupants.total });
        }
      }
      signatures.set(zone.id, sig);
    }
    seq += 1;
    for (const event of events) {
      event.seq = seq;
      for (const fn of listeners) fn(event);
    }
    return { current: playerZoneId ? statusFor(playerZoneId) : null, events };
  }

  function statusFor(zoneId) {
    const zone = zoneById(zoneId);
    if (!zone) return null;
    return derive(zone, census(occupants));
  }

  return {
    dials,
    update,
    statusFor,
    current: () => (playerZoneId ? statusFor(playerZoneId) : null),
    snapshot: () => CORNER_ZONES.map((zone) => statusFor(zone.id)),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}

// ------------------------------------------------------------ rendering

function tracePoly(ctx, poly) {
  ctx.beginPath();
  ctx.moveTo(poly[0][0], poly[0][1]);
  for (let i = 1; i < poly.length; i += 1) ctx.lineTo(poly[i][0], poly[i][1]);
  ctx.closePath();
}

function drawPattern(ctx, zone) {
  const { pattern, patternColor, patternStepPx, edgeWidthPx } = zone.style;
  if (!patternColor || !patternStepPx) return;
  const { minX, minY, maxX, maxY } = zone.bbox;
  ctx.fillStyle = patternColor;
  ctx.strokeStyle = patternColor;
  ctx.lineWidth = edgeWidthPx;
  if (pattern === 'checker') {
    // blanket weave: alternating squares over the ground
    let row = 0;
    for (let y = minY; y < maxY; y += patternStepPx, row += 1) {
      let col = row % 2;
      for (let x = minX; x < maxX; x += patternStepPx, col += 1) {
        if (col % 2 === 0) ctx.fillRect(x, y, patternStepPx, patternStepPx);
      }
    }
  } else if (pattern === 'stripes') {
    // Native Block banding: horizontal bands across the zone
    for (let y = minY + patternStepPx; y < maxY; y += patternStepPx) {
      ctx.beginPath(); ctx.moveTo(minX, y); ctx.lineTo(maxX, y); ctx.stroke();
    }
  } else if (pattern === 'planks') {
    // bench slats: vertical lines, the benches seen from above
    for (let x = minX + patternStepPx; x < maxX; x += patternStepPx) {
      ctx.beginPath(); ctx.moveTo(x, minY); ctx.lineTo(x, maxY); ctx.stroke();
    }
  } else if (pattern === 'cross') {
    // pharmacy crosses on a loose grid
    const arm = patternStepPx / 2;
    for (let y = minY + patternStepPx; y < maxY; y += patternStepPx * 2) {
      for (let x = minX + patternStepPx; x < maxX; x += patternStepPx * 2) {
        ctx.fillRect(x - arm, y - edgeWidthPx / 2, arm * 2, edgeWidthPx);
        ctx.fillRect(x - edgeWidthPx / 2, y - arm, edgeWidthPx, arm * 2);
      }
    }
  }
}

// Draw one zone's boundary in world coordinates (the host owns
// the camera transform, same idiom as v1-native-block's draw).
// view, when given, is a world-space rect {x, y, w, h} used only
// to cull off-screen zones. Returns true when drawn.
export function drawZone(ctx, zone, view = null) {
  if (!ctx || !zone) return false;
  if (view) {
    const b = zone.bbox;
    if (b.maxX < view.x || b.minX > view.x + view.w || b.maxY < view.y || b.minY > view.y + view.h) {
      return false;
    }
  }
  ctx.save();
  tracePoly(ctx, zone.poly);
  ctx.fillStyle = zone.style.fill;
  ctx.fill();
  ctx.save();
  tracePoly(ctx, zone.poly);
  ctx.clip();
  drawPattern(ctx, zone);
  ctx.restore();
  tracePoly(ctx, zone.poly);
  ctx.strokeStyle = zone.style.edge;
  ctx.lineWidth = zone.style.edgeWidthPx;
  ctx.stroke();
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#171426';
  ctx.fillText(zone.label.toUpperCase(), Math.round(zone.centroid.x) + 1, Math.round(zone.centroid.y) + 1);
  ctx.fillStyle = zone.style.labelColor;
  ctx.fillText(zone.label.toUpperCase(), Math.round(zone.centroid.x), Math.round(zone.centroid.y));
  ctx.restore();
  return true;
}

// Draw every zone, largest first so the most specific ground
// paints on top of the quadrant it sits inside.
export function drawCorners(ctx, view = null) {
  if (!ctx) return 0;
  let drawn = 0;
  for (const zone of [...BY_PRECEDENCE].reverse()) {
    if (drawZone(ctx, zone, view)) drawn += 1;
  }
  return drawn;
}
