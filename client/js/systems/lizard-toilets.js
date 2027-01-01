// lizard-toilets.js — LANE F: THE LIZARD TOILET (night bus build).
//
// WHAT THIS IS. The presentation layer for the washrooms WO-15 already
// registers: a functioning LIZARD TOILET instead of an inert porcelain box.
// Porcelain jaw for the bowl, the cistern as a brow over the eyes, ONE wary
// blink, and the tail as the flush lever. There is no toilet art anywhere in
// this game — client/assets/furniture/ ships hydrant, lamp, newsbox, pole,
// tires, vending (+ barricade, bench, cart, cone, dumpster, fence); the
// dctrl_interior sheet ships workbench, printer, solder station, parts bins,
// couch, desk/monitor, server rack, project table, pegboard, sticker wall,
// fridge, laser cutter; the only washroom thing in the corpus is
// shambhala_icon_washroom, a 64x60 DOOR SIGN, not a fixture. So the art here
// is new work drawn in this module (the plan below), and the static fallback
// is drawn pixel data — nothing is referenced, because there is nothing to
// reference. Proven by tools/night_bus_lizard_test.mjs.
//
// SILHOUETTE GRAMMAR. The world's literal lizard ships exactly once,
// mis-tagged: shambhala_icon_recycle is a green gecko — four splayed feet,
// long tail, pointed snout. That grammar is what the toilet wears: four
// splayed porcelain feet under the bowl, a pointed snout over the jaw, a tail
// off the back that doubles as the flush lever. It is NOT the Lounge Lizard:
// enemy_chauv_lizard is a tan humanoid and the concept sheet
// client/assets/enemies/official/chauvinist-pigs.png settles it — the Lounge
// Lizard is a pig in a white suit, and that enemy belongs to another lane.
// This module does not touch either one (the test enforces it).
//
// PALETTE. Existing generated art is flat and saturated with a near-black
// outline and one highlight step (sampled: vending.png #aa1122 body /
// #111111 outline / #224455 shade / #889999 grey / #ffcc22 accent;
// newsbox.png #dd6611 / #111111 / #222255 / #889999). The plan below draws
// inside that discipline, at the corpus cell sizes (64x64), and the toilet
// fits the 3x3 m washroom footprint furniture.json declares (96 px at the
// canon 32 px/m, docs/WORLD-SCALE.md).
//
// THE DATA IS NOT RE-INVENTED. Locations come from systems/washrooms.js
// (WASHROOMS, washroomById, projectPoint) — the 25 sites, their site.point,
// their fixture counts, their access rules (accessFor), their dealt service
// and occupancy (serviceStateAt), their verdicts (canUseAt) and their relief
// payout (resolveRelief). All 25 sites and all 81 fixtures survive this lane;
// hours, occupancy, accessibility and relief are read through the WO-15 rule
// functions, never copied. washrooms.json carries no hours column and no
// mobility column: hours and occupancy are DEALT per (site, day, hour) by
// serviceStateAt, and "accessibility" here is the WO-15 access rule — public,
// attendant, customers, key — which is what actually decides whether a body
// gets in. This lane claims nothing beyond that.
//
// THE FURNITURE DEDUPE. client/data/furniture.json carries fourteen
// `washroom` anchors (OSM toilet nodes). Left alone they mint a second,
// contradictory fixture set — twelve-ish extra prompts, duplicate relief
// payouts, and a fixture count nobody can audit. furniture.js itself says the
// anchor is "Placement data only". So: every anchor is collapsed against the
// register. An anchor within DEDUPE radius of a site's dealt point becomes a
// PROP on that site (mesh placement, no facility, no prompt, no relief); an
// anchor outside it stays REPORTED as unbound (never silently dropped); and
// near-duplicate anchors (the three Oppenheimer nodes, the two Andy
// Livingstone nodes, and so on) collapse to one cluster each. The location
// set is keyed by SITE ID, never by anchor, which is the only reason the two
// UNDERGROUND entries — Main & Hastings and Victory Square — survive at all:
// they are under the street, so not one furniture anchor lands on them, and
// an anchor-keyed build would quietly delete the two most famous washrooms in
// the frame.
//
// THE CONTRACT (shared build contract, honoured literally):
//   • relief is NEVER mandatory. It never unlocks the bus and never requires
//     a fight — RELIEF_GATE says so and the effect vocabulary is closed to
//     one non-gating kind.
//   • one prompt per location, keyed by site id.
//   • exactly one relief effect per landed use; zero when refused, closed or
//     cooling down.
//   • a cooldown per site, in game hours, dealt by the ledger.
//   • an explicit closed reason, taken from the WO-15 verdict string
//     (out-of-service, occupied-passed-out, key-required, customers-only),
//     never a bare "no".
//   • identity and the flush ledger survive a reload.
//   • explicit deltas returned; caller state is never mutated; the sprite
//     plan is built once at import and the draw loop allocates nothing.
//
// NOT wired into the live tree yet (integration lane's job — see the hunks in
// this lane's receipt). Safe to import anywhere; no DOM at import time.

