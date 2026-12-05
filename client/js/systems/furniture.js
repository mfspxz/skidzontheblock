// furniture.js — WO-16: THE STREET FURNITURE LAYER.
//
// The map's furniture — benches, shelters, bike racks,
// newspaper boxes, hydrants, planters, bus shelters, pay
// phones, needle drops, memorials, and the rest — as DATA
// plus one deterministic dealer. Data lives in
// client/data/furniture.json:
//
//   - anchors: real lat/lon coordinates extracted from the
//     estate-held OpenStreetMap extract
//     (data/osm-dtes-core-raw.json — the same source the
//     game's places were generated from). 372 nodes: 177
//     bike racks, 106 benches, 42 waste baskets, 22 post
//     boxes, 14 washrooms, 8 drinking fountains, 2 waste
//     disposals, 1 bus shelter. Every anchor carries its
//     OSM node id.
//   - namedAnchors: hand-carried real records (the VANDU
//     sharps drop, from the WO-10 record in map.js).
//   - dealRules: types with no estate-held coordinate
//     source are DEALT on the street network — hydrants
//     and pay phones and newspaper boxes at corners,
//     planters and supplemental benches and needle drops
//     along the sidewalk bands, bus shelters at the map's
//     five Hastings stops, memorials at Ashtray Alley and
//     the park grounds. Dealt density follows the sourced
//     population model (systems/density.js): a zone's
//     spacing tightens as its modelled peak people-present
//     rises. Dealt placement is game placement, never
//     surveyed fact, and every dealt item says so
//     (source: 'dealt').
//
// PLACEMENT LAW (the live-defects rules, receipts/
// LIVE-DEFECTS-2026-11-23.md §B): no item inside a building
// footprint (the item's centre AND its four footprint
// corners are tested against the real footprint polygons),
// no item on a spawn point (clearance in the data's
// rules), no item on the asphalt, no item on solid ground
// (the collision grid's own word: buildings, water,
// border). An anchor that projects somewhere illegal is
// nudged to the nearest legal ground within reach and the
// nudge is recorded on the item; an anchor with no legal
// ground within reach is dropped and the drop is counted
// in the deal report. Nothing lands illegally and nothing
// vanishes silently.
//
// The dealer is deterministic: FNV-1a hash-seeded, no
// Math.random, no clock. Same ground in, same furniture
// out, byte for byte.
//
// THIS MODULE IS NOT WIRED INTO map.js/main.js. The host
// passes the map's geometry as `ground`:
//
//   ground = {
//     width, height, ppm,
//     streets, crossStreets,   // the Map rects
//     buildings,               // [{ points, bounds }]
//     spawnPoints, busStops, namedAlleys, parks,
//     solidAt(x, y),           // world-coords solidity
//   }
//
// and gets back { items, report }. tools/furniture_test.mjs
// deals over the real Map and proves the placement law.

import FURNITURE_DATA from '../../data/furniture.json' with { type: 'json' };
import { DTES_DATA } from '../dtes-places.js';
import { densityZoneAt, peoplePresent } from './density.js';

export { FURNITURE_DATA };

// The dial-sheet registry (the tree scan's contract in
// tools/dial_sheet_test.mjs: an exported *DIALS const). The
// module's dials are the data file's own tables — the
// placement rules every legality test reads, the deal
// rules, and the type table — held here by reference, never
// copied, so the sheet can never drift from the data the
// dealer runs on. (The anchors are placement data, not
// dials, and stay out.)
export const FURNITURE_DIALS = Object.freeze({
  rules: FURNITURE_DATA.rules,
  dealRules: FURNITURE_DATA.dealRules,
  types: FURNITURE_DATA.types,
});

const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const ORIGIN_LAT = DTES_DATA.meta.originLat;
const ORIGIN_LON = DTES_DATA.meta.originLon;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);

