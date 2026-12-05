// sewers.js — THE UNDER-MAP (WO-14: sewers + what lives under
// the grates).
//
// client/data/sewers.json carries a pipe network derived from
// the dealt street grid's own specs (client/js/map.js
// AVENUE_SPECS / CROSS_SPECS) through the estate projection
// (DTES_DATA.meta: origin 49.320 / -123.170, 32 px/m): a junction
// under every street junction, a main under every street,
// drainage computed to the Burrard Inlet outfall and the Heatley
// CSO gate. Access is manholes at the junctions, storm grates at
// the block midpoints, and the two real underground washrooms —
// Main & Hastings and Victory Square (RFC-004 SS1) — whose stairs
// come down into the network.
//
// What's down here is dealt, never rolled at spawn (the
// street-life discipline): maintenance crews on shifts at named
// manholes, named dwellers in dry side chambers, and the
// cryptids. Cryptid encounters are EVIDENCE FIRST, always —
// tracks and sounds on an ordinary strange night, a glimpse only
// on a night with evidence, a body only on a night with a
// glimpse. The dial math (data.dials.cryptid) puts an
// unconditional body at 0.000486 per type per night. The parked
// warmage concept (client/assets/enemies/official/) is NOT an
// enemy order and does not appear here.
//
// This module is NOT wired into map.js / main.js — integration
// is a later lane's job, same as pigs.js / charactergen.js.

import SEWER_DATA from '../../data/sewers.json' with { type: 'json' };
import { sha256Bytes } from './charactergen.js';

export const SEWER_DIALS = SEWER_DATA.dials;
export const PIPE_CLASSES = SEWER_DATA.pipeClasses;
export const LIGHT_RULES = SEWER_DATA.rules.light;
export const WATER_RULES = SEWER_DATA.rules.water;
export const PLACEMENT_RULES = SEWER_DATA.rules.placement;
export const CREWS = SEWER_DATA.crews;
export const DWELLERS = SEWER_DATA.dwellers;
export const CRYPTIDS = SEWER_DATA.cryptids;
export const CHAMBERS = SEWER_DATA.chambers;

const PPM = SEWER_DATA.meta.pixelsPerMeter;
const CHAMBER_RADIUS_M = 5; // a chamber is a room, not a point

const nodesById = new Map(SEWER_DATA.nodes.map(n => [n.id, n]));
const pipesById = new Map(SEWER_DATA.pipes.map(p => [p.id, p]));
const adjacency = new Map(SEWER_DATA.nodes.map(n => [n.id, []]));
for (const p of SEWER_DATA.pipes) {
  adjacency.get(p.a).push({ to: p.b, pipeId: p.id, lengthM: p.lengthM });
  adjacency.get(p.b).push({ to: p.a, pipeId: p.id, lengthM: p.lengthM });
}

export function networkSummary() {
  return {
    nodes: SEWER_DATA.nodes.length,
    pipes: SEWER_DATA.pipes.length,
    accessPoints: SEWER_DATA.accessPoints.length,
    chambers: SEWER_DATA.chambers.length,
    sinks: SEWER_DATA.nodes.filter(n => n.kind === 'outfall' || n.kind === 'cso').map(n => n.id),
  };
}
export function nodeById(id) { return nodesById.get(id) ?? null; }
export function pipeById(id) { return pipesById.get(id) ?? null; }
export function allNodes() { return SEWER_DATA.nodes; }
export function allPipes() { return SEWER_DATA.pipes; }
export function accessPoints(kind = null) {
  return kind ? SEWER_DATA.accessPoints.filter(a => a.kind === kind) : SEWER_DATA.accessPoints;
}
export function accessPointById(id) {
  return SEWER_DATA.accessPoints.find(a => a.id === id) ?? null;
}

// Follow the data's drainage pointers from any node to its sink.
// The pointers strictly decrease in drainageIndexM (computed by
// Dijkstra in the generator), so this terminates and cannot
// cycle; the guard is belt-and-braces, not load-bearing.
export function drainagePath(nodeId) {
  const path = [];
  const seen = new Set();
  let cur = nodesById.get(nodeId);
  if (!cur) return null;
  while (cur) {
    if (seen.has(cur.id)) return null;
    seen.add(cur.id);
    path.push(cur.id);
    if (cur.drainsTo === null) break;
    cur = nodesById.get(cur.drainsTo);
  }
  return path;
}

// Shortest pipe route between two nodes (BFS over the grid), or
// null when no route exists.
export function routeBetween(aId, bId) {
  if (!nodesById.has(aId) || !nodesById.has(bId)) return null;
  if (aId === bId) return [aId];
  const prev = new Map([[aId, null]]);
  const queue = [aId];
  while (queue.length) {
    const u = queue.shift();
    for (const e of adjacency.get(u)) {
      if (prev.has(e.to)) continue;
      prev.set(e.to, u);
      if (e.to === bId) {
        const path = [bId];
        let c = bId;
        while (prev.get(c) !== null) { c = prev.get(c); path.unshift(c); }
        return path;
      }
      queue.push(e.to);
    }
  }
  return null;
}

function distToSegmentM(x, y, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((x - ax) * dx + (y - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy)) / PPM;
}

// Placement legality (data.rules.placement): inside a chamber,
// or within the corridor margin of a pipe centreline. Anything
// else below the block is soil and other people's basements.
export function placementLegal(x, y) {
  for (const ch of SEWER_DATA.chambers) {
    if (Math.hypot(x - ch.x, y - ch.y) / PPM <= CHAMBER_RADIUS_M) {
      return { legal: true, reason: `inside ${ch.name}`, chamberId: ch.id, distanceM: 0 };
    }
  }
  let best = null;
  for (const p of SEWER_DATA.pipes) {
    const a = nodesById.get(p.a), b = nodesById.get(p.b);
    const d = distToSegmentM(x, y, a.x, a.y, b.x, b.y);
    if (!best || d < best.distanceM) best = { pipeId: p.id, distanceM: d };
  }
  if (best && best.distanceM <= PLACEMENT_RULES.corridorMarginM) {
    return { legal: true, reason: `within corridor of ${best.pipeId}`, ...best };
  }
  return { legal: false, reason: 'off-network: no pipe corridor or chamber here', ...best };
}