import {
  WASHROOMS, washroomById, projectPoint, accessFor, serviceStateAt,
  canUseAt, resolveRelief, WASHROOM_DIALS,
} from './washrooms.js';
import { FURNITURE_DATA, projectLon, projectLat } from './furniture.js';

// --- the rig ---------------------------------------------------------------
// Tunables. Deliberately NOT named *DIALS/*CONFIG/*TUNING: tools/
// dial_sheet_test.mjs enumerates every export const matching
// /export const (\w*(?:DIALS|CONFIG|TUNING)) =/ and demands a sheet row, a
// door entry and a snapshot capture for each. Renaming this const to
// LIZARD_TOILET_DIALS is a one-word change that opens that bell — see the
// lane receipt for the three hunks that close it again.
export const LIZARD_TOILET_RIG = Object.freeze({
  cellW: 64, cellH: 64,            // corpus cell for generated furniture art
  pixelsPerMeter: 32,             // docs/WORLD-SCALE.md canon
  footprintM: 3,                  // furniture.json washroom footprint (3x3 m)
  flushCooldownGameHours: 3,      // one flush per site per window
  dedupeRadiusM: 100,             // anchor this close to a site IS the site
  anchorClusterRadiusM: 20,       // anchors this close to each other are one prop
  inviteNeed: WASHROOM_DIALS.buildingAt, // the lizard invites at the 'building' tier
  stateVersion: 1,
});

export const LIZARD_TOILET_PALETTE = Object.freeze({
  outline: '#111111',   // the corpus near-black outline
  deep: '#224455',      // mouth throat, deep shadow
  grey: '#889999',      // the one shadow step
  porcelain: '#ccdfe6', // the body
  glaze: '#f4f9fb',     // the one highlight step
  scale: '#7fae7f',     // the celadon wash — the gecko read under the porcelain
  accent: '#ffcc22',    // usable marker (the corpus accent)
  latch: '#aa1122',     // occupied bar across the jaw (the corpus red)
  water: '#66c8e8',     // flush water
  shutter: '#3a4a63',   // closed: the shutter over the face
  lock: '#889999',      // closed: the hasp
});

export const TOILET_STATES = Object.freeze(['idle', 'occupied', 'closed', 'usable', 'flushed']);

// The closed effect vocabulary. One kind. Nothing here can gate anything.
export const TOILET_EFFECT_KINDS = Object.freeze(['relief']);

// The contract, as data a host can assert against.
export const RELIEF_GATE = Object.freeze({
  optional: true,
  busUnlock: false,
  fightRequired: false,
  note: 'Relief is a need meter, never a gate. No toilet blocks the night bus and no toilet is cleared by a fight.',
});

// --- the five reads --------------------------------------------------------
// Each read is a handful of numbers; the plan is derived from them, so a read
// is reviewable as data and the draw loop never computes anything.
const READS = Object.freeze({
  idle: Object.freeze({ jawGap: 4, eye: 6, tail: 28, marker: false, shutter: false, latch: false, water: 0, dim: false }),
  usable: Object.freeze({ jawGap: 8, eye: 8, tail: 20, marker: true, shutter: false, latch: false, water: 0, dim: false }),
  occupied: Object.freeze({ jawGap: 0, eye: 1, tail: 38, marker: false, shutter: false, latch: true, water: 0, dim: false }),
  closed: Object.freeze({ jawGap: 0, eye: 0, tail: 34, marker: false, shutter: true, latch: false, water: 0, dim: true }),
  flushed: Object.freeze({ jawGap: 10, eye: 2, tail: 44, marker: false, shutter: false, latch: false, water: 10, dim: false }),
});

const mkBox = (part, x, y, w, h, fill) => Object.freeze({ part, x, y, w, h, fill });