export function projectLon(lon) { return (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER; }
export function projectLat(lat) { return (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER; }

export const FURNITURE_TYPES = new Map((FURNITURE_DATA.types || []).map((t) => [t.id, t]));

// FNV-1a, the map's own hash (map.js hashId) — one seed
// discipline for the whole street: the street is dealt,
// not rolled.
function hashId(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function hash01(value) { return (hashId(value) % 100000) / 100000; }

// --- zone density: spacing follows the sourced model -----
// A zone's factor is its modelled peak people-present
// midpoint over the densest zone's. The Hastings corridor
// is a band in the model; densityZoneAt names it.
const ZONE_PEAK_MID = (() => {
  const peaks = new Map();
  let max = 0;
  for (const zoneId of ['main-hastings-crossroads', 'oppenheimer', 'chinatown', 'gastown', 'dtes-core', 'hastings-corridor']) {
    const reading = peoplePresent(zoneId, { hour: 13 });
    if (!reading) continue;
    const midPeak = (reading.peak[0] + reading.peak[1]) / 2;
    peaks.set(zoneId, midPeak);
    if (midPeak > max) max = midPeak;
  }
  return { peaks, max };
})();

// Off-model ground has no sourced count at all — unknown,
// not "busier than the quietest zone". Its factor is the
// quietest modelled zone's factor, so unmodelled streets
// are never dealt denser than the emptiest ground the
// model actually counted. (The data's
// densityOffModelFactor is the fallback if the model
// ever reads no zones at all.)
const MIN_ZONE_FACTOR = (() => {
  if (!ZONE_PEAK_MID.peaks.size || ZONE_PEAK_MID.max === 0) return FURNITURE_DATA.rules.densityOffModelFactor;
  let min = Infinity;
  for (const peak of ZONE_PEAK_MID.peaks.values()) min = Math.min(min, peak / ZONE_PEAK_MID.max);
  return Math.max(0.05, min);
})();

export function zoneDensityFactor(zoneId) {
  if (!zoneId) return MIN_ZONE_FACTOR;
  const peak = ZONE_PEAK_MID.peaks.get(zoneId);
  if (peak === undefined || ZONE_PEAK_MID.max === 0) return MIN_ZONE_FACTOR;
  return Math.max(0.05, Math.min(1, peak / ZONE_PEAK_MID.max));
}

// The dealt spacing for one rule in one zone: the densest
// ground gets the base spacing; emptier ground stretches
// it by up to 1/densityFloorFactor.
export function furnitureSpacingM(rule, zoneId) {
  const floor = FURNITURE_DATA.rules.densityFloorFactor;
  const factor = zoneDensityFactor(zoneId);
  return rule.baseSpacingM / (floor + (1 - floor) * factor);
}

// --- placement law ----------------------------------------
function pointInPolygon(points, x, y) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// A coarse bucket index over building bounds, so a
// legality test only polygon-tests the handful of
// footprints that could contain the point.
function buildingIndex(buildings) {
  const CELL_PX = 512;
  const buckets = new Map();
  const key = (bx, by) => `${bx},${by}`;
  buildings.forEach((b, idx) => {
    const x0 = Math.floor(b.bounds.x / CELL_PX);
    const x1 = Math.floor((b.bounds.x + b.bounds.width) / CELL_PX);
    const y0 = Math.floor(b.bounds.y / CELL_PX);
    const y1 = Math.floor((b.bounds.y + b.bounds.height) / CELL_PX);
    for (let bx = x0; bx <= x1; bx += 1) {
      for (let by = y0; by <= y1; by += 1) {
        const k = key(bx, by);
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(idx);
      }
    }
  });
  return {
    contains(x, y) {
      const list = buckets.get(key(Math.floor(x / CELL_PX), Math.floor(y / CELL_PX)));
      if (!list) return false;
      for (const idx of list) {
        const b = buildings[idx];
        if (x < b.bounds.x || x >= b.bounds.x + b.bounds.width || y < b.bounds.y || y >= b.bounds.y + b.bounds.height) continue;
        if (pointInPolygon(b.points, x, y)) return true;
      }
      return false;
    },
  };
}

function insideRect(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

// The one legality test every placement — anchored, dealt,
// nudged — must pass. Returns { ok } or { ok: false,
// reason } with the first law broken.
export function furniturePlacementLegal(ground, index, typeDef, x, y) {
  const ppm = ground.ppm;
  const rules = FURNITURE_DATA.rules;
  const hw = (typeDef.footprintM.w / 2) * ppm;
  const hh = (typeDef.footprintM.h / 2) * ppm;
  const pts = [
    [x, y],
    [x - hw, y - hh], [x + hw, y - hh], [x - hw, y + hh], [x + hw, y + hh],
  ];
  const margin = rules.worldMarginM * ppm;
  for (const [px, py] of pts) {
    if (!Number.isFinite(px) || !Number.isFinite(py)
      || px < margin || py < margin || px >= ground.width - margin || py >= ground.height - margin) {
      return { ok: false, reason: 'out-of-world' };
    }
    if (index.contains(px, py)) return { ok: false, reason: 'building-footprint' };
    for (const road of ground.streets) if (insideRect(road, px, py)) return { ok: false, reason: 'on-roadway' };
    for (const road of ground.crossStreets) if (insideRect(road, px, py)) return { ok: false, reason: 'on-roadway' };
  }
  if (typeof ground.solidAt === 'function' && ground.solidAt(x, y)) {
    return { ok: false, reason: 'solid-ground' };
  }
  const centreClear = rules.spawnClearanceM * ppm;
  const cornerClear = rules.spawnCornerClearanceM * ppm;
  for (const spawn of ground.spawnPoints || []) {
    if (Math.hypot(x - spawn.x, y - spawn.y) < centreClear) return { ok: false, reason: 'spawn-clearance' };
    for (const [px, py] of pts.slice(1)) {
      if (Math.hypot(px - spawn.x, py - spawn.y) < cornerClear) return { ok: false, reason: 'spawn-clearance' };
    }
  }
  return { ok: true };
}

// The nearest legal ground to a point, in deterministic
// rings — the map's own spawn discipline (rings outward,
// first ground that fits wins). Returns null when no legal
// point stands within the data's nudge reach.
function nudgeToLegal(ground, index, typeDef, x, y) {
  const ppm = ground.ppm;
  const reach = FURNITURE_DATA.rules.nudgeReachM;
  const start = hashId(`${Math.round(x)},${Math.round(y)}`) % 16;
  for (let r = 1; r <= reach; r += 1) {
    for (let k = 0; k < 16; k += 1) {
      const a = ((start + k) % 16) * (Math.PI / 8);
      const cx = x + Math.cos(a) * r * ppm;
      const cy = y + Math.sin(a) * r * ppm;
      if (furniturePlacementLegal(ground, index, typeDef, cx, cy).ok) return { x: cx, y: cy, distM: r };
    }
  }
  return null;
}

// --- the dealer -------------------------------------------
export function dealFurniture(ground, data = FURNITURE_DATA) {
  const ppm = ground.ppm;
  const rules = data.rules;
  const index = buildingIndex(ground.buildings || []);
  const items = [];
  const placed = []; // separation ledger: {x, y, type}
  const report = {
    anchors: { total: 0, placedAsIs: 0, nudged: 0, deduped: 0, dropped: 0, dropReasons: {} },
    dealt: { byType: {} },
    bandStats: {},
    totals: { items: 0, byType: {}, byZone: {} },
  };
  const counters = new Map();

  function separationOk(x, y, type) {
    const sameMin = rules.minSeparationM * ppm;
    const crossMin = 0.35 * ppm;
    for (const p of placed) {
      const d = Math.hypot(x - p.x, y - p.y);
      if (p.type === type && d < sameMin) return false;
      if (p.type !== type && d < crossMin) return false;
    }
    return true;
  }

  function place(typeDef, x, y, extra) {
    const n = (counters.get(typeDef.id) || 0) + 1;
    counters.set(typeDef.id, n);
    const item = {
      id: `furn-${typeDef.id}-${String(n).padStart(3, '0')}`,
      type: typeDef.id,
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
      zone: densityZoneAt(x, y),
      solid: typeDef.solid,
      interactions: typeDef.interactions,
      ...extra,
    };
    items.push(item);
    placed.push({ x, y, type: typeDef.id });
    return item;
  }

  // Anchors first: real ground claims its spots before
  // anything is dealt around it.
  const allAnchors = [
    ...(data.anchors || []).map((a) => ({ ...a, named: false })),
    ...(data.namedAnchors || []).map((a) => ({ ...a, named: true })),
  ];
  for (const anchor of allAnchors) {
    const typeDef = FURNITURE_TYPES.get(anchor.type);
    report.anchors.total += 1;
    if (!typeDef) {
      report.anchors.dropped += 1;
      report.anchors.dropReasons['unknown-type'] = (report.anchors.dropReasons['unknown-type'] || 0) + 1;
      continue;
    }
    const x = projectLon(anchor.lon);
    const y = projectLat(anchor.lat);
    const extra = {
      source: anchor.named ? 'named-anchor' : 'osm-anchor',
      ...(anchor.osmId !== undefined ? { osmId: anchor.osmId } : {}),
      ...(anchor.name ? { name: anchor.name } : {}),
      ...(anchor.tags ? { tags: anchor.tags } : {}),
      ...(anchor.source && anchor.named ? { sourceNote: anchor.source } : {}),
    };
    if (!separationOk(x, y, anchor.type)) {
      report.anchors.deduped += 1;
      continue;
    }
    const legal = furniturePlacementLegal(ground, index, typeDef, x, y);
    if (legal.ok) {
      place(typeDef, x, y, extra);
      report.anchors.placedAsIs += 1;
      continue;
    }
    const nudged = nudgeToLegal(ground, index, typeDef, x, y);
    if (nudged && separationOk(nudged.x, nudged.y, anchor.type)) {
      place(typeDef, nudged.x, nudged.y, { ...extra, nudgedFromM: nudged.distM });
      report.anchors.nudged += 1;
      continue;
    }
    report.anchors.dropped += 1;
    const reason = legal.reason;
    report.anchors.dropReasons[reason] = (report.anchors.dropReasons[reason] || 0) + 1;
  }

  // Dealt placement, rule by rule, in the data's order.
  for (const rule of data.dealRules || []) {
    const typeDef = FURNITURE_TYPES.get(rule.type);
    if (!typeDef) continue;
    let dealtCount = 0;
    const tryDeal = (x, y, extra = {}) => {
      if (!furniturePlacementLegal(ground, index, typeDef, x, y).ok) return false;
      if (!separationOk(x, y, rule.type)) return false;
      if (rule.minSameTypeM) {
        for (const p of placed) {
          if (p.type === rule.type && Math.hypot(x - p.x, y - p.y) < rule.minSameTypeM * ppm) return false;
        }
      }
      place(typeDef, x, y, { source: 'dealt', ...extra });
      dealtCount += 1;
      return true;
    };

    if (rule.mode === 'band') {
      const stats = {};
      const statFor = (zone) => {
        const k = zone || 'off-model';
        if (!stats[k]) stats[k] = { candidates: 0, placed: 0 };
        return stats[k];
      };
      const off = rules.bandOffsetM * ppm;
      const step = rules.bandStepM;
      const walkBand = (fixed, from, to, horizontal, streetName) => {
        let acc = 0;
        for (let t = 8; t <= to - from - 8; t += step) {
          const x = horizontal ? from + t * ppm : fixed;
          const y = horizontal ? fixed : from + t * ppm;
          const zone = densityZoneAt(x, y);
          if (rule.zones && !rule.zones.includes(zone)) { acc = 0; continue; }
          statFor(zone).candidates += 1;
          acc += step;
          const spacing = furnitureSpacingM(rule, zone);
          if (acc < spacing) continue;
          const jitter = (hash01(`${rule.type}:${streetName}:${Math.round(fixed)}:${Math.round(t)}`) - 0.5) * spacing * 0.4;
          const jx = horizontal ? x + jitter * ppm : x;
          const jy = horizontal ? y : y + jitter * ppm;
          if (tryDeal(jx, jy)) {
            statFor(zone).placed += 1;
            acc = 0;
          } else {
            acc = spacing * 0.5;
          }
        }
      };
      for (const street of ground.streets) {
        walkBand(street.y - off, street.x, street.x + street.width, true, `${street.name} N`);
        walkBand(street.y + street.height + off, street.x, street.x + street.width, true, `${street.name} S`);
      }
      for (const road of ground.crossStreets) {
        walkBand(road.x - off, road.y, road.y + road.height, false, `${road.name} W`);
        walkBand(road.x + road.width + off, road.y, road.y + road.height, false, `${road.name} E`);
      }
      report.bandStats[rule.type] = stats;
    }

    if (rule.mode === 'corners') {
      const off = (rule.cornerOffsetM ?? 1.3) * ppm;
      const avenues = (ground.streets || []).filter((s) => !rule.avenues || rule.avenues.includes(s.name));
      let stop = false;
      for (const avenue of avenues) {
        if (stop) break;
        for (const cross of ground.crossStreets) {
          if (stop) break;
          for (const sx of [1, -1]) {
            for (const sy of [1, -1]) {
              if (rule.max && dealtCount >= rule.max) { stop = true; break; }
              const gate = hash01(`${rule.type}:${avenue.name}:${cross.name}:${sx}:${sy}`);
              if (gate >= rule.gate) continue;
              const x = cross.centerX + sx * (cross.width / 2 + off);
              const y = avenue.centerY + sy * (avenue.height / 2 + off);
              tryDeal(x, y, { corner: `${avenue.name} / ${cross.name}` });
            }
          }
        }
      }
    }

    if (rule.mode === 'alleys') {
      for (const alley of ground.namedAlleys || []) {
        const spots = [
          [alley.x1 + 3 * ppm, alley.y + 3 * ppm],
          [(alley.x1 + alley.x2) / 2, alley.y - 3 * ppm],
          [alley.x2 - 3 * ppm, alley.y + 3 * ppm],
        ];
        for (const [x, y] of spots) {
          if (furniturePlacementLegal(ground, index, typeDef, x, y).ok) {
            tryDeal(x, y, { alley: alley.name });
          } else {
            const nudged = nudgeToLegal(ground, index, typeDef, x, y);
            if (nudged) tryDeal(nudged.x, nudged.y, { alley: alley.name, nudgedFromM: nudged.distM });
          }
        }
      }
    }

    if (rule.mode === 'bus-stops') {
      for (const stop of ground.busStops || []) {
        let avenue = null;
        let best = Infinity;
        for (const street of ground.streets) {
          if (stop.x < street.x || stop.x >= street.x + street.width) continue;
          const d = Math.abs(stop.y - street.centerY);
          if (d < best) { best = d; avenue = street; }
        }
        if (!avenue) continue;
        const side = stop.y >= avenue.centerY ? 1 : -1;
        const y = side > 0 ? avenue.y + avenue.height + 1.3 * ppm : avenue.y - 1.3 * ppm;
        if (furniturePlacementLegal(ground, index, typeDef, stop.x, y).ok) {
          tryDeal(stop.x, y, { name: `Bus shelter — ${stop.name}`, stop: stop.id });
        } else {
          const nudged = nudgeToLegal(ground, index, typeDef, stop.x, y);
          if (nudged) tryDeal(nudged.x, nudged.y, { name: `Bus shelter — ${stop.name}`, stop: stop.id, nudgedFromM: nudged.distM });
        }
      }
    }

    if (rule.mode === 'park-shelters') {
      for (const park of ground.parks || []) {
        const x = park.rect.x + park.rect.width / 2;
        const y = park.rect.y + park.rect.height / 2;
        const extra = { name: `${park.name} shelter`, park: park.name };
        if (furniturePlacementLegal(ground, index, typeDef, x, y).ok) {
          tryDeal(x, y, extra);
        } else {
          const nudged = nudgeToLegal(ground, index, typeDef, x, y);
          if (nudged) tryDeal(nudged.x, nudged.y, { ...extra, nudgedFromM: nudged.distM });
        }
      }
    }

    if (rule.mode === 'memorials') {
      const ashtray = (ground.namedAlleys || []).find((a) => a.id === 'ashtrey-alley');
      if (ashtray) {
        const x = (ashtray.x1 + ashtray.x2) / 2;
        const y = ashtray.y - 3 * ppm;
        const extra = {
          name: 'Ashtray Alley Memorial — REST IN PAINT',
          note: 'For Trey Helten, the DTES community organizer and harm-reduction advocate the alley is renamed for (the map.js WO-10 record). The real walls carry his memorial.',
        };
        if (furniturePlacementLegal(ground, index, typeDef, x, y).ok) tryDeal(x, y, extra);
        else {
          const nudged = nudgeToLegal(ground, index, typeDef, x, y);
          if (nudged) tryDeal(nudged.x, nudged.y, { ...extra, nudgedFromM: nudged.distM });
        }
      }
      for (const parkName of ['Pigeon Park', 'Oppenheimer Park']) {
        const park = (ground.parks || []).find((p) => p.name === parkName);
        if (!park) continue;
        const x = park.rect.x + park.rect.width / 2;
        const y = park.rect.y + park.rect.height - 2 * ppm;
        const extra = { name: `${parkName} memorial` };
        if (furniturePlacementLegal(ground, index, typeDef, x, y).ok) tryDeal(x, y, extra);
        else {
          const nudged = nudgeToLegal(ground, index, typeDef, x, y);
          if (nudged) tryDeal(nudged.x, nudged.y, { ...extra, nudgedFromM: nudged.distM });
        }
      }
    }

    report.dealt.byType[rule.type] = (report.dealt.byType[rule.type] || 0) + dealtCount;
  }

  report.totals.items = items.length;
  for (const item of items) {
    report.totals.byType[item.type] = (report.totals.byType[item.type] || 0) + 1;
    const z = item.zone || 'off-model';
    report.totals.byZone[z] = (report.totals.byZone[z] || 0) + 1;
  }
  return { items, report };
}

export const Furniture = { dealFurniture, furniturePlacementLegal, furnitureSpacingM, zoneDensityFactor, FURNITURE_TYPES, projectLat, projectLon };