// Light, from the data rules: no ambient below grade. Daylight
// shafts at access points (strength falls off from the 13:00
// peak, gone at night), washroom stairwells, and any carried /
// placed sources the caller supplies as { kind, x, y }.
export function lightAt(x, y, { hour = 0, carried = [] } = {}) {
  const lit = [];
  const shaft = LIGHT_RULES.sources.find(s => s.kind === 'access-shaft-day');
  const shaftStrength = Math.max(0, 1 - Math.abs(hour - shaft.peakHour) * LIGHT_RULES.grateShaftFalloffPerHour);
  if (shaftStrength > 0.05) {
    for (const ap of SEWER_DATA.accessPoints) {
      if (Math.hypot(x - ap.x, y - ap.y) / PPM <= shaft.radiusM) {
        lit.push({ kind: shaft.kind, at: ap.id, strength: Math.round(shaftStrength * 100) / 100 });
        break;
      }
    }
  }
  const stair = LIGHT_RULES.sources.find(s => s.kind === 'washroom-stairwell');
  for (const ap of accessPoints('washroom')) {
    if (Math.hypot(x - ap.x, y - ap.y) / PPM <= stair.radiusM) {
      lit.push({ kind: stair.kind, at: ap.id, strength: 1 });
      break;
    }
  }
  for (const src of carried) {
    const rule = LIGHT_RULES.sources.find(s => s.kind === src.kind);
    if (!rule) continue;
    if (Math.hypot(x - src.x, y - src.y) / PPM <= rule.radiusM) {
      lit.push({ kind: src.kind, at: 'carried', strength: 1 });
    }
  }
  const strength = lit.reduce((m, s) => Math.max(m, s.strength), 0);
  return { level: strength >= 0.5 ? 'lit' : strength > 0 ? 'dim' : 'dark', strength, sources: lit };
}

// Water, from the data rules: flow depth per pipe class per
// weather state; a pipe past passableMaxM is flooded.
export function flowState(weather = 'dry') {
  const key = { dry: 'dryFlowM', rain: 'rainFlowM', storm: 'stormFlowM' }[weather];
  if (!key) return null;
  const flowByClass = {};
  const floodedPipeIds = [];
  for (const [cls, spec] of Object.entries(PIPE_CLASSES)) flowByClass[cls] = spec[key];
  for (const p of SEWER_DATA.pipes) {
    if (PIPE_CLASSES[p.class][key] > WATER_RULES.passableMaxM) floodedPipeIds.push(p.id);
  }
  return { weather, flowByClass, floodedPipeIds, csoDischarging: weather === 'storm' };
}

// Deterministic stream from a seed string: sha256(seed|counter),
// the charactergen discipline — same night, every machine.
function rngStream(seed) {
  let counter = 0;
  return () => {
    const digest = sha256Bytes(`${seed}|${counter}`);
    counter += 1;
    return (((digest[0] << 24) | (digest[1] << 16) | (digest[2] << 8) | digest[3]) >>> 0) / 4294967296;
  };
}

// Deal one night below grade: crews on shift, dwellers in
// chambers, cryptid evidence on the ladder. Deterministic in
// (seed, weather); nothing is rolled at spawn.
export function dealNight(seed, { weather = 'dry' } = {}) {
  const rng = rngStream(`sewers|${seed}|${weather}`);
  const flow = flowState(weather);

  const manholes = accessPoints('manhole');
  const crews = CREWS.map(crew => {
    const assigned = [];
    const pool = crew.id === 'crew-washroom' ? accessPoints('washroom') : manholes;
    for (let i = 0; i < crew.manholesPerShift; i += 1) {
      assigned.push(pool[Math.floor(rng() * pool.length)].id);
    }
    return { crewId: crew.id, window: crew.window, accessPointIds: assigned };
  });

  const dwellers = DWELLERS.map((d, i) => ({
    dwellerId: d.id,
    chamberId: CHAMBERS[(i + Math.floor(rng() * CHAMBERS.length)) % CHAMBERS.length].id,
  }));

  const d = SEWER_DIALS.cryptid;
  const mult = weather === 'storm' ? d.stormMultiplier : 1;
  let bodies = 0;
  const encounters = [];
  for (const c of CRYPTIDS) {
    if (rng() >= d.evidenceChancePerTypePerNight * mult) continue;
    const stages = ['tracks', 'sounds'];
    let stage = 'evidence';
    if (rng() < d.glimpseChanceGivenEvidence) {
      stages.push('glimpse');
      stage = 'glimpse';
      if (rng() < d.bodyChanceGivenGlimpse && bodies < d.maxBodyEncountersPerNight) {
        stages.push('body');
        stage = 'body';
        bodies += 1;
      }
    }
    const homePipes = SEWER_DATA.pipes.filter(p => p.class === c.homePipeClass);
    const pipe = homePipes[Math.floor(rng() * homePipes.length)];
    encounters.push({
      cryptidId: c.id, stage, pipeId: pipe.id,
      flooded: flow.floodedPipeIds.includes(pipe.id),
      evidence: stages.map(s => ({ stage: s, text: c.evidence[s] })),
    });
  }

  return { seed, weather, crews, dwellers, encounters, csoDischarging: flow.csoDischarging };
}