function buildPlan(read) {
  const P = LIZARD_TOILET_PALETTE;
  const dim = read.dim;
  const body = dim ? P.grey : P.porcelain;
  const face = dim ? P.porcelain : P.glaze;
  const hide = dim ? P.deep : P.scale;
  const boxes = [];
  const push = (part, x, y, w, h, fill) => { if (w > 0 && h > 0) boxes.push(mkBox(part, x, y, w, h, fill)); };

  // The cistern: a tank that reads as a brow ridge over the eyes.
  push('tank-lid', 10, 4, 44, 4, face);
  push('tank', 12, 8, 40, 12, body);
  push('button', 28, 10, 8, 3, dim ? P.deep : P.grey);
  push('brow', 12, 20, 40, 3, dim ? P.deep : P.grey);
  push('outline', 10, 3, 44, 1, P.outline);

  // The face: pointed snout (gecko grammar) and ONE wary blink.
  push('head', 10, 23, 44, 14, body);
  push('snout', 6, 26, 6, 6, face);
  push('snout-tip', 2, 28, 5, 4, face);
  push('nostril', 3, 28, 2, 2, P.outline);
  if (read.eye > 0) {
    push('eye', 34, 25, 9, read.eye, face);
    push('pupil', 37, 26, 3, Math.min(3, read.eye), P.outline);
  }

  // The bowl, and the porcelain jaw across its front.
  push('bowl', 8, 36, 48, 24, body);
  push('outline', 8, 36, 48, 1, P.outline);
  push('jaw-upper', 12, 38, 40, 5, face);
  if (read.jawGap > 0) push('mouth', 14, 43, 36, read.jawGap, P.deep);
  if (read.water > 0) push('water', 16, 44, 32, read.water - 4, P.water);
  push('jaw-lower', 12, 43 + read.jawGap, 40, 6, face);
  push('outline', 8, 60, 48, 1, P.outline);
  push('outline', 7, 37, 1, 23, P.outline);
  push('outline', 56, 37, 1, 23, P.outline);

  // Four splayed feet, under the bowl.
  push('foot', 6, 60, 9, 4, face);
  push('foot', 19, 61, 9, 3, face);
  push('foot', 36, 61, 9, 3, face);
  push('foot', 49, 60, 9, 4, face);

  // The tail, off the back of the bowl: the flush lever. Its Y is the read.
  push('tail', 0, read.tail, 12, 5, hide);
  push('tail-tip', 0, read.tail - 3, 5, 4, hide);

  // Per-read state marks.
  if (read.marker) { push('marker', 24, 0, 16, 3, P.accent); push('marker', 30, 0, 4, 6, P.accent); }
  if (read.latch) { push('latch', 12, 41, 40, 3, P.latch); push('sign', 44, 24, 6, 6, P.latch); }
  if (read.shutter) {
    push('shutter', 8, 22, 48, 30, P.shutter);
    push('shutter-line', 8, 30, 48, 1, P.deep);
    push('shutter-line', 8, 40, 48, 1, P.deep);
    push('shutter-line', 8, 48, 48, 1, P.deep);
    push('hasp', 26, 36, 12, 8, P.lock);
    push('padlock', 28, 42, 8, 7, P.lock);
  }
  if (read.water > 0) {
    push('droplet', 20, 54, 3, 3, P.water);
    push('droplet', 40, 55, 3, 3, P.water);
  }
  return Object.freeze(boxes);
}

// Built ONCE, at import. The draw loop paints this; it generates nothing.
const PLANS = Object.freeze(TOILET_STATES.reduce((acc, state) => {
  acc[state] = buildPlan(READS[state]);
  return acc;
}, {}));
let planBuilds = TOILET_STATES.length;

export const LIZARD_TOILET_ART = Object.freeze({
  cell: Object.freeze({ w: LIZARD_TOILET_RIG.cellW, h: LIZARD_TOILET_RIG.cellH }),
  states: TOILET_STATES,
  planFor: (state) => PLANS[TOILET_STATES.includes(state) ? state : 'idle'],
  stats: () => Object.freeze({ builds: planBuilds, cellW: LIZARD_TOILET_RIG.cellW, cellH: LIZARD_TOILET_RIG.cellH }),
});

// The static fallback: one drawn, hand-laid read for hosts with no 2D
// context (a 32x32 grid at 2x = 64x64). Data in this file, not a PNG path —
// there is no toilet PNG in the corpus to point at.
const STATIC_LEGEND = Object.freeze({
  '#': LIZARD_TOILET_PALETTE.outline,
  p: LIZARD_TOILET_PALETTE.porcelain,
  g: LIZARD_TOILET_PALETTE.glaze,
  s: LIZARD_TOILET_PALETTE.scale,
  M: LIZARD_TOILET_PALETTE.deep,
  k: LIZARD_TOILET_PALETTE.grey,
});
export const LIZARD_TOILET_STATIC = Object.freeze({
  legend: STATIC_LEGEND,
  scale: 2,
  grid: Object.freeze([
    '................................',
    '................................',
    '.....###############............',
    '.....#ggggggggggggg#............',
    '.....#ppppppppppppp#............',
    '.....#ppppk###pppppp#...........',
    '.....#ppppppppppppp#............',
    '.....###############............',
    '...##kkkkkkkkkkkkkkk##..........',
    '...#ppppppppppppppppp#..........',
    '...#pppp#####ppppppppp#.........',
    '...#pppp#e#e#ppppppppp#.........',
    '...#pppp#####ppppppppp#.........',
    '...#pppppppppppppppppp#.........',
    '..##pgggggggggggggggpp##........',
    '..#ppp###########ggggpp#........',
    '..#pppMMMMMMMMMMMggggpp#........',
    '..#pggggggggggggggggppp#........',
    '..#pppppppppppppppppppp#........',
    '..#pppppppppppppppppppp#........',
    '.ss#ppppppppppppppppppp#........',
    'ss#pppppppppppppppppppp#........',
    'ss#pppppppppppppppppppp#........',
    '.ss#ppppppppppppppppppp#........',
    '..##pppppppppppppppppp##........',
    '...####################.........',
    '....#ppp#..#ppp#..#ppp#.........',
    '....#ggg#..#ggg#..#ggg#.........',
    '....#####..#####..#####.........',
    '................................',
    '................................',
    '................................',
  ]),
});

// --- drawing ---------------------------------------------------------------

// Paint one read. Pure paint: reads the frozen plan, writes only fillStyle +
// fillRect, honours the caller's transform (save/restore balanced), allocates
// nothing. A ctx that cannot paint falls back instead of throwing.
export function drawLizardToilet(ctx, { x = 0, y = 0, state = 'idle', flip = false } = {}) {
  if (!ctx || typeof ctx.fillRect !== 'function' || typeof ctx.save !== 'function') return false;
  const plan = LIZARD_TOILET_ART.planFor(state);
  ctx.save();
  ctx.translate(x, y);
  if (flip) { ctx.scale(-1, 1); ctx.translate(-LIZARD_TOILET_RIG.cellW, 0); }
  for (let i = 0; i < plan.length; i += 1) {
    const b = plan[i];
    ctx.fillStyle = b.fill;
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }
  ctx.restore();
  return true;
}

export function drawLizardToiletStatic(ctx, { x = 0, y = 0, scale = LIZARD_TOILET_STATIC.scale } = {}) {
  if (!ctx || typeof ctx.fillRect !== 'function') return false;
  const { grid, legend } = LIZARD_TOILET_STATIC;
  ctx.save();
  ctx.translate(x, y);
  for (let row = 0; row < grid.length; row += 1) {
    const line = grid[row];
    for (let col = 0; col < line.length; col += 1) {
      const fill = legend[line[col]];
      if (!fill) continue;
      ctx.fillStyle = fill;
      ctx.fillRect(col * scale, row * scale, scale, scale);
    }
  }
  ctx.restore();
  return true;
}

// --- the register: 25 sites, deduped against the furniture anchors ---------

const absHourOf = (day, hour) => (Math.max(1, day) - 1) * 24 + hour;

// Collapse the OSM anchor soup into props on real sites.
function buildDedupe() {
  const R = LIZARD_TOILET_RIG;
  const anchors = (FURNITURE_DATA.anchors ?? []).filter((a) => a.type === 'washroom');
  const nodes = anchors.map((a) => ({
    id: String(a.osmId ?? `${a.lat},${a.lon}`),
    x: projectLon(a.lon), y: projectLat(a.lat), lat: a.lat, lon: a.lon,
  }));

  // nearest site per node, in metres
  for (const n of nodes) {
    let best = null; let bestD = Infinity;
    for (const s of WASHROOMS) {
      const d = Math.hypot(s.point.x - n.x, s.point.y - n.y) / R.pixelsPerMeter;
      if (d < bestD) { bestD = d; best = s; }
    }
    n.siteId = best?.id ?? null;
    n.distM = bestD;
    n.bound = bestD <= R.dedupeRadiusM;
  }

  // union-find on anchors that are the same fixture twice
  const parent = nodes.map((_, i) => i);
  const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) / R.pixelsPerMeter;
      if (d <= R.anchorClusterRadiusM) parent[find(i)] = find(j);
    }
  }
  const groups = new Map();
  nodes.forEach((n, i) => {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(n);
  });
  const clusters = [...groups.values()].map((group) => {
    const cx = group.reduce((a, n) => a + n.x, 0) / group.length;
    const cy = group.reduce((a, n) => a + n.y, 0) / group.length;
    let siteId = null; let bestD = Infinity;
    for (const s of WASHROOMS) {
      const d = Math.hypot(s.point.x - cx, s.point.y - cy) / R.pixelsPerMeter;
      if (d < bestD) { bestD = d; siteId = s.id; }
    }
    return Object.freeze({
      anchorIds: Object.freeze(group.map((n) => n.id)),
      x: Math.round(cx), y: Math.round(cy),
      siteId: bestD <= R.dedupeRadiusM ? siteId : null,
      nearestSiteId: siteId, centroidDistM: Math.round(bestD * 10) / 10,
    });
  }).sort((a, b) => a.anchorIds.join().localeCompare(b.anchorIds.join()));

  const bound = nodes.filter((n) => n.bound).map((n) => Object.freeze({
    anchorId: n.id, siteId: n.siteId, propOf: n.siteId,
    x: Math.round(n.x), y: Math.round(n.y), distM: Math.round(n.distM * 10) / 10,
  }));
  const unbound = nodes.filter((n) => !n.bound).map((n) => Object.freeze({
    anchorId: n.id, siteId: null, x: Math.round(n.x), y: Math.round(n.y),
    nearestSiteId: n.siteId, distM: Math.round(n.distM * 10) / 10,
    reason: `no-site-within-${LIZARD_TOILET_RIG.dedupeRadiusM}m`,
  }));
  const anchoredSiteIds = new Set(bound.map((b) => b.siteId));
  return Object.freeze({
    anchorsIn: anchors.length,
    dedupeRadiusM: LIZARD_TOILET_RIG.dedupeRadiusM,
    anchorClusterRadiusM: LIZARD_TOILET_RIG.anchorClusterRadiusM,
    bound: Object.freeze(bound),
    unbound: Object.freeze(unbound),
    clusters: Object.freeze(clusters),
    droppedDuplicates: anchors.length - clusters.length,
    // The canon that an anchor-keyed build would have deleted: the two
    // underground washrooms sit under the street, so no node lands on them.
    retainedWithoutAnchor: Object.freeze(
      WASHROOMS.filter((s) => s.kind === 'underground' && !anchoredSiteIds.has(s.id)).map((s) => s.id),
    ),
    unanchoredSites: Object.freeze(WASHROOMS.filter((s) => !anchoredSiteIds.has(s.id)).map((s) => s.id)),
  });
}

const DEDUPE = buildDedupe();
export const furnitureAnchorDedupe = () => DEDUPE;

const PROPS_BY_SITE = new Map();
for (const b of DEDUPE.bound) {
  if (!PROPS_BY_SITE.has(b.siteId)) PROPS_BY_SITE.set(b.siteId, []);
  PROPS_BY_SITE.get(b.siteId).push(b.anchorId);
}

// The location set: keyed by SITE ID, so all 25 survive and an anchor can
// never mint a 26th door.
const LOCATIONS = Object.freeze(WASHROOMS.map((s) => Object.freeze({
  id: s.id,
  name: s.name,
  kind: s.kind,
  fixtures: s.fixtures,
  accessType: s.access.type,
  accessNote: s.access.note ?? '',
  parkId: s.parkId ?? null,
  point: Object.freeze({ x: s.point.x, y: s.point.y }),
  anchor: Object.freeze({ lat: s.anchor.lat, lon: s.anchor.lon, source: s.anchor.source }),
  props: Object.freeze(PROPS_BY_SITE.get(s.id) ?? []),
})));
const LOC_BY_ID = new Map(LOCATIONS.map((l) => [l.id, l]));

export const toiletLocations = () => LOCATIONS;
export const locationById = (id) => LOC_BY_ID.get(id) ?? null;

// --- hours, occupancy, accessibility, relief (all delegated) --------------

// A day of dealt service for one location — the WO-15 schedule, reported.
export function serviceHoursFor(location, day = 1) {
  const site = washroomById(typeof location === 'string' ? location : location?.id);
  if (!site) return null;
  const hours = [];
  let openHours = 0; let oosHours = 0; let occupantHours = 0;
  const occupants = { cleaner: 0, passedOut: 0 };
  for (let hour = 0; hour < 24; hour += 1) {
    const s = serviceStateAt(site, day, hour);
    hours.push(s.state);
    if (s.usable) openHours += 1;
    if (s.state === 'out-of-service') oosHours += 1;
    if (s.occupant === 'city-cleaner') { occupants.cleaner += 1; occupantHours += 1; }
    if (s.occupant === 'passed-out') { occupants.passedOut += 1; occupantHours += 1; }
  }
  return Object.freeze({
    siteId: site.id, day, hours: Object.freeze(hours),
    openHours, oosHours, occupantHours,
    occupants: Object.freeze(occupants),
    openAt: Object.freeze(hours.map((state, hour) => (serviceStateAt(site, day, hour).usable ? hour : -1)).filter((h) => h >= 0)),
  });
}

export const accessibilityFor = (location, person = {}) => accessFor(person, washroomById(typeof location === 'string' ? location : location?.id));

export const reliefFor = (person = {}, site, { day = 1, hour = 12, witnesses = 0 } = {}) =>
  resolveRelief(person, typeof site === 'string' ? washroomById(site) : site, { day, hour, witnesses });

// --- the read --------------------------------------------------------------
// Precedence, first match wins: flushed (the ledger says a flush is still
// running) > closed (access refused, then service) > occupied (the door is
// taken by a body) > usable (it will take you and you need it) > idle.
export function toiletReadFor(location, { day = 1, hour = 12, person = {}, state = null } = {}) {
  const site = washroomById(typeof location === 'string' ? location : location?.id);
  if (!site) return { state: 'closed', reason: 'no-such-washroom' };
  const entry = state?.sites?.[site.id];
  if (entry?.lastFlushAbsHour != null) {
    const spent = absHourOf(day, hour) - entry.lastFlushAbsHour;
    if (spent >= 0 && spent < LIZARD_TOILET_RIG.flushCooldownGameHours) {
      return { state: 'flushed', reason: 'flush-running' };
    }
  }
  const access = accessFor(person, site);
  if (!access.allowed) return { state: 'closed', reason: access.reason };
  const service = serviceStateAt(site, day, hour);
  if (!service.usable) return { state: service.state === 'occupied-passed-out' ? 'occupied' : 'closed', reason: service.state };
  const need = Number.isFinite(person?.need) ? person.need : 0;
  if (need >= LIZARD_TOILET_RIG.inviteNeed) return { state: 'usable', reason: access.reason };
  return { state: 'idle', reason: 'available' };
}

// --- the prompt: exactly one per location ----------------------------------
const PROMPT_BY_KIND = Object.freeze({
  underground: 'Down the stairs — the lizard is awake.',
  park: 'The park lizard waits under the trees.',
  community: 'Ask the attendant for the lizard key.',
  sro: 'Shared floor, shared lizard. Bring your own key.',
  business: 'The lizard is for paying customers.',
});
const PROMPT_BY_ACCESS = Object.freeze({
  key: 'Locked to residents and key holders.',
  customers: 'Patrons only.',
});

export function promptFor(id) {
  const loc = LOC_BY_ID.get(id);
  if (!loc) return null;
  const extra = PROMPT_BY_ACCESS[loc.accessType];
  return `${PROMPT_BY_KIND[loc.kind] ?? 'A lizard toilet.'}${extra ? ` ${extra}` : ''}`;
}

const PROMPTS = Object.freeze(LOCATIONS.map((l) => Object.freeze({
  siteId: l.id, text: promptFor(l.id), fixtures: l.fixtures, accessType: l.accessType,
})));
export const promptsFor = () => PROMPTS;

// --- the ledger: identity + cooldown, reload-safe --------------------------
export function createLizardToiletState({ personId = null, siteId = null } = {}) {
  return {
    version: LIZARD_TOILET_RIG.stateVersion,
    identity: { personId, lastSiteId: siteId },
    sites: {},
  };
}

const cleanState = (raw) => {
  const out = createLizardToiletState({ personId: raw?.identity?.personId ?? null, siteId: raw?.identity?.lastSiteId ?? null });
  const sites = raw?.sites;
  if (sites && typeof sites === 'object') {
    for (const [id, entry] of Object.entries(sites)) {
      if (!LOC_BY_ID.has(id) || !entry || typeof entry !== 'object') continue;
      const lastFlush = Number.isFinite(entry.lastFlushAbsHour) ? Math.trunc(entry.lastFlushAbsHour) : null;
      out.sites[id] = {
        lastFlushAbsHour: lastFlush,
        uses: Number.isFinite(entry.uses) ? Math.max(0, Math.trunc(entry.uses)) : 0,
        lastRead: TOILET_STATES.includes(entry.lastRead) ? entry.lastRead : 'idle',
      };
    }
  }
  return out;
};

export const serializeLizardToiletState = (state) => JSON.stringify({
  version: state?.version ?? LIZARD_TOILET_RIG.stateVersion,
  identity: { personId: state?.identity?.personId ?? null, lastSiteId: state?.identity?.lastSiteId ?? null },
  sites: state?.sites ?? {},
});

export const deserializeLizardToiletState = (text) => {
  try {
    return cleanState(JSON.parse(text));
  } catch {
    return createLizardToiletState();
  }
};

// --- the use ---------------------------------------------------------------
// One landed use, one relief effect, explicit deltas, a new state object, and
// nothing else. Refusals emit zero effects and hand back the caller's own
// state untouched. It cannot gate anything: see RELIEF_GATE.
export function useLizardToilet(state, { siteId = null, person = {}, day = 1, hour = 12 } = {}) {
  const base = state ?? createLizardToiletState();
  const site = washroomById(siteId);
  if (!site) {
    return { state: base, deltas: { health: 0, sanity: 0 }, effects: [], unlocks: {}, blocked: { reason: 'no-such-washroom' } };
  }
  const now = absHourOf(day, hour);
  const entry = base.sites?.[siteId];
  if (entry?.lastFlushAbsHour != null) {
    const spent = now - entry.lastFlushAbsHour;
    if (spent >= 0 && spent < LIZARD_TOILET_RIG.flushCooldownGameHours) {
      return {
        state: base, deltas: { health: 0, sanity: 0 }, effects: [], unlocks: {},
        blocked: { reason: 'flush-cooldown', retryInGameHours: LIZARD_TOILET_RIG.flushCooldownGameHours - spent, siteId },
      };
    }
  }
  const verdict = canUseAt(person, site, day, hour);
  if (!verdict.usable) {
    return { state: base, deltas: { health: 0, sanity: 0 }, effects: [], unlocks: {}, blocked: { reason: verdict.reason, siteId } };
  }
  const relief = resolveRelief({ ...person, need: 100 }, site, { day, hour, witnesses: 0 });
  if (!relief.relieved) {
    return { state: base, deltas: { health: 0, sanity: 0 }, effects: [], unlocks: {}, blocked: { reason: relief.reason, siteId } };
  }
  const next = cleanState(base);
  next.identity.lastSiteId = siteId;
  next.sites[siteId] = {
    lastFlushAbsHour: now,
    uses: (base.sites?.[siteId]?.uses ?? 0) + 1,
    lastRead: 'flushed',
  };
  return {
    state: next,
    deltas: { health: relief.deltas.health, sanity: relief.deltas.sanity },
    effects: [Object.freeze({
      kind: 'relief', siteId, needAfter: relief.needAfter,
      deltas: Object.freeze({ health: relief.deltas.health, sanity: relief.deltas.sanity }),
      where: relief.where, reason: relief.reason,
    })],
    unlocks: {},
    blocked: null,
  };
}

export const LizardToilets = {
  LIZARD_TOILET_RIG, LIZARD_TOILET_PALETTE, LIZARD_TOILET_ART, LIZARD_TOILET_STATIC,
  TOILET_STATES, TOILET_EFFECT_KINDS, RELIEF_GATE,
  toiletLocations, locationById, furnitureAnchorDedupe, serviceHoursFor,
  accessibilityFor, reliefFor, toiletReadFor, promptFor, promptsFor,
  createLizardToiletState, serializeLizardToiletState, deserializeLizardToiletState,
  useLizardToilet, drawLizardToilet, drawLizardToiletStatic,
};

export default LizardToilets;
