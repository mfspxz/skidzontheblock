// DTES street grid, real building footprints, collision, transit, and camera.
import { CONFIG } from './config.js';
import { AudioSFX } from './audio.js';
import { DTES_DATA } from './dtes-places.js';
import { DTES_BUILDINGS, DTES_ALLEYS } from './dtes-geometry.js';
import { PARKS, BLOOD_ALLEY } from './parks.js';
import { Sprites } from './assets.js';
import {
  BUS_DEFAULT_HOUR,
  BUS_ROUTES,
  BUS_TUNING,
  drawBusSimulation,
} from './minigames-extra.js';
import {
  createTransitClient,
  updateTransit,
  updateBoarding,
  beginWait,
  cancelRide,
  ridePosition,
  statusLine,
} from './transit.js';
import {
  createSkyTrainSystem,
  resetSkyTrainSystem,
  updateSkyTrain,
  trySkyTrain,
  drawSkyTrain,
} from './minigames-extra.js';
import { PORT_GEO } from './systems/port.js';
import { buildingArtKey, buildingArtRect, STOREFRONT_CARDS } from './building-art.js';
import { westBuildingSources, WEST_CROSS_SPECS } from './map-west.js';
import { drawGateBase } from './landmarks.js';
import { Topo } from './topo.js'; // TOPOGRAPHY (2026-11-23): relief pass
import { heightAt as topoHeightAt, sightBonusM } from './elevation.js'; // TOPOGRAPHY: sight lines

const TILE = CONFIG.TILE;
// LIFE-SIZE (docs/WORLD-SCALE.md): the collision grid is a
// 1-METRE grid — CELL is one metre of world at whatever frame
// the projection deals, never a fixed pixel count. At the
// shipped 32 px/m the full frame is ~39M cells, the same count
// the old 8 px frame carried at CELL 8.
const CELL = DTES_DATA.meta.pixelsPerMeter;

// Wave 15 (Lane A): render culling tuning. cullMarginPx expands the
// view for culling decisions only — ops are dropped when they are
// strictly disjoint from the margin-expanded view, so at the shipped
// 0 every dropped op is provably off-screen (zero shared pixels).
// Equivalence is enforced by tools/map_render_test.mjs.
export const MAP_RENDER_DIALS = {
  cullMarginPx: 0, // dial: px beyond the view edge culled ops may approach
  // The camera view, in world px (the culling above measures
  // from this view). 1200x675 = 37.5 x 21.1 m at the shipped
  // 32 px/m, 16:9 like the canvas. Was 960x540 (30 x 16.9 m)
  // until Zack's phone playtest (2026-11-24: "map should be
  // zoomed out a bit") — the canvas stays 960x540 and main.js
  // maps this view onto it with one scale at the draw seam.
  viewWidthPx: 1200, // dial: world px across the camera view
  viewHeightPx: 675, // dial: world px down the camera view
};
const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const ORIGIN_LAT = DTES_DATA.meta.originLat;
const ORIGIN_LON = DTES_DATA.meta.originLon;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);

function projectLon(lon) {
  return (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER;
}

function projectLat(lat) {
  return (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER;
}

const WORLD_WIDTH = Math.ceil(projectLon(-123.075));
const WORLD_HEIGHT = Math.ceil(projectLat(49.269));
// The dealt street network is the DTES slice's own: avenues run
// from the slice's west edge (the old frame's origin longitude)
// to the world's east edge, cross streets from the slice's
// north edge (the old origin latitude) to the south edge. West
// and north of the slice is open territory — the frame fits the
// whole real geography (Stanley Park included); the west-side
// street/building extract is WO-2 compiler work, not dealt
// ground yet (docs/WORLD-SCALE.md §5).
const SLICE_WEST = projectLon(-123.120);
const SLICE_NORTH = projectLat(49.2845);
// Street cross-sections are real metres (LIFE-SIZE): 8 m of
// asphalt on the avenues and cross streets, 10 m on the
// arterials (Hastings, Prior/Terminal, Main, Clark).
const AVENUE_SPECS = [
  { name: 'Powell Street', lat: 49.28333, heightM: 8 },
  { name: 'Cordova Street', lat: 49.28220, heightM: 8 },
  { name: 'Hastings Street', lat: 49.28151, heightM: 10 },
  { name: 'Pender Street', lat: 49.28080, heightM: 8 },
  { name: 'Keefer Street', lat: 49.27935, heightM: 8 },
  { name: 'Georgia Street', lat: 49.27843, heightM: 8 },
  { name: 'Prior Street / Terminal Avenue', lat: 49.27300, heightM: 10 },
];
const CROSS_SPECS = [
  ...WEST_CROSS_SPECS,
  ['Cambie Street', -123.10984],
  ['Abbott Street', -123.10780],
  ['Carrall Street', -123.10415],
  ['Columbia Street', -123.10245],
  ['Main Street', -123.09998],
  ['Gore Avenue', -123.09750],
  ['Jackson Avenue', -123.09555],
  ['Heatley Avenue', -123.09320],
  ['Hawks Avenue', -123.09120],
  ['Campbell Avenue', -123.08930],
  ['Raymur Avenue', -123.08740],
  ['Glen Drive', -123.08480],
  ['Clark Drive', -123.07850],
];

const streets = AVENUE_SPECS.map(spec => ({
  name: spec.name,
  kind: 'avenue',
  orientation: 'horizontal',
  x: SLICE_WEST,
  y: projectLat(spec.lat) - (spec.heightM * PIXELS_PER_METER) / 2,
  width: WORLD_WIDTH - SLICE_WEST,
  height: spec.heightM * PIXELS_PER_METER,
  centerY: projectLat(spec.lat),
}));
const crossStreets = CROSS_SPECS.map(([name, lon], index) => {
  const widthM = name === 'Main Street' || name === 'Clark Drive' ? 10 : 8;
  return {
    name,
    kind: 'cross-street',
    orientation: 'vertical',
    x: projectLon(lon) - (widthM * PIXELS_PER_METER) / 2,
    y: SLICE_NORTH,
    width: widthM * PIXELS_PER_METER,
    height: WORLD_HEIGHT - SLICE_NORTH,
    centerX: projectLon(lon),
    index,
  };
});
const blocks = [];
for (let xIndex = 0; xIndex < crossStreets.length - 1; xIndex += 1) {
  const west = crossStreets[xIndex];
  const east = crossStreets[xIndex + 1];
  for (let yIndex = 0; yIndex < streets.length - 1; yIndex += 1) {
    const north = streets[yIndex];
    const south = streets[yIndex + 1];
    const rect = {
      x: west.x + west.width,
      y: north.y + north.height,
      width: east.x - west.x - west.width,
      height: south.y - north.y - north.height,
    };
    if (rect.width > 0 && rect.height > 0) {
      blocks.push({ name: `${west.name} / ${north.name} ${yIndex}`, ...rect, west: west.name, east: east.name });
    }
  }
}

function hashId(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const ROOF_COLORS = ['#68554d', '#596168', '#716252', '#4f5d5b', '#675766', '#596773', '#765f54', '#4d5b66'];

// --- PROCEDURAL TEXTURES (texture lane) ----------------------------
// Small offscreen tiles painted ONCE at first use, cached as
// CanvasPatterns — never a per-frame canvas. Tiles are world-px
// (32 px/m): asphalt/sidewalk/grass repeat every 2 m, brick every
// 2 m x 1 m. LOD: every caller gates its pattern fill on zoomLevel
// (getZoom) — at 0.05 the city reads as flat masses, no fine detail.
// Map.textures.pattern(name) is the shared seam: the prop lanes
// (dumpsters/benches/stalls) can fill with 'metal'/'wood' from here.
function tileRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function speckle(c, w, h, n, seed, colors, size) {
  const rnd = tileRng(seed);
  for (let i = 0; i < n; i += 1) {
    c.fillStyle = colors[(rnd() * colors.length) | 0];
    c.fillRect(rnd() * w, rnd() * h, size, size);
  }
}
const TEXTURE_SPECS = {
  asphalt: { w: 64, h: 64, paint(c, w, h) {
    c.fillStyle = '#20272c'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, 110, 101, ['rgba(150,160,165,0.10)', 'rgba(0,0,0,0.22)', 'rgba(90,100,105,0.14)'], 2);
    speckle(c, w, h, 30, 202, ['rgba(180,185,190,0.08)'], 1);
  } },
  sidewalk: { w: 64, h: 64, paint(c, w, h) {
    c.fillStyle = '#5a6062'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, 70, 303, ['rgba(200,205,200,0.07)', 'rgba(0,0,0,0.12)'], 2);
    // Expansion joints on the 2 m slab grid.
    c.fillStyle = 'rgba(20,24,26,0.45)';
    c.fillRect(0, 0, w, 2); c.fillRect(0, 0, 2, h);
    c.fillStyle = 'rgba(230,230,225,0.08)';
    c.fillRect(0, 2, w, 1); c.fillRect(2, 0, 1, h);
  } },
  grass: { w: 64, h: 64, paint(c, w, h) {
    c.fillStyle = '#2e4a2f'; c.fillRect(0, 0, w, h);
    const rnd = tileRng(404);
    for (let i = 0; i < 160; i += 1) {
      c.fillStyle = rnd() < 0.5 ? 'rgba(120,190,90,0.12)' : 'rgba(10,30,12,0.18)';
      c.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 2);
    }
  } },
  water: { w: 64, h: 64, paint(c, w, h) {
    // Transparent tile: ripple strokes laid OVER the relief pass.
    c.strokeStyle = 'rgba(185,220,230,0.14)';
    c.lineWidth = 1;
    const rnd = tileRng(505);
    for (let i = 0; i < 9; i += 1) {
      const y = rnd() * h;
      const x = rnd() * w;
      c.beginPath();
      c.arc(x, y, 4 + rnd() * 7, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
    }
  } },
  brick: { w: 64, h: 32, paint(c, w, h) {
    c.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1);
    for (let row = 0; row < 4; row += 1) {
      const off = (row % 2) * 8;
      for (let x = off; x < w; x += 16) c.fillRect(x, row * 8, 1, 8);
    }
    speckle(c, w, h, 26, 606, ['rgba(255,220,190,0.06)', 'rgba(0,0,0,0.12)'], 2);
  } },
  siding: { w: 64, h: 16, paint(c, w, h) {
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 7, w, 1); c.fillRect(0, 15, w, 1);
    c.fillStyle = 'rgba(255,250,235,0.07)'; c.fillRect(0, 0, w, 1); c.fillRect(0, 8, w, 1);
    speckle(c, w, h, 12, 707, ['rgba(0,0,0,0.10)'], 1);
  } },
  concrete: { w: 64, h: 64, paint(c, w, h) {
    speckle(c, w, h, 80, 808, ['rgba(0,0,0,0.12)', 'rgba(235,235,230,0.06)'], 2);
    c.fillStyle = 'rgba(0,0,0,0.14)';
    c.fillRect(0, 31, w, 1); c.fillRect(31, 0, 1, h);
    // Form-tie dots.
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.fillRect(15, 15, 2, 2); c.fillRect(47, 47, 2, 2);
  } },
  roofTar: { w: 64, h: 64, paint(c, w, h) {
    speckle(c, w, h, 90, 909, ['rgba(240,235,210,0.07)', 'rgba(0,0,0,0.18)'], 2);
    c.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 1);
  } },
  metal: { w: 32, h: 32, paint(c, w, h) {
    // Ribbed panel — vehicle roofs, dumpsters, place markers.
    for (let x = 0; x < w; x += 6) {
      c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(x, 0, 1, h);
      c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x + 3, 0, 1, h);
    }
    speckle(c, w, h, 14, 1010, ['rgba(0,0,0,0.14)'], 1);
  } },
  wood: { w: 32, h: 32, paint(c, w, h) {
    const rnd = tileRng(1111);
    for (let i = 0; i < 12; i += 1) {
      c.fillStyle = i % 2 ? 'rgba(60,35,12,0.25)' : 'rgba(255,220,170,0.10)';
      c.fillRect(0, rnd() * h, w, 1);
    }
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.fillRect(0, 0, w, 1); c.fillRect(0, 15, w, 1);
  } },
};
const textureTiles = new globalThis.Map();
const texturePatterns = new globalThis.Map();
function texturePattern(name) {
  if (texturePatterns.has(name)) return texturePatterns.get(name);
  let pattern = null;
  const spec = TEXTURE_SPECS[name];
  if (spec && typeof document !== 'undefined') {
    // A host with no usable 2D context — a suite whose canvas stub says "no
    // boot ctx here", a browser that refuses a third pattern surface — is a
    // normal case. The flat fill is the documented fallback, so a missing
    // context must never take the module down at import time.
    try {
      let tile = textureTiles.get(name);
      if (!tile) {
        tile = document.createElement('canvas');
        tile.width = spec.w; tile.height = spec.h;
        spec.paint(tile.getContext('2d'), spec.w, spec.h);
        textureTiles.set(name, tile);
      }
      pattern = tile.getContext('2d').createPattern(tile, 'repeat');
    } catch { pattern = null; }
  }
  texturePatterns.set(name, pattern);
  return pattern;
}
// Tiles are dealt at load, once — never mid-frame (and never inside
// a recorded draw stream). Headless (no document) stays a no-op.
if (typeof document !== 'undefined') {
  for (const name of Object.keys(TEXTURE_SPECS)) texturePattern(name);
}
// Fill a rect with a cached pattern when zoomed in enough for it
// to read; returns false when the caller should keep its flat fill.
function patternFill(ctx, name, x, y, w, h, minZoom) {
  if (zoomLevel < minZoom) return false;
  const pattern = texturePattern(name);
  if (!pattern) return false;
  ctx.fillStyle = pattern;
  ctx.fillRect(x, y, w, h);
  return true;
}

// --- RENDERER (RFC-004 priority lane, docs/RENDERER-SPEC.md) -------
// Buildings are 2.5D masses, not roof decals: a deterministic
// height per building, a façade body at the footprint, windows in
// the south wall strip, a recessed entrance, and the roof raised
// by the height. All of it is derived at load from the footprint
// hash — never rolled per frame (chance doctrine: the street is
// dealt, not rolled).
export const BUILDING_RENDER = {
  // LIFE-SIZE (docs/WORLD-SCALE.md): the dealt raise is the
  // shipped theatrical model carried at the new frame — the
  // same real 2.25..7.25 m of raise (0.5625..1.8125 m per dealt
  // step at 8 px/m, now expressed in metres and dealt by the
  // projection). A true-storey raise (6-25 m) was measured and
  // rejected in the scale lane: it exceeds the median footprint
  // depth (19 m), so roofs would detach from their own lots.
  // What the player measures a building by — door, windows,
  // frontage, street width — is true scale below.
  baseHeightM: 2.25, // shortest dealt mass
  heightStepM: 1.0, // five dealt heights: 2.25..6.25 m
  namedBonusM: 1.0, // named buildings stand taller: ..7.25 m
  shadowDxM: 1.25,
  shadowDyM: 1.5,
  capClipPx: 46, // far-cap clip: southEdge - 46 (spec §3.3) — body-derived, never scales
};
const heightPxFor = (hash, named) => Math.round(
  (BUILDING_RENDER.baseHeightM
    + (hash % 5) * BUILDING_RENDER.heightStepM
    + (named ? BUILDING_RENDER.namedBonusM : 0)) * PIXELS_PER_METER,
);
BUILDING_RENDER.shadowDx = Math.round(BUILDING_RENDER.shadowDxM * PIXELS_PER_METER);
BUILDING_RENDER.shadowDy = Math.round(BUILDING_RENDER.shadowDyM * PIXELS_PER_METER);

function darken(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return `rgb(${r},${g},${b})`;
}

// The south boundary of a polygon at column x: the largest y the
// polygon reaches there, or null when the column misses it. The
// wall strip at that column is exactly [southY - H, southY]
// (spec §3.2), so windows placed inside it are inside the façade
// by construction.
function boundaryAt(points, x, wantMax) {
  let best = null;
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    if ((a[0] <= x && b[0] > x) || (b[0] <= x && a[0] > x)) {
      const y = a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0]);
      if (best === null || (wantMax ? y > best : y < best)) best = y;
    }
  }
  return best;
}

function southBoundaryAt(points, x) {
  return boundaryAt(points, x, true);
}

function northBoundaryAt(points, x) {
  return boundaryAt(points, x, false);
}

// Façade details are dealt in REAL metres (LIFE-SIZE,
// docs/WORLD-SCALE.md): the door a person walks through is
// 1.0 x 2.1 m — at the shipped frame, 67 px against the
// player's 64, the proportion the ant-test measures. Windows
// are 1.2 x 1.5 m on 3.0 m bays, rising from a 0.6 m sill at a
// 3.1 m storey pitch.
const FACADE = {
  doorWidthM: 1.0,
  doorHeightM: 2.1,
  windowWidthM: 1.2,
  windowHeightM: 1.5,
  bayM: 3.0,
  storeyPitchM: 3.1,
  sillM: 0.6,
};
function facadeDetails(points, bounds, heightPx, hash) {
  const M = PIXELS_PER_METER;
  const windows = [];
  let door = null;
  if (heightPx >= 1.75 * M && bounds.width >= 3.25 * M && bounds.height >= 2.25 * M) {
    let doorColumn = null;
    for (let x = bounds.x + 0.875 * M; x < bounds.x + bounds.width - 0.5 * M && windows.length < 72; x += FACADE.bayM * M) {
      const southY = southBoundaryAt(points, x);
      if (southY === null) continue;
      if (doorColumn === null || Math.abs(x - bounds.x - bounds.width / 2) < Math.abs(doorColumn.x - bounds.x - bounds.width / 2)) {
        doorColumn = { x, southY };
      }
      // A window lives in the VISIBLE wall at its column:
      // below the raised roof's south edge and inside the
      // footprint — never above the column's own north
      // boundary (a slanted footprint's thin columns have
      // no wall to hold a window).
      const northY = northBoundaryAt(points, x);
      const winW = FACADE.windowWidthM * M;
      const winH = FACADE.windowHeightM * M;
      for (let ry = southY - (FACADE.sillM + FACADE.windowHeightM) * M; ry > southY - heightPx + 0.125 * M; ry -= FACADE.storeyPitchM * M) {
        if (northY !== null && ry < northY + 2) continue;
        const lit = ((hash >> ((x * 7 + ry * 13) % 24)) & 3) !== 0;
        windows.push({ x: x - winW / 2, y: ry, width: winW, height: winH, lit });
      }
    }
    if (doorColumn) {
      const doorH = Math.min(FACADE.doorHeightM * M, heightPx);
      const doorW = FACADE.doorWidthM * M;
      door = { x: doorColumn.x - doorW / 2, y: doorColumn.southY - doorH, width: doorW, height: doorH };
    }
  }
  return { windows, door };
}

const buildings = [];
const WEST_SOURCES = westBuildingSources(projectLon, projectLat, streets, crossStreets);
for (const source of [...DTES_BUILDINGS, ...WEST_SOURCES]) {
  const points = source.points;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    minX = Math.min(minX, point[0]);
    minY = Math.min(minY, point[1]);
    maxX = Math.max(maxX, point[0]);
    maxY = Math.max(maxY, point[1]);
  }
  if (maxX < 0 || maxY < 0 || minX > WORLD_WIDTH || minY > WORLD_HEIGHT) continue;
  const hash = hashId(source.id);
  const name = source.name || 'DTES building';
  const bounds = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  const heightPx = heightPxFor(hash, name !== 'DTES building');
  const color = ROOF_COLORS[hash % ROOF_COLORS.length];
  const { windows, door } = facadeDetails(points, bounds, heightPx, hash);
  buildings.push({
    id: source.id,
    name,
    points,
    bounds,
    center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
    color,
    wallColor: darken(color, 0.55),
    variant: hash % 5,
    hash,
    heightPx,
    windows,
    door,
    // Art-lane hooks (spec §7): a named building's bespoke
    // treatment lands as data here — wall/roof colours and a
    // window style — without touching the renderer.
    facade: source.facade || null,
    roof: source.roof || null,
  });
}

function snapToStreet(x, y) {
  // Snap reach 22.5 m, stand-off 2 m past the road edge — real
  // distances (LIFE-SIZE), dealt by the projection.
  const reach = 22.5 * PIXELS_PER_METER;
  const standOff = 2 * PIXELS_PER_METER;
  let best = { x, y, distance: Infinity };
  for (const road of streets) {
    const dy = y - road.centerY;
    if (Math.abs(dy) > reach) continue;
    const candidateY = road.centerY + Math.sign(dy || 1) * (road.height / 2 + standOff);
    const candidate = { x, y: candidateY, distance: Math.abs(y - candidateY) };
    if (candidate.distance < best.distance) best = candidate;
  }
  for (const road of crossStreets) {
    const dx = x - road.centerX;
    if (Math.abs(dx) > reach) continue;
    const candidateX = road.centerX + Math.sign(dx || 1) * (road.width / 2 + standOff);
    const candidate = { x: candidateX, y, distance: Math.abs(x - candidateX) };
    if (candidate.distance < best.distance) best = candidate;
  }
  return best;
}

const places = DTES_DATA.places.map(place => {
  const projected = snapToStreet(projectLon(place.lon), projectLat(place.lat));
  return { ...place, x: projected.x, y: projected.y };
});

// WO-10: VANDU (Vancouver Area Network of Drug Users), the
// drug-user union at 380 E Hastings — missing from the OSM
// extract the places were generated from, so the record is
// carried here with its real coordinates, projected and
// snapped by the same path as every generated place. It
// stands on the Hastings north sidewalk between Jackson
// and Heatley, signed like every other place (drawPlaces),
// findable by getPlaceAt, and functioning in the loop's
// place interactions (harm-reduction supplies —
// v1-entities interactPlace).
{
  const vandu = { name: 'VANDU', lat: 49.28162, lon: -123.09435, kind: 'services', source: 'wo10' };
  const projected = snapToStreet(projectLon(vandu.lon), projectLat(vandu.lat));
  places.push({ ...vandu, x: projected.x, y: projected.y });
}

// WO-8: park grounds, projected from their real property lines.
// The render for each is drawn 1:1 into this rect (see parks.js).
const parkGrounds = PARKS.map(park => {
  const x = projectLon(park.lonW);
  const y = projectLat(park.latN);
  return {
    ...park,
    rect: { x, y, width: projectLon(park.lonE) - x, height: projectLat(park.latS) - y },
  };
});
const bloodAlleyGround = (() => {
  // BLOOD_ALLEY carries lat/lon endpoints + a width in metres
  // (parks.js); project through the one projection, like every
  // park ground.
  const from = { x: projectLon(BLOOD_ALLEY.from.lon), y: projectLat(BLOOD_ALLEY.from.lat) };
  const to = { x: projectLon(BLOOD_ALLEY.to.lon), y: projectLat(BLOOD_ALLEY.to.lat) };
  return {
    ...BLOOD_ALLEY,
    cx: (from.x + to.x) / 2,
    cy: (from.y + to.y) / 2,
    length: Math.hypot(to.x - from.x, to.y - from.y),
    angle: Math.atan2(to.y - from.y, to.x - from.x),
    width: BLOOD_ALLEY.widthM * PIXELS_PER_METER,
  };
})();
const landmarks = [...places];

// --- WO-10: THE NAMED ALLEYS --------------------------------------
// Two lanes on this map have names and art of their own.
//
// PISS ALLEY — the east-west lane crossing the merch block
// south of Hastings (the game's own DTES_ALLEYS bounds for
// the stretch are y 2737.85–2801.7, per merch-block.json's
// vendor-cycle source; the RAG's first issue is datelined
// from it, and the street dialogue points through it:
// "Piss alley's through there. Mind the art.").
//
// ASHTREY ALLEY — the laneway between Cambie and Abbott,
// Hastings and Pender (near 133 W Pender): Vancouver's
// first legal graffiti wall, renamed in honour of Trey
// Helten — "GROW UP" — the DTES community organizer and
// harm-reduction advocate who fought for the wall's legal
// status and died in 2025. The real walls carry his
// memorial: GROW UP pieces everywhere, a welcome sign
// reading "ASHTREY ALLEY / REST IN PAINT", the PACE
// SOCIETY wall, a dumpster portrait inside a red heart
// ("OPS TREY LUV FOREVER"), a sad clown wearing a GROWUP
// necklace, a skull with red roses and a candle, a painted
// ashtray with cigarettes.
//
// GROUND ART (Zack's order, 2026-11-23): both alleys — and
// Blood Alley — wear Zack's OFFICIAL art as their literal
// ground textures (client/assets/parks/official/
// piss-alley.png, ashtray-alley.png, blood-alley.png),
// wired by the parks lane (WO-8). WO-10 builds NO competing
// ground art for these lanes; this export carries the
// alleys' names and geometry only — the anchors the
// street life (crews at the Ashtrey mouth, the Piss Alley
// night presence) is dealt over.
// LIFE-SIZE: the constants below are the exact transform of
// the shipped points (tools/rescale_world.mjs) — the same real
// lanes, at the new frame.
export const NAMED_ALLEYS = [
  { id: 'piss-alley', name: 'Piss Alley', x1: 159657, x2: 165053, y: 137540 },
  { id: 'ashtrey-alley', name: 'Ashtrey Alley', x1: 140271, x2: 144069, y: 138380 },
];

function roadCenter(road) {
  return road.orientation === 'horizontal' ? road.centerY : road.centerX;
}

// Spawn points are computed after the collision grid exists
// (see SPAWN below): the corner a body can stand on depends on
// which ground is buildable, and that is grid knowledge.

// Named anchors must survive adding streets west or north of the original
// grid. Positional lookups moved the Pigeon Park stall to Beatty Street.
function namedStreet(roads, name) {
  const matches = roads.filter(road => road.name === name);
  if (matches.length !== 1) throw new Error(`Expected one ${name}, found ${matches.length}`);
  return matches[0];
}
const cambie = namedStreet(crossStreets, 'Cambie Street');
const carrall = namedStreet(crossStreets, 'Carrall Street');
const mainStreet = namedStreet(crossStreets, 'Main Street');
const gore = namedStreet(crossStreets, 'Gore Avenue');
const heatley = namedStreet(crossStreets, 'Heatley Avenue');
const clark = namedStreet(crossStreets, 'Clark Drive');
const hastings = namedStreet(streets, 'Hastings Street');
const pender = namedStreet(streets, 'Pender Street');
const cordova = namedStreet(streets, 'Cordova Street');
const keefer = namedStreet(streets, 'Keefer Street');
const busStops = [cambie, carrall, mainStreet, heatley, clark].map((road, index) => ({
  id: `hastings-${index}`,
  name: `${road.name} / Hastings`,
  x: road.centerX,
  y: hastings.centerY + 3 * PIXELS_PER_METER, // the stop side, 3 m off the centreline
  route: index % 2 === 0 ? '14 / R5' : '20 / 16',
  index,
}));
let busTravelCooldown = 0;
let busDirection = 1;

const collisionGrid = new Uint8Array(Math.ceil(WORLD_WIDTH / CELL) * Math.ceil(WORLD_HEIGHT / CELL));
const GRID_WIDTH = Math.ceil(WORLD_WIDTH / CELL);
const GRID_HEIGHT = Math.ceil(WORLD_HEIGHT / CELL);

function gridIndex(x, y) {
  return y * GRID_WIDTH + x;
}

function fillGridRect(x, y, width, height) {
  const left = Math.max(0, Math.floor(x / CELL));
  const top = Math.max(0, Math.floor(y / CELL));
  const right = Math.min(GRID_WIDTH - 1, Math.ceil((x + width) / CELL));
  const bottom = Math.min(GRID_HEIGHT - 1, Math.ceil((y + height) / CELL));
  for (let gy = top; gy < bottom; gy += 1) {
    for (let gx = left; gx < right; gx += 1) collisionGrid[gridIndex(gx, gy)] = 1;
  }
}

function clearGridRect(x, y, width, height) {
  const left = Math.max(0, Math.floor(x / CELL));
  const top = Math.max(0, Math.floor(y / CELL));
  const right = Math.min(GRID_WIDTH - 1, Math.ceil((x + width) / CELL));
  const bottom = Math.min(GRID_HEIGHT - 1, Math.ceil((y + height) / CELL));
  for (let gy = top; gy < bottom; gy += 1) {
    for (let gx = left; gx < right; gx += 1) collisionGrid[gridIndex(gx, gy)] = 0;
  }
}

function fillPolygon(points) {
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    minY = Math.min(minY, point[1]);
    maxY = Math.max(maxY, point[1]);
  }
  const top = Math.max(0, Math.floor(minY / CELL));
  const bottom = Math.min(GRID_HEIGHT - 1, Math.ceil(maxY / CELL));
  for (let gy = top; gy < bottom; gy += 1) {
    const sampleY = gy * CELL + CELL / 2;
    const intersections = [];
    for (let index = 0; index < points.length; index += 1) {
      const a = points[index];
      const b = points[(index + 1) % points.length];
      if ((a[1] > sampleY) === (b[1] > sampleY)) continue;
      const x = a[0] + (sampleY - a[1]) * (b[0] - a[0]) / (b[1] - a[1]);
      intersections.push(x);
    }
    intersections.sort((a, b) => a - b);
    for (let index = 0; index + 1 < intersections.length; index += 2) {
      const left = Math.max(0, Math.floor(intersections[index] / CELL));
      const right = Math.min(GRID_WIDTH - 1, Math.ceil(intersections[index + 1] / CELL));
      for (let gx = left; gx < right; gx += 1) collisionGrid[gridIndex(gx, gy)] = 1;
    }
  }
}

for (const building of buildings) fillPolygon(building.points);
fillGridRect(0, 0, WORLD_WIDTH, CELL * 2);
fillGridRect(0, WORLD_HEIGHT - CELL * 2, WORLD_WIDTH, CELL * 2);
fillGridRect(0, 0, CELL * 2, WORLD_HEIGHT);
fillGridRect(WORLD_WIDTH - CELL * 2, 0, CELL * 2, WORLD_HEIGHT);

// --- WO-5: THE PORT PRECINCT --------------------------------------
// The band north of Powell is the shore: the inlet, Crab Park,
// the dock at the foot of Main, the container yard, the rail
// strip. Carve the precinct's ground open (the yard and the
// park are open ground in the real geography too), let real
// buildings keep their ground where they stand in it (the
// Alexander warehouses flank the rail strip — they win their
// footprints back), then flood the water and lay the dock
// over it. Geometry is systems/port.js's, from the real shore.
{
  const g = PORT_GEO;
  for (const r of [g.promenade, g.crabPark, g.yard, g.railStrip]) {
    clearGridRect(r.x, r.y, r.width, r.height);
  }
  const precinct = { x: g.promenade.x, y: 0, width: g.promenade.width, height: g.railStrip.y + g.railStrip.height };
  for (const building of buildings) {
    const b = building.bounds;
    if (b.x < precinct.x + precinct.width && b.x + b.width > precinct.x
      && b.y < precinct.height && b.y + b.height > 0) {
      fillPolygon(building.points);
    }
  }
  // The shore corridor is carved AFTER the re-fill: Main
  // Street's roadway is an arterial, and the one footprint
  // that swallows it whole in the data loses to the street.
  clearGridRect(g.shoreCorridor.x, g.shoreCorridor.y, g.shoreCorridor.width, g.shoreCorridor.height);
  // LIFE-SIZE (docs/WORLD-SCALE.md): PORT_GEO's water is
  // slice-framed — its x = 0 was the old world's west edge,
  // and "everything north of the shore" meant the inlet
  // across the dealt shore. At the full frame that flood
  // would drown Stanley Park and the whole northern
  // peninsula, which are land. The flood is therefore
  // clipped to the slice's own west edge: the inlet spans
  // the dealt shore exactly as it did, and the territory
  // west of the slice stays the open ground it is.
  const waterWest = Math.max(g.water.x, SLICE_WEST);
  fillGridRect(waterWest, g.water.y, g.water.x + g.water.width - waterWest, g.water.height);
  clearGridRect(g.dock.x, g.dock.y, g.dock.width, g.dock.height);
  // The border rule still owns the world's north edge.
  fillGridRect(0, 0, WORLD_WIDTH, CELL * 2);
}

// --- STREETS WIN THEIR OWN GROUND (F-16) ---------------------------
// The dealt building layer sits a uniform (+2322, +1781) px off
// the projection frame the streets are dealt in (measured over
// all 2,157 footprints against their OSM geometry: every one,
// to sub-pixel rounding). Where a shifted footprint swallows a
// dealt street, the street seals: the Carter-Cotton Building
// (way 124047020) covered the Hastings band to within 9 px of
// its south edge, the band-confined body-walk Cambie -> Main
// was BLOCKED, and a playtest pilot was held at the wall for
// ~4 game-hours (docs/playtest/BASELINE-V13.md F-16). The port
// block above already states the rule for its one swallowed
// street — "the one footprint that swallows it whole in the
// data loses to the street" — so the rule is dealt here for
// the whole street network: every dealt avenue and cross
// street carves its own rect back open. No footprint moves
// and none shrinks; the drawing is untouched. Collision alone
// yields, exactly where a footprint swallows a street.
//
// The carve is dealt LAST, after the port block: the port's
// re-fill restores whole polygons for buildings whose bounds
// clip the precinct, and three of them reach south across
// Powell (the Malkin Building among them) — carved earlier,
// they would seal Powell again behind this rule's back. The
// one clip: cross streets run north into the inlet, and the
// water owns its ground — a cross street's carve starts at
// the water's south edge (the shore corridor and the dock
// above already deal Main's line through the shore ground).
// The border stamps are re-dealt after the carve, so the
// world's edge stays sealed where street rects reach it.
{
  const waterSouth = PORT_GEO.water.y + PORT_GEO.water.height;
  for (const road of [...streets, ...crossStreets]) {
    const top = Math.max(road.y, waterSouth);
    if (top < road.y + road.height) {
      clearGridRect(road.x, top, road.width, road.y + road.height - top);
    }
  }
  fillGridRect(0, 0, WORLD_WIDTH, CELL * 2);
  fillGridRect(0, WORLD_HEIGHT - CELL * 2, WORLD_WIDTH, CELL * 2);
  fillGridRect(0, 0, CELL * 2, WORLD_HEIGHT);
  fillGridRect(WORLD_WIDTH - CELL * 2, 0, CELL * 2, WORLD_HEIGHT);
}

function isSolid(tx, ty) {
  if (!Number.isFinite(tx) || !Number.isFinite(ty)) return true;
  const worldX = Math.floor(tx * TILE);
  const worldY = Math.floor(ty * TILE);
  if (worldX < 0 || worldY < 0 || worldX >= WORLD_WIDTH || worldY >= WORLD_HEIGHT) return true;
  return collisionGrid[gridIndex(Math.floor(worldX / CELL), Math.floor(worldY / CELL))] === 1;
}

// --- SPAWN: THE SIDEWALK (Zack's ruling, 2026-11-23) ---------------
// Fresh spawn AND respawn stand on the sidewalk at the corner —
// never in a traffic lane. (Hall of Fame #1: the old points were
// the intersection centres themselves, inside live lanes on both
// streets, and fresh bodies were beaten to 16 health in ~90
// frames.) No grace, no invulnerability: the sidewalk is the fix.
// The stand-off clears every lane the block runs: car lanes ride
// off the centrelines with a fixed clip reach, bus rects hug the
// road edges, and the drawn sidewalk band is 1.5 m — half the
// road plus the 2 m stand-off puts the body's whole box past
// all of it. The corner quadrant
// is dealt deterministically per point (name hash), first corner
// whose ground the body fits wins.
export const SPAWN_SIDEWALK = {
  standOffPx: 2 * PIXELS_PER_METER, // 2 m past the road edge, on top of half the road (LIFE-SIZE: a distance, dealt by the projection)
  playerHalfWidth: 6,
  playerHalfHeight: 8,
};

function bodyFitsAt(x, y) {
  const hw = SPAWN_SIDEWALK.playerHalfWidth;
  const hh = SPAWN_SIDEWALK.playerHalfHeight;
  const left = Math.floor((x - hw) / TILE);
  const right = Math.floor((x + hw - 0.0001) / TILE);
  const top = Math.floor((y - hh) / TILE);
  const bottom = Math.floor((y + hh - 0.0001) / TILE);
  for (let ty = top; ty <= bottom; ty += 1) {
    for (let tx = left; tx <= right; tx += 1) {
      if (isSolid(tx, ty)) return false;
    }
  }
  return true;
}

// The sidewalk rule, stated as a predicate (F-16): a standing
// body is off the roadway when its centre is outside every
// dealt road rect and its box touches none. The corner points
// get this by construction (the stand-off clears both roads);
// the searches that walk outward for open ground need it
// stated — since the streets won their own ground back, open
// ground is no longer proof of off-road ground.
function offRoadway(x, y) {
  const hw = SPAWN_SIDEWALK.playerHalfWidth;
  const hh = SPAWN_SIDEWALK.playerHalfHeight;
  for (const road of [...streets, ...crossStreets]) {
    if (x >= road.x && x < road.x + road.width && y >= road.y && y < road.y + road.height) return false;
    if (x - hw < road.x + road.width && x + hw > road.x && y - hh < road.y + road.height && y + hh > road.y) return false;
  }
  return true;
}

function sidewalkCorner(name, avenue, crossStreet) {
  const dx = crossStreet.width / 2 + SPAWN_SIDEWALK.standOffPx;
  const dy = avenue.height / 2 + SPAWN_SIDEWALK.standOffPx;
  const quadrants = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const start = hashId(name) % quadrants.length;
  for (let i = 0; i < quadrants.length; i += 1) {
    const [sx, sy] = quadrants[(start + i) % quadrants.length];
    const x = crossStreet.centerX + sx * dx;
    const y = avenue.centerY + sy * dy;
    if (bodyFitsAt(x, y)) {
      return { name, x, y, corner: `${sy < 0 ? 'north' : 'south'}${sx < 0 ? 'west' : 'east'}` };
    }
  }
  // No corner is open ground (Main & Hastings: the real
  // footprints run to all four corners): walk both streets'
  // sidewalk bands outward in rings for the first ground the
  // body fits — still the corner's own block face, still off
  // every lane.
  for (let step = 1; step <= 40; step += 1) {
    for (const sy of [1, -1]) {
      for (const sx of [1, -1]) {
        const along = { x: crossStreet.centerX + sx * (dx + step * SPAWN_SIDEWALK.standOffPx), y: avenue.centerY + sy * dy };
        if (bodyFitsAt(along.x, along.y) && offRoadway(along.x, along.y)) return { name, ...along, corner: 'band' };
        const beside = { x: crossStreet.centerX + sx * dx, y: avenue.centerY + sy * (dy + step * SPAWN_SIDEWALK.standOffPx) };
        if (bodyFitsAt(beside.x, beside.y) && offRoadway(beside.x, beside.y)) return { name, ...beside, corner: 'band' };
      }
    }
  }
  const [sx, sy] = quadrants[start];
  return { name, x: crossStreet.centerX + sx * dx, y: avenue.centerY + sy * dy, corner: 'unfit' };
}

// The Pigeon Park ground point, in real metres off the
// Carrall x Hastings crossing (11.25 m east, 10.625 m south —
// the shipped point, restated): the park spawn stands here and
// Map.stallAnchor names the SAME point, by construction.
const PIGEON_PARK_BASE = {
  dx: Math.round(11.25 * PIXELS_PER_METER),
  dy: Math.round(10.625 * PIXELS_PER_METER),
};

const spawnPoints = [
  sidewalkCorner('Hastings at Cambie', hastings, cambie),
  sidewalkCorner('Hastings at Main', hastings, mainStreet),
  sidewalkCorner('Cordova at Carrall', cordova, carrall),
  (() => {
    // Main Street–Science World stands on Main's sidewalk, off
    // the roadway (the old point sat on the centreline itself).
    // 30 m north of the world's south edge (LIFE-SIZE).
    const y = WORLD_HEIGHT - 30 * PIXELS_PER_METER;
    for (const sx of [1, -1]) {
      const x = mainStreet.centerX + sx * (mainStreet.width / 2 + SPAWN_SIDEWALK.standOffPx);
      if (bodyFitsAt(x, y)) return { name: 'Main Street–Science World', x, y, corner: sx > 0 ? 'east' : 'west' };
    }
    return { name: 'Main Street–Science World', x: mainStreet.centerX + mainStreet.width / 2 + SPAWN_SIDEWALK.standOffPx, y, corner: 'unfit' };
  })(),
  (() => {
    // Pigeon Park: the nominal point sits under a footprint in
    // the real geometry; take the nearest open ground in rings
    // around it — the park's own ground, off every road. The
    // off-road half of the test is stated, not assumed (F-16):
    // with the streets' ground carved back open, a ring
    // candidate can fit in the Hastings roadway itself, and
    // open ground alone no longer keeps the spawn off it.
    const base = { x: carrall.centerX + PIGEON_PARK_BASE.dx, y: hastings.centerY + PIGEON_PARK_BASE.dy };
    if (bodyFitsAt(base.x, base.y) && offRoadway(base.x, base.y)) return { name: 'Pigeon Park', ...base, corner: 'park' };
    for (let ring = 1; ring <= 10; ring += 1) {
      for (let a = 0; a < 8; a += 1) {
        const x = base.x + Math.round(Math.cos(a * Math.PI / 4) * ring * SPAWN_SIDEWALK.standOffPx);
        const y = base.y + Math.round(Math.sin(a * Math.PI / 4) * ring * SPAWN_SIDEWALK.standOffPx);
        if (bodyFitsAt(x, y) && offRoadway(x, y)) return { name: 'Pigeon Park', x, y, corner: 'park' };
      }
    }
    return { name: 'Pigeon Park', ...base, corner: 'unfit' };
  })(),
];

function contains(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

function getZone(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= WORLD_WIDTH || y >= WORLD_HEIGHT) return 'Out of bounds';
  for (const road of streets) if (contains(road, x, y)) return road.name;
  for (const road of crossStreets) if (contains(road, x, y)) return road.name;
  if (y > keefer.centerY && x > carrall.x && x < gore.centerX) return 'Chinatown';
  return 'Downtown Eastside';
}

function getPlaceAt(x, y, radius = 8.75 * PIXELS_PER_METER) { // 8.75 m — a real reach (LIFE-SIZE)
  let result = null;
  let nearest = radius;
  for (const place of places) {
    const distance = Math.hypot(place.x - x, place.y - y);
    if (distance < nearest) {
      nearest = distance;
      result = place;
    }
  }
  return result;
}

function rideBus(target) {
  if (busTravelCooldown > 0) return null;
  let from = null;
  let nearest = 9 * PIXELS_PER_METER; // 9 m — the shipped boarding reach, in metres (LIFE-SIZE)
  for (const stop of busStops) {
    const distance = Math.hypot(stop.x - target.x, stop.y - target.y);
    if (distance < nearest) {
      nearest = distance;
      from = stop;
    }
  }
  if (!from) return null;
  // U-010 integration: the instant hop is gone. Waiting at the stop is
  // the whole interaction now — stepTransit boards a dwelling vehicle,
  // pins the rider to it, and alights at the next dwelling stop.
  beginWait(transitClient.boarding, from);
  busTravelCooldown = 2;
  return { type: 'wait', from: from.name, route: from.route, simulated: transitClient.mode !== 'live' };
}

const camera = { x: 0, y: 0, width: MAP_RENDER_DIALS.viewWidthPx, height: MAP_RENDER_DIALS.viewHeightPx };
let cameraReady = false;

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

// Zoom dial: the view frame shrinks/grows around its base size;
// 0.05 puts ~600 m of dealt city on screen at once.
let zoomLevel = 1;
function applyZoom() {
  camera.width = MAP_RENDER_DIALS.viewWidthPx / zoomLevel;
  camera.height = MAP_RENDER_DIALS.viewHeightPx / zoomLevel;
}
function zoomBy(factor) {
  zoomLevel = clamp(zoomLevel * factor, 0.05, 2.6);
  applyZoom();
  return zoomLevel;
}

function updateCamera(dt, target) {
  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return;
  const desiredX = camera.width >= WORLD_WIDTH ? (WORLD_WIDTH - camera.width) / 2 : clamp(target.x - camera.width / 2, 0, Math.max(0, WORLD_WIDTH - camera.width));
  const desiredY = camera.height >= WORLD_HEIGHT ? (WORLD_HEIGHT - camera.height) / 2 : clamp(target.y - camera.height / 2, 0, Math.max(0, WORLD_HEIGHT - camera.height));
  if (!cameraReady) {
    camera.x = desiredX;
    camera.y = desiredY;
    cameraReady = true;
    return;
  }
  const elapsed = Number.isFinite(dt) ? Math.max(0, dt) : 0;
  const blend = 1 - Math.exp(-8 * elapsed);
  camera.x += (desiredX - camera.x) * blend;
  camera.y += (desiredY - camera.y) * blend;
}

function isVisible(rect, view) {
  return rect.x + rect.width >= view.x && rect.x <= view.x + view.width && rect.y + rect.height >= view.y && rect.y <= view.y + view.height;
}

function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const a = polygon[i];
    const b = polygon[j];
    const intersects = ((a[1] > point.y) !== (b[1] > point.y)) && point.x < (b[0] - a[0]) * (point.y - a[1]) / (b[1] - a[1]) + a[0];
    if (intersects) inside = !inside;
  }
  return inside;
}

function tracePolygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index][0], points[index][1]);
  ctx.closePath();
}

// Strictly-disjoint test, shared verbatim with the equivalence rule
// in tools/map_render_test.mjs: a rect failing this test shares zero
// pixels with the (margin-expanded) view, so skipping its draw op
// cannot change the raster.
function rectDisjointFromView(x, y, width, height, viewL, viewT, viewR, viewB) {
  return x + width < viewL || x > viewR || y + height < viewT || y > viewB;
}

const _groundPatternCache = Object.create(null);
function groundPattern(ctx, key, fallback) {
  const img = Sprites.get(`tile:${key}`);
  if (!img || typeof ctx.createPattern !== 'function') return fallback;
  if (key in _groundPatternCache) return _groundPatternCache[key] || fallback;
  let pat = null;
  try { pat = ctx.createPattern(img, 'repeat'); } catch (e) { pat = null; }
  _groundPatternCache[key] = pat;
  return pat || fallback;
}

function drawRoad(ctx, road, view) {
  const margin = MAP_RENDER_DIALS.cullMarginPx;
  const viewL = view.x - margin;
  const viewT = view.y - margin;
  const viewR = view.x + view.width + margin;
  const viewB = view.y + view.height + margin;
  // Each op is emitted iff its own rect survives the disjoint test —
  // never a style set without a surviving rect under it.
  // The sidewalk band is 1.5 m a side (LIFE-SIZE).
  const band = 1.5 * PIXELS_PER_METER;
  // The curb bike lane: 1.5 m of green paint a side (LIFE-SIZE).
  // v1-entities locks bikes/pedicabs to its centreline (0.75 m off
  // the curb) — the paint and the sim share the same cross-section.
  const bikeBand = 1.5 * PIXELS_PER_METER;
  if (road.orientation === 'horizontal') {
    if (!rectDisjointFromView(road.x, road.y - band, road.width, road.height + 2 * band, viewL, viewT, viewR, viewB)) {
      ctx.fillStyle = groundPattern(ctx, 'gta_sidewalk_38', '#5a6062');
      ctx.fillRect(road.x, road.y - band, road.width, road.height + 2 * band);
      patternFill(ctx, 'sidewalk', road.x, road.y - band, road.width, road.height + 2 * band, 0.35);
    }
    if (!rectDisjointFromView(road.x, road.y, road.width, road.height, viewL, viewT, viewR, viewB)) {
      ctx.fillStyle = groundPattern(ctx, 'gta_road_33', '#20272c');
      ctx.fillRect(road.x, road.y, road.width, road.height);
      patternFill(ctx, 'asphalt', road.x, road.y, road.width, road.height, 0.35);
      if (zoomLevel >= 0.45) {
        ctx.fillStyle = 'rgba(70,160,90,0.16)';
        ctx.fillRect(road.x, road.y, road.width, bikeBand);
        ctx.fillRect(road.x, road.y + road.height - bikeBand, road.width, bikeBand);
        ctx.fillStyle = 'rgba(230,230,220,0.35)';
        ctx.fillRect(road.x, road.y + bikeBand, road.width, 2);
        ctx.fillRect(road.x, road.y + road.height - bikeBand - 2, road.width, 2);
      }
    }
    // Centre dashes sit on the 8 m world grid from x = road.x
    // (4 m dash, 4 m gap — the shipped paint, in metres);
    // clipping starts at the first grid position whose dash can touch
    // the view, so the dash phase is unchanged.
    const cycle = 8 * PIXELS_PER_METER;
    const dashLen = 4 * PIXELS_PER_METER;
    const dashY = road.centerY - 1;
    if (!rectDisjointFromView(road.x, dashY, road.width, 2, viewL, viewT, viewR, viewB)) {
      const start0 = Math.max(0, road.x);
      const firstX = start0 + cycle * Math.max(0, Math.ceil((viewL - dashLen - start0) / cycle));
      if (firstX < road.x + road.width && firstX <= viewR) {
        ctx.fillStyle = 'rgba(224,205,139,0.48)';
        for (let x = firstX; x < road.x + road.width && x <= viewR; x += cycle) ctx.fillRect(x, dashY, dashLen, 2);
      }
    }
  } else {
    if (!rectDisjointFromView(road.x - band, road.y, road.width + 2 * band, road.height, viewL, viewT, viewR, viewB)) {
      ctx.fillStyle = groundPattern(ctx, 'gta_sidewalk_93', '#5a6062');
      ctx.fillRect(road.x - band, road.y, road.width + 2 * band, road.height);
      patternFill(ctx, 'sidewalk', road.x - band, road.y, road.width + 2 * band, road.height, 0.35);
    }
    if (!rectDisjointFromView(road.x, road.y, road.width, road.height, viewL, viewT, viewR, viewB)) {
      ctx.fillStyle = groundPattern(ctx, 'gta_road_42', '#20272c');
      ctx.fillRect(road.x, road.y, road.width, road.height);
      patternFill(ctx, 'asphalt', road.x, road.y, road.width, road.height, 0.35);
      if (zoomLevel >= 0.45) {
        ctx.fillStyle = 'rgba(70,160,90,0.16)';
        ctx.fillRect(road.x, road.y, bikeBand, road.height);
        ctx.fillRect(road.x + road.width - bikeBand, road.y, bikeBand, road.height);
        ctx.fillStyle = 'rgba(230,230,220,0.35)';
        ctx.fillRect(road.x + bikeBand, road.y, 2, road.height);
        ctx.fillRect(road.x + road.width - bikeBand - 2, road.y, 2, road.height);
      }
    }
    const cycle = 8 * PIXELS_PER_METER;
    const dashLen = 4 * PIXELS_PER_METER;
    const dashX = road.centerX - 1;
    if (!rectDisjointFromView(dashX, road.y, 2, road.height, viewL, viewT, viewR, viewB)) {
      const firstY = road.y + cycle * Math.max(0, Math.ceil((viewT - dashLen - road.y) / cycle));
      if (firstY < road.y + road.height && firstY <= viewB) {
        ctx.fillStyle = 'rgba(224,205,139,0.48)';
        for (let y = firstY; y < road.y + road.height && y <= viewB; y += cycle) ctx.fillRect(dashX, y, 2, dashLen);
      }
    }
  }
}

// Crosswalk zebra at every dealt intersection: a 2.5 m band on each
// approach, stripes 0.45 m wide on a 0.9 m pitch (LIFE-SIZE). Culled
// per intersection; skipped entirely below zoom 0.4 (LOD — at 0.05
// a stripe is a sub-pixel). The north bands of the shore crossing
// stay off the water: the inlet owns its ground.
const CROSSWALK_WATER_SOUTH = PORT_GEO.water.y + PORT_GEO.water.height;
function drawCrosswalks(ctx, view) {
  if (zoomLevel < 0.4) return;
  const M = PIXELS_PER_METER;
  const cw = 2.5 * M; // band depth along the road axis
  const gap = 0.2 * M; // stand-off from the intersection box
  const stripe = 0.45 * M;
  const pitch = 0.9 * M;
  const reach = cw + gap + 4;
  ctx.fillStyle = 'rgba(235,230,210,0.45)';
  for (const avenue of streets) {
    if (avenue.y + avenue.height < view.y - reach || avenue.y > view.y + view.height + reach) continue;
    for (const cross of crossStreets) {
      if (cross.x + cross.width < view.x - reach || cross.x > view.x + view.width + reach) continue;
      // Zebra across the avenue, west and east of the crossing.
      for (const bx of [cross.x - gap - cw, cross.x + cross.width + gap]) {
        for (let y = avenue.y + 4; y + stripe <= avenue.y + avenue.height - 2; y += pitch) {
          ctx.fillRect(bx, y, cw, stripe);
        }
      }
      // Zebra across the cross street, north and south of the crossing.
      for (const by of [avenue.y - gap - cw, avenue.y + avenue.height + gap]) {
        if (by < CROSSWALK_WATER_SOUTH) continue;
        for (let x = cross.x + 4; x + stripe <= cross.x + cross.width - 2; x += pitch) {
          ctx.fillRect(x, by, stripe, cw);
        }
      }
    }
  }
}

// Both passes already have the roof path. Use the same lot-local coordinates
// and world pitch in both, even where the far cap cuts the roof short.
function drawRoofArt(ctx, building, view, cap = false) {
  if (zoomLevel < 0.75) return false;
  const b = building.bounds, H = building.heightPx, M = PIXELS_PER_METER;
  const left = Math.max(b.x, view.x), right = Math.min(b.x + b.width, view.x + view.width);
  const top = Math.max(b.y, view.y + H);
  const bottom = Math.min(b.y + b.height - (cap ? Math.max(0, BUILDING_RENDER.capClipPx - H) : 0),
    view.y + view.height + H);
  if (right <= left || bottom <= top) return false;
  const surface = Sprites.get('gen:roof_roof_surface');
  if (!surface) return false;
  ctx.save();
  ctx.clip();
  if (cap) {
    ctx.translate(0, -H);
    patternFill(ctx, 'roofTar', b.x, b.y, b.width, b.height, 0.5);
  }
  ctx.imageSmoothingEnabled = false;
  const pitch = 8 * M;
  const x0 = b.x + Math.floor((left - b.x) / pitch) * pitch;
  const y0 = b.y + Math.floor((top - b.y) / pitch) * pitch;
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha * 0.34;
  for (let y = y0; y < bottom; y += pitch) {
    for (let x = x0; x < right; x += pitch) {
      Sprites.drawImage(ctx, surface, x, y, pitch, pitch);
    }
  }
  ctx.globalAlpha = alpha;
  // Raised coping follows the actual footprint, never the cap's cut line.
  tracePolygon(ctx, building.points);
  ctx.lineWidth = 0.9 * M;
  ctx.strokeStyle = 'rgba(18,21,34,0.72)';
  ctx.stroke();
  ctx.lineWidth = 0.5 * M;
  ctx.strokeStyle = 'rgba(191,178,148,0.72)';
  ctx.stroke();

  function place(key, cx, cy, widthM, heightM) {
    const w = widthM * M, h = heightM * M, x = cx - w / 2, y = cy - h / 2;
    if (x + w <= left || y + h <= top || x >= right || y >= bottom) return;
    // Keep furniture on the lot even on angled and irregular footprints.
    for (const px of [x, x + w]) {
      for (const py of [y, y + h]) {
        if (!pointInPolygon({ x: px, y: py }, building.points)) return;
      }
    }
    const image = Sprites.get('gen:roof_roof_' + key);
    if (!image) return;
    ctx.fillStyle = 'rgba(12,14,24,0.42)';
    ctx.fillRect(x + 0.25 * M, y + h * 0.68, w, h * 0.38);
    Sprites.drawImage(ctx, image, x, y, w, h);
  }

  const { x, y } = building.center;
  if (building.variant === 2) place('water_tower', x, y, 3.4, 4.8);
  else place('access_hut', x, y, 3, 3);
  // Service banks along the long edges of large blocks. Start at the first
  // visible bay, not the building centre (often several screens away).
  if (b.width >= 16 * M && b.height >= 10 * M) {
    const step = 13 * M;
    const first = Math.max(0, Math.floor((top - b.y) / step));
    for (const edge of [b.x + 3 * M, b.x + b.width - 3 * M]) {
      if (edge + 1.5 * M <= left || edge - 1.5 * M >= right) continue;
      for (let i = first; b.y + i * step < bottom; i++) {
        const cy = b.y + i * step;
        place('ac_unit', edge, cy + 4 * M, 3, 2.25);
        if ((i + building.hash) % 2) place('antenna', edge, cy + 8 * M, 1.8, 2.4);
        else place('vent', edge, cy + 8 * M, 1.5, 1.5);
      }
    }
  }
  ctx.restore();
  return true;
}

// The façade pass (spec §3.2): shadow, wall body at the
// footprint, windows + recessed entrance in the south strip,
// then the roof raised by the building's height. The wall strip
// that stays visible between the raised roof and the base's
// south edges IS the façade — 16-bit theatrical urbanism from
// real footprints, no asset file consulted.
function buildingFacadeSprite(building) {
  // Paid pixel storefront replacing the photoreal portrait, chosen
  // stably per lot so the façade and its depth cap match.
  if (!buildingArtKey(building)) return null;
  const seed = `${building.name}|${Math.round(building.center.x)}|${Math.round(building.center.y)}`;
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 33 + seed.charCodeAt(i)) >>> 0;
  return Sprites.get(`building:bsf_${h % 6}`);
}

// Garish roof jank: a Missingno glitch decal on some rooftops.
// Deterministic per lot, null-guarded so a headless/unloaded frame
// emits no draw op (the render-equivalence golden is unchanged).
function roofJank(ctx, building) {
  const H = building.heightPx;
  const seed = `${building.name}|${Math.round(building.center.x)}|${Math.round(building.center.y)}`;
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 33 + seed.charCodeAt(i)) >>> 0;
  if (h % 5 > 1) return;
  const img = Sprites.get(`glitch:${String(h % 40).padStart(3, '0')}`);
  if (!img) return;
  const s = Math.min(building.bounds.width, building.bounds.height) * 0.6;
  if (s < 12) return;
  ctx.save();
  ctx.globalAlpha = 0.85;
  Sprites.drawImage(ctx, img, building.center.x - s / 2, building.center.y - H - s / 2, s, s);
  ctx.restore();
}

// Street furniture at some entrances (barricade / newsbox / vending).
function drawPropFor(ctx, building) {
  const d = building.door;
  if (!d) return;
  const seed = `${building.name}|prop`;
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 33 + seed.charCodeAt(i)) >>> 0;
  if (h % 3 === 0) return;
  const names = ['barricade', 'newsbox', 'vending'];
  const img = Sprites.get(`prop:${names[h % 3]}`);
  if (!img) return;
  const s = 1.5 * PIXELS_PER_METER;
  Sprites.drawImage(ctx, img, d.x + d.width + 2, d.y + d.height - s, s, s);
}

function roofFill(ctx, building) {
  let h = 0;
  for (const c of building.name + '|roof') h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return groundPattern(ctx, `gta_fac_${String(h % 12).padStart(2, '0')}`, building.roof?.color || building.color);
}

function drawBuilding(ctx, building, view) {
  const H = building.heightPx;
  const { shadowDx, shadowDy } = BUILDING_RENDER;
  // Drop shadow: the footprint, offset down-sun.
  ctx.save();
  ctx.translate(shadowDx, shadowDy);
  tracePolygon(ctx, building.points);
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.fill();
  ctx.restore();
  // WO-4: a bespoke portrait, when one is registered for this
  // building and loaded, replaces the procedural façade — drawn
  // into the silhouette rect, clipped to footprint ∪ raised
  // roof so no painted pixel leaves the lot. The depth-cap pass
  // redraws the same portrait over bodies behind the building.
  const artKey = buildingArtKey(building);
  const artImg = buildingFacadeSprite(building) || (artKey ? Sprites.get(`building:${artKey}`) : null);
  if (artImg) {
    const r = buildingArtRect(building);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(building.points[0][0], building.points[0][1]);
    for (let i = 1; i < building.points.length; i += 1) ctx.lineTo(building.points[i][0], building.points[i][1]);
    ctx.closePath();
    const rp = building.points.map(([x, y]) => [x, y - H]);
    ctx.moveTo(rp[0][0], rp[0][1]);
    for (let i = 1; i < rp.length; i += 1) ctx.lineTo(rp[i][0], rp[i][1]);
    ctx.closePath();
    ctx.clip();
    const painted = Sprites.drawImage(ctx, artImg, r.x, r.y, r.width, r.height);
    ctx.restore();
    if (painted) {
      roofJank(ctx, building);
      drawPropFor(ctx, building);
      tracePolygon(ctx, building.points);
      ctx.strokeStyle = '#30383b';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (building.name !== 'DTES building' && building.bounds.width > 5.625 * PIXELS_PER_METER && building.bounds.height > 4.375 * PIXELS_PER_METER) {
        const alpha = labelAlpha(building.center.x, building.center.y, camera);
        if (alpha > 0) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.font = '8px monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(238,220,170,0.55)';
          ctx.fillText(building.name.toUpperCase().slice(0, 25), building.center.x, building.center.y - H + 22);
          ctx.restore();
        }
      }
      return;
    }
  }
  // Façade body at the true footprint.
  tracePolygon(ctx, building.points);
  ctx.fillStyle = building.facade?.wall || building.wallColor;
  ctx.fill();
  // Façade texture: brick courses, clapboard siding or board-formed
  // concrete by footprint hash — cached pattern tiles, clipped to
  // the lot so no course leaks onto the street. LOD: flat wall
  // below zoom 0.5 (the old per-building stroke loops are gone).
  const b = building.bounds;
  ctx.save();
  tracePolygon(ctx, building.points);
  ctx.clip();
  const wallTexture = ['brick', 'siding', 'concrete'][building.hash % 3];
  patternFill(ctx, wallTexture, b.x, b.y, b.width, b.height, 0.5);
  ctx.fillStyle = 'rgba(10,12,14,0.18)';
  ctx.fillRect(b.x, b.y + b.height - 6, b.width, 6);
  ctx.restore();
  // Windows: precomputed inside the south wall strip, at their
  // dealt real size (1.2 x 1.5 m — facadeDetails).
  for (const win of building.windows) {
    ctx.fillStyle = win.lit ? 'rgba(245,214,110,0.85)' : 'rgba(16,20,24,0.65)';
    ctx.fillRect(win.x, win.y, win.width, win.height);
  }
  // The recessed entrance: near-black door, lighter frame,
  // awning strip — at the south face a pedestrian arrives at.
  if (building.door) {
    const d = building.door;
    ctx.fillStyle = 'rgba(238,220,170,0.5)';
    ctx.fillRect(d.x - 2, d.y - 3, d.width + 4, 3);
    ctx.fillStyle = '#0b0d10';
    ctx.fillRect(d.x, d.y, d.width, d.height);
    ctx.fillStyle = 'rgba(238,220,170,0.35)';
    ctx.fillRect(d.x, d.y, 1, d.height);
    ctx.fillRect(d.x + d.width - 1, d.y, 1, d.height);
  }
  // The raised roof.
  ctx.save();
  ctx.translate(0, -H);
  tracePolygon(ctx, building.points);
  ctx.fillStyle = roofFill(ctx, building);
  ctx.fill();
  ctx.strokeStyle = '#30383b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,235,210,0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Roof membrane: tar seams + gravel speckle from the cached tile,
  // clipped to the lot. LOD: flat roof colour below zoom 0.5; the
  // HVAC furniture below stays at every zoom (it reads as mass).
  ctx.save();
  tracePolygon(ctx, building.points);
  ctx.clip();
  patternFill(ctx, 'roofTar', b.x, b.y, b.width, b.height, 0.5);
  ctx.restore();
  const center = building.center;
  if (!drawRoofArt(ctx, building, view) && pointInPolygon(center, building.points)) {
    ctx.fillStyle = 'rgba(20,24,27,0.38)';
    const variant = building.variant;
    // Roof furniture is world-sized (a 3 x 2 m plant box is a
    // 3 x 2 m box at any frame — LIFE-SIZE): offsets in metres.
    const M = PIXELS_PER_METER;
    if (variant === 0) {
      ctx.fillRect(center.x - 1.5 * M, center.y - 1 * M, 3 * M, 2 * M);
      ctx.fillRect(center.x + 2.25 * M, center.y - 0.5 * M, 1 * M, 1 * M);
    } else if (variant === 1) {
      for (let index = -1; index <= 1; index += 1) ctx.fillRect(center.x + index * 2.125 * M - 0.625 * M, center.y - 0.5 * M, 1.25 * M, 1 * M);
    } else if (variant === 2) {
      ctx.beginPath();
      ctx.arc(center.x, center.y, 1.125 * M, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === 3) {
      ctx.fillRect(center.x - 1.75 * M, center.y - 0.375 * M, 3.5 * M, 0.75 * M);
      ctx.fillRect(center.x - 0.375 * M, center.y - 1.75 * M, 0.75 * M, 3.5 * M);
    } else {
      ctx.fillRect(center.x - 1 * M, center.y - 1 * M, 2 * M, 2 * M);
      ctx.fillStyle = 'rgba(40,214,220,0.28)';
      ctx.fillRect(center.x - 0.625 * M, center.y - 0.625 * M, 1.25 * M, 1.25 * M);
    }
  }
  if (building.name !== 'DTES building' && building.bounds.width > 5.625 * PIXELS_PER_METER && building.bounds.height > 4.375 * PIXELS_PER_METER) {
    const alpha = labelAlpha(center.x, center.y, camera);
    if (alpha > 0) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(238,220,170,0.55)';
      ctx.fillText(building.name.toUpperCase().slice(0, 25), center.x, center.y + 22);
      ctx.restore();
    }
  }
  ctx.restore();
  roofJank(ctx, building);
  drawPropFor(ctx, building);
}

// --- DEPTH CAPS (spec §3.3 + §5) -----------------------------------
// The far cap of a building: its raised roof polygon clipped to
// y <= southEdge - capClipPx. Redrawn AFTER the bodies, it
// occludes the upper figure of anyone standing BEHIND the
// building (north of it) and can never touch anyone standing in
// front (south): an in-front body's collision centre sits at
// most 8px south of the edge and its figure's highest pixel
// reaches at most 45px north of the edge — 1px south of the
// clip bound. Asserted geometrically in
// tools/renderer_depth_test.mjs.
function clipPolygonBelowY(points, limitY) {
  const out = [];
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const aIn = a[1] <= limitY;
    const bIn = b[1] <= limitY;
    if (aIn) out.push(a);
    if (aIn !== bIn) {
      const t = (limitY - a[1]) / (b[1] - a[1]);
      out.push([a[0] + (b[0] - a[0]) * t, limitY]);
    }
  }
  return out;
}

export function depthCapPolygon(building) {
  const southEdge = building.bounds.y + building.bounds.height;
  const limitY = southEdge - BUILDING_RENDER.capClipPx;
  const roofPoints = building.points.map(([x, y]) => [x, y - building.heightPx]);
  const clipped = clipPolygonBelowY(roofPoints, limitY);
  return clipped.length >= 3 ? clipped : null;
}

// Registered caps from other lanes (spec §5): the Millennium
// Gate's arch, the port cranes. { id, clip: 'far'|'full',
// draw(ctx, view) } — 'full' caps draw unclipped over bodies
// passing UNDER the structure; building caps are the 'far'
// kind, handled above.
const depthCaps = [];
function addDepthCap(cap) {
  if (!cap || typeof cap.draw !== 'function' || !cap.id) return { ok: false, code: 'bad-cap' };
  if (depthCaps.some((c) => c.id === cap.id)) return { ok: false, code: 'duplicate-cap' };
  depthCaps.push(cap);
  return { ok: true };
}

// The raised silhouette: footprint ∪ raised roof ∪ shadow.
// All building culling (ground pass and cap pass) tests this
// rect, never the bare footprint (spec §6).
function buildingSilhouette(building) {
  return {
    x: building.bounds.x - 2,
    y: building.bounds.y - building.heightPx - 2,
    width: building.bounds.width + BUILDING_RENDER.shadowDx + 4,
    height: building.bounds.height + building.heightPx + BUILDING_RENDER.shadowDy + 4,
  };
}

function drawDepthCaps(ctx, view) {
  ctx.save();
  ctx.translate(-view.x, -view.y);
  for (const building of buildings) {
    if (!isVisible(buildingSilhouette(building), view)) continue;
    const cap = depthCapPolygon(building);
    if (cap) {
      // WO-4: a dressed building's cap is its own portrait,
      // redrawn clipped to the cap polygon — same occlusion,
      // the building's own face.
      const artKey = buildingArtKey(building);
      const artImg = buildingFacadeSprite(building) || (artKey ? Sprites.get(`building:${artKey}`) : null);
      let capDrawn = false;
      if (artImg) {
        const r = buildingArtRect(building);
        ctx.save();
        tracePolygon(ctx, cap);
        ctx.clip();
        capDrawn = Sprites.drawImage(ctx, artImg, r.x, r.y, r.width, r.height);
        ctx.restore();
      }
      if (!capDrawn) {
        tracePolygon(ctx, cap);
        ctx.fillStyle = roofFill(ctx, building);
        ctx.fill();
        if (drawRoofArt(ctx, building, view, true)) tracePolygon(ctx, cap);
        ctx.strokeStyle = 'rgba(48,56,59,0.8)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }
  for (const cap of depthCaps) cap.draw(ctx, view);
  ctx.restore();
}

function drawAlley(ctx, alley) {
  const points = alley.points;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index][0], points[index][1]);
  ctx.strokeStyle = '#252c2f';
  ctx.lineWidth = 1.75 * PIXELS_PER_METER; // the lane's real width (LIFE-SIZE)
  ctx.stroke();
  ctx.strokeStyle = 'rgba(116,125,126,0.24)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// WO-8: Zack's official art as the named alleys' literal ground
// textures (see the NAMED_ALLEYS note above — WO-10 carries the
// geometry, this lane wires the art). Stretched to each lane's
// footprint, however jank: Piss Alley's band covers its dealt
// bounds (y 2737.85–2801.7) with margin; Ashtrey's covers the
// wall + lane band its memorial art stood on.
function drawNamedAlleyArt(ctx, view) {
  // Band heights are real metres (LIFE-SIZE): Piss Alley wears a
  // 16 m band centred on its line; Ashtrey's 21 m band hangs
  // 16 m north of its line — the shipped proportions, restated.
  const M = PIXELS_PER_METER;
  const [piss, ashtrey] = NAMED_ALLEYS;
  if (isVisible({ x: piss.x1, y: piss.y - 8 * M, width: piss.x2 - piss.x1, height: 16 * M }, view)) {
    const img = Sprites.get('alley:piss-alley');
    if (img) Sprites.drawImage(ctx, img, piss.x1, piss.y - 8 * M, piss.x2 - piss.x1, 16 * M);
  }
  if (isVisible({ x: ashtrey.x1, y: ashtrey.y - 16 * M, width: ashtrey.x2 - ashtrey.x1, height: 21 * M }, view)) {
    const img = Sprites.get('alley:ashtrey-alley');
    if (img) Sprites.drawImage(ctx, img, ashtrey.x1, ashtrey.y - 16 * M, ashtrey.x2 - ashtrey.x1, 21 * M);
  }
}

// --- LABELS ARE CONTEXTUAL (Zack's ruling, 2026-11-23) --------
// Park, building, place and storefront names used to be painted
// always, everywhere on screen at once — a permanent floating
// label field hanging over the art, names lined up in rows
// along every street. A name now belongs to its place: it stays
// anchored where it always was, but it only shows while the
// player is near the place — full strength up close, fading
// with distance, gone beyond LABEL_DIALS.farPx. Street names
// stay painted on the asphalt: they are the road's own surface,
// not labels floating over places.
// Label visibility is a real distance (LIFE-SIZE): full
// strength within 37.5 m of the view centre, gone by 67.5 m —
// the shipped reaches, in metres.
export const LABEL_DIALS = { nearPx: 37.5 * PIXELS_PER_METER, farPx: 67.5 * PIXELS_PER_METER };
export function labelAlpha(x, y, view) {
  if (!view) return 1;
  const cx = view.x + view.width / 2;
  const cy = view.y + view.height / 2;
  const d = Math.hypot(x - cx, y - cy);
  // TOPOGRAPHY (2026-11-23): sight lines follow the real
  // elevation — a viewer standing high sees a lower label from
  // further away (the inlet and the North Shore read as DOWN
  // from the bench and the bluff). Uphill earns nothing, and
  // with no grid loaded the bonus is 0: shipped behaviour.
  const bonusPx = sightBonusM(topoHeightAt(cx, cy), topoHeightAt(x, y)) * PIXELS_PER_METER;
  const nearPx = LABEL_DIALS.nearPx + bonusPx * 0.5;
  const farPx = LABEL_DIALS.farPx + bonusPx;
  if (d <= nearPx) return 1;
  if (d >= farPx) return 0;
  return 1 - (d - nearPx) / (farPx - nearPx);
}

// WO-8: the illustrative park layer. Drawn over the streets and
// under the buildings (a field house inside a park still stands on
// its render). Until a render loads — and if one ever fails — the
// ground reads as soft park green with the park's name, never as
// the grey block fill the parks used to disappear into.
function drawParkArt(ctx, view) {
  let pi = 0;
  for (const park of parkGrounds) {
    pi++;
    const rect = park.rect;
    if (!isVisible(rect, view)) continue;
    const img = Sprites.get(`park:${park.id}`);
    if (!img || !Sprites.drawImage(ctx, img, rect.x, rect.y, rect.width, rect.height)) {
      ctx.fillStyle = groundPattern(ctx, `skidz_tile_${String(pi % 12).padStart(2, '0')}`, '#2e4a2f');
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      patternFill(ctx, 'grass', rect.x, rect.y, rect.width, rect.height, 0.35);
      ctx.strokeStyle = 'rgba(167,255,79,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(rect.x + 1, rect.y + 1, rect.width - 2, rect.height - 2);
    }
    if (rect.width > 32.5 * PIXELS_PER_METER && rect.height > 11.25 * PIXELS_PER_METER) {
      // The name is anchored at the park's corner, but it is a
      // label, not ground paint: it shows while the player is
      // in or near the park and fades away with distance
      // (labelAlpha, measured from the nearest point of the
      // rect — standing anywhere in the park keeps it lit).
      const ax = Math.max(rect.x, Math.min(view.x + view.width / 2, rect.x + rect.width));
      const ay = Math.max(rect.y, Math.min(view.y + view.height / 2, rect.y + rect.height));
      const alpha = labelAlpha(ax, ay, view);
      if (alpha > 0) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(10,14,10,0.55)';
        ctx.fillText(park.name.toUpperCase(), rect.x + 9, rect.y + 19);
        ctx.fillStyle = 'rgba(241,240,216,0.9)';
        ctx.fillText(park.name.toUpperCase(), rect.x + 8, rect.y + 18);
        ctx.restore();
      }
    }
  }
  const alley = bloodAlleyGround;
  const alleyRect = {
    x: alley.cx - alley.length / 2 - 2.5 * PIXELS_PER_METER,
    y: alley.cy - alley.width / 2 - 2.5 * PIXELS_PER_METER,
    width: alley.length + 5 * PIXELS_PER_METER,
    height: alley.width + 5 * PIXELS_PER_METER,
  };
  if (isVisible(alleyRect, view)) {
    ctx.save();
    ctx.translate(alley.cx, alley.cy);
    ctx.rotate(alley.angle);
    const img = Sprites.get(`park:${alley.id}`);
    if (!img || !Sprites.drawImage(ctx, img, -alley.length / 2, -alley.width / 2, alley.length, alley.width)) {
      ctx.fillStyle = '#3a4145';
      ctx.fillRect(-alley.length / 2, -alley.width / 2, alley.length, alley.width);
      patternFill(ctx, 'asphalt', -alley.length / 2, -alley.width / 2, alley.length, alley.width, 0.35);
    }
    ctx.restore();
  }
}

// WO-START (v13 integration — the draw call receipts/
// WO-START-hook.md left to this pass): Machine 001 stands in
// the world at the arcade's ground — the Stadium District,
// at the BC Place place point (dtes-places: 'BC Place
// Stadium East/West', lat 49.2768308, lon -123.1098073; the
// arcade district is the stadium's, per the Cute City
// record). Zack's cabinet sprite stands AS ITSELF, feet on
// the place point, at cabinet scale (1.5 m × 2.25 m — a
// showcase machine, drawn a touch heroic like everything
// on this block). One draw call in the ground pass, the
// storefront-card pattern; the name rides the label dial
// like every other name on the ground.
const MACHINE_001_GROUND = Object.freeze({
  x: projectLon(-123.1098073),
  y: projectLat(49.2768308),
  width: Math.round(1.5 * PIXELS_PER_METER),
  height: Math.round(2.25 * PIXELS_PER_METER),
});

function drawMachine001(ctx, view) {
  const m = MACHINE_001_GROUND;
  const rect = { x: m.x - m.width / 2, y: m.y - m.height, width: m.width, height: m.height };
  if (!isVisible(rect, view)) return;
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(m.x, m.y - 4, m.width / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  const img = Sprites.get('machine-001:sprite');
  if (!img || !Sprites.drawImage(ctx, img, rect.x, rect.y, rect.width, rect.height)) {
    ctx.fillStyle = '#171a1e';
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    ctx.strokeStyle = 'rgba(240,235,210,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(rect.x + 1, rect.y + 1, rect.width - 2, rect.height - 2);
  }
  const alpha = labelAlpha(m.x, rect.y, view);
  if (alpha > 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#171426';
    ctx.fillText('MACHINE 001', m.x + 1, rect.y - 5 + 1);
    ctx.fillStyle = '#f1f0d8';
    ctx.fillText('MACHINE 001', m.x, rect.y - 5);
    ctx.restore();
  }
}

// WO-4: storefront cards for the named buildings that have no
// footprint in the shipped geometry (registry: building-art.js).
// A ground shadow, the portrait, and the name — the place marker
// pass still labels Funky's; The 44 exists only here, as canon
// has it (fictional-legacy, no address of record).
function drawStorefrontCards(ctx, view) {
  for (const card of STOREFRONT_CARDS) {
    if (!isVisible(card, view)) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(card.x + card.width / 2, card.y + card.height - 4, card.width / 2, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    const img = Sprites.get(`building:${card.key}`);
    if (!img || !Sprites.drawImage(ctx, img, card.x, card.y, card.width, card.height)) {
      ctx.fillStyle = '#171a1e';
      ctx.fillRect(card.x, card.y, card.width, card.height);
      ctx.strokeStyle = 'rgba(240,235,210,0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(card.x + 1, card.y + 1, card.width - 2, card.height - 2);
    }
    const alpha = labelAlpha(card.x + card.width / 2, card.y, view);
    if (alpha > 0) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#171426';
      ctx.fillText(card.name, card.x + card.width / 2 + 1, card.y - 5 + 1);
      ctx.fillStyle = '#f1f0d8';
      ctx.fillText(card.name, card.x + card.width / 2, card.y - 5);
      ctx.restore();
    }
  }
}

function drawPlaces(ctx, view) {
  for (const place of places) {
    if (!isVisible({ x: place.x - 10 * PIXELS_PER_METER, y: place.y - 3.75 * PIXELS_PER_METER, width: 20 * PIXELS_PER_METER, height: 7.5 * PIXELS_PER_METER }, view)) continue;
    ctx.fillStyle = place.kind === 'pharmacy' ? '#28d6dc' : (place.kind === 'convenience' ? '#ff941f' : '#e927a9');
    ctx.fillRect(place.x - 7, place.y - 7, 14, 14);
    // The marker is a little metal sign plate up close.
    if (zoomLevel >= 0.8) {
      const plate = texturePattern('metal');
      if (plate) { ctx.fillStyle = plate; ctx.fillRect(place.x - 7, place.y - 7, 14, 14); }
    }
    ctx.fillStyle = '#171426';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(place.kind === 'pharmacy' ? '+' : '$', place.x, place.y + 3);
    // The marker is the place's ground anchor and stays; the
    // NAME is a label — it shows on approach, not from across
    // the map (labelAlpha).
    const alpha = labelAlpha(place.x, place.y, view);
    if (alpha > 0) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = place.legacy ? '#aeb6b3' : '#f1f0d8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(place.name.toUpperCase(), place.x, place.y - 13);
      ctx.restore();
    }
  }
}

function drawRoadLabels(ctx, view) {
  if (zoomLevel < 0.25) return; // LOD: street paint unreadable far out
  ctx.fillStyle = 'rgba(237,232,213,0.82)';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  for (const road of streets) {
    if (road.centerY < view.y - 30 || road.centerY > view.y + view.height + 30) continue;
    // Street names repeat every 80 m of asphalt (LIFE-SIZE).
    const spacing = 80 * PIXELS_PER_METER;
    for (let x = Math.max(4 * PIXELS_PER_METER, Math.floor(view.x / spacing) * spacing); x < view.x + view.width + 12.5 * PIXELS_PER_METER; x += spacing) {
      ctx.fillText(road.name.toUpperCase(), x, road.centerY - road.height / 2 + 16);
    }
  }
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  for (const road of crossStreets) {
    if (road.centerX < view.x - 30 || road.centerX > view.x + view.width + 30) continue;
    ctx.save();
    ctx.translate(road.centerX, Math.max(10 * PIXELS_PER_METER, view.y + 10 * PIXELS_PER_METER));
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(road.name.toUpperCase(), 0, 0);
    ctx.restore();
  }
}

// Alley bounds are static world data — computed once at load. (Wave
// 15: draw() used to rebuild them via array spreads for all 1,794
// alleys on every frame.)
const alleyBoundsList = DTES_ALLEYS.map((alley) => {
  const xs = alley.points.map(point => point[0]);
  const ys = alley.points.map(point => point[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  return { x: minX, y: minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY };
});

function draw(ctx, view = camera) {
  const activeView = view || camera;
  ctx.save();
  ctx.translate(-activeView.x, -activeView.y);
  ctx.fillStyle = '#11161a';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.fillStyle = groundPattern(ctx, 'gta_asphalt_15', '#3b4243');
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  for (let i = 0; i < DTES_ALLEYS.length; i += 1) {
    if (isVisible(alleyBoundsList[i], activeView)) drawAlley(ctx, DTES_ALLEYS[i]);
  }
  drawNamedAlleyArt(ctx, activeView);
  for (const road of streets) drawRoad(ctx, road, activeView);
  for (const road of crossStreets) drawRoad(ctx, road, activeView);
  drawCrosswalks(ctx, activeView);
  drawParkArt(ctx, activeView);
  for (const building of buildings) if (isVisible(buildingSilhouette(building), activeView)) drawBuilding(ctx, building, activeView);
  drawStorefrontCards(ctx, activeView);
  drawMachine001(ctx, activeView);
  drawGateBase(ctx, activeView);
  drawRoadLabels(ctx, activeView);
  drawPlaces(ctx, activeView);
  // TOPOGRAPHY (2026-11-23): the relief pass — real elevation
  // as water, hillshade and high-ground tint over the ground
  // plane, last in the ground pass so the inlet and the bench
  // read over the flat base fill. No-op until the grid loads.
  Topo.drawRelief(ctx, activeView);
  // Water ripple: the cached transparent tile laid over the inlet
  // the relief pass paints (clipped to the slice's west edge, the
  // same flood rule as the collision carve). LOD: gone below 0.3.
  {
    const w = PORT_GEO.water;
    const wx = Math.max(w.x, SLICE_WEST);
    const ww = w.x + w.width - wx;
    if (ww > 0 && isVisible({ x: wx, y: w.y, width: ww, height: w.height }, activeView) && zoomLevel >= 0.3) {
      const ripple = texturePattern('water');
      if (ripple) {
        ctx.fillStyle = ripple;
        ctx.fillRect(wx, w.y, ww, w.height);
      }
    }
  }
  ctx.restore();
}

// --- U-010 integration (Lane A): transit.js is the vehicle source ---
// Sim routes run the existing street lanes. The Hastings lane rides the
// stop side (busStops y) so dwelling vehicles sit exactly at the five
// stops; Pender and Main keep their lanes for parity with the old deck.
const HASTINGS_LANE_Y = busStops[0].y;
const transitClient = createTransitClient({
  originLat: ORIGIN_LAT,
  originLon: ORIGIN_LON,
  pixelsPerMeter: PIXELS_PER_METER,
  // schedule: true — these routes depart on the real published
  // TransLink headways (bus-schedule.js), not a constant cadence
  // (Zack's ruling, 2026-11-23; the old deck dealt an R5 every
  // 45s at every hour of the day and night).
  // LIFE-SIZE: the deck enters and leaves at the dealt street
  // network's own edges (the slice's west/north), 10 m past
  // them — not at the world frame's edges, which now sit
  // kilometres of open territory away.
  simRoutes: [
    {
      id: 'R5',
      path: [
        { x: hastings.x - 10 * PIXELS_PER_METER, y: HASTINGS_LANE_Y },
        ...busStops.map((stop) => ({ x: stop.x, y: stop.y, stop: stop.id })),
        { x: WORLD_WIDTH + 10 * PIXELS_PER_METER, y: HASTINGS_LANE_Y },
      ],
      speedPxS: 210,
      schedule: true,
    },
    {
      id: '19',
      path: [
        { x: pender.x - 10 * PIXELS_PER_METER, y: pender.centerY },
        { x: WORLD_WIDTH + 10 * PIXELS_PER_METER, y: pender.centerY },
      ],
      speedPxS: 190,
      schedule: true,
    },
    {
      id: '3',
      path: [
        { x: mainStreet.centerX, y: mainStreet.y - 10 * PIXELS_PER_METER },
        { x: mainStreet.centerX, y: WORLD_HEIGHT + 10 * PIXELS_PER_METER },
      ],
      speedPxS: 180,
      schedule: true,
    },
  ],
});

// Rect view of the transit vehicles, in the exact shape drawBusSimulation
// has always drawn (records expose x/y/bearing/label; the rect is derived
// from bearing + the BUS_ROUTES entry). Mutated in place every frame —
// Map.buses holds this array.
const busView = { buses: [] };
let transitVehicles = [];
let hitCooldown = 0;

function toBusRect(v) {
  const route = BUS_ROUTES.find((r) => r.id === v.routeId) || BUS_ROUTES.find((r) => r.id === v.label);
  const length = route?.length || 104;
  const height = BUS_TUNING.busHeight;
  const bearing = ((Number.isFinite(v.bearing) ? v.bearing : 90) % 360 + 360) % 360;
  const vertical = bearing < 45 || bearing >= 315 || (bearing >= 135 && bearing < 225);
  const width = vertical ? height : length;
  const rectHeight = vertical ? length : height;
  return {
    id: v.id,
    route: v.label || v.routeId,
    street: route?.street || 'hastings',
    direction: vertical
      ? (bearing < 45 || bearing >= 315 ? 1 : -1)
      : (bearing < 180 ? 1 : -1),
    speed: Number.isFinite(v.speed) ? v.speed * PIXELS_PER_METER : 0,
    color: route?.color || '#8a8f7a',
    articulated: Boolean(route?.articulated),
    trolley: Boolean(route?.trolley),
    night: Boolean(route?.night),
    axis: vertical ? 'y' : 'x',
    x: v.x - width / 2,
    y: v.y - rectHeight / 2,
    width,
    height: rectHeight,
    // Dwelling: sim records carry the flag; live records express it
    // as speed at/below the transit dwell dial (fix 2026-11-23 — a
    // live bus was hitting its own rider on the alight frame because
    // the hazard only ever saw the sim flag).
    dwelling: v.dwelling === true
      || (Number.isFinite(v.speed) && v.speed <= (transitClient?.cfg?.dwellSpeedMaxMps ?? 0.5)),
    simulated: v.simulated === true,
  };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

// One transit step, shared by Map.update and Map.updateBuses: advance
// the feed/sim, run the boarding model, pin the rider, refresh the rect
// view, and apply the Frogger hazard the retired bus sim used to own.
function stepTransit(dt, target, hour = BUS_DEFAULT_HOUR) {
  hitCooldown = Math.max(0, hitCooldown - dt);
  const { vehicles } = updateTransit(transitClient, dt, Date.now(), hour);
  transitVehicles = vehicles;
  const events = updateBoarding(transitClient.boarding, vehicles, busStops, transitClient.cfg);
  // The fare and boarding records can share a tick. Play one cue for
  // the transition only, never for every frame while the bus dwells.
  if (events.some(e => e.type === 'boarded')) AudioSFX.play('board');
  else if (events.some(e => e.type === 'alighted')) AudioSFX.play('alight');
  else if (events.some(e => e.type === 'fare-refused')) AudioSFX.play('refused');
  if (transitClient.boarding.phase === 'riding' && target) {
    const pos = ridePosition(transitClient.boarding, vehicles);
    if (pos) {
      target.x = pos.x;
      target.y = pos.y;
    }
  }
  busView.buses.length = 0;
  for (const v of vehicles) {
    if (v.kind === 'bus' && v.x !== null && v.y !== null) busView.buses.push(toBusRect(v));
  }
  // Hazard, preserved semantics: a MOVING bus overlapping the player
  // hits for BUS_TUNING.hitDamage on the old cooldown. Two deliberate
  // exceptions: dwelling buses never hit (you board them), and a
  // waiting/rider player is in the transit system, not in traffic.
  // Third exception (fix 2026-11-23): the frame a ride ends — the
  // boarding model emits 'alighted' on this step and the phase has
  // just flipped to idle with the rider still standing in the bus's
  // rect; the bus they rode is never a hazard on that frame. (Live
  // snapshots lag, so the rect's dwelling flag alone raced here.)
  const { phase } = transitClient.boarding;
  const justAlighted = events.some((e) => e.type === 'alighted');
  if (target && Number.isFinite(target.x) && Number.isFinite(target.y)
      && target.stats && hitCooldown === 0 && phase === 'idle' && !justAlighted) {
    const bounds = {
      x: target.x - BUS_TUNING.playerHalfWidth,
      y: target.y - BUS_TUNING.playerHalfHeight,
      width: BUS_TUNING.playerHalfWidth * 2,
      height: BUS_TUNING.playerHalfHeight * 2,
    };
    const bus = busView.buses.find((b) => !b.dwelling && rectsOverlap(bounds, b));
    if (bus) {
      target.stats.health = Math.max(0, target.stats.health - BUS_TUNING.hitDamage);
      hitCooldown = BUS_TUNING.hitCooldown;
      events.push({ type: 'hit', route: bus.route, busId: bus.id, damage: BUS_TUNING.hitDamage });
    }
  }
  return events;
}
const skyTrainSystem = createSkyTrainSystem([
  { id: 'stadium-chinatown', name: 'STADIUM–CHINATOWN', shortName: 'STADIUM', x: cambie.centerX, y: WORLD_HEIGHT - 30 * PIXELS_PER_METER },
  { id: 'main-science-world', name: 'MAIN STREET–SCIENCE WORLD', shortName: 'MAIN–SCIENCE', x: mainStreet.centerX, y: WORLD_HEIGHT - 30 * PIXELS_PER_METER },
]);

const Map = {
  tileSize: TILE,
  pixelsPerMeter: PIXELS_PER_METER,
  width: WORLD_WIDTH,
  height: WORLD_HEIGHT,
  streets,
  blocks,
  crossStreets,
  namedRoads: Object.freeze({ cambie, carrall, mainStreet, gore, heatley, clark, hastings, pender, cordova, keefer }),
  buildings,
  landmarks,
  places,
  namedAlleys: NAMED_ALLEYS,
  parks: parkGrounds,
  bloodAlley: bloodAlleyGround,
  busStops,
  spawnPoints,
  // THE STALL'S ANCHOR: the Pigeon Park corner the blanket
  // has always stood at — the exact point the Pigeon Park
  // spawn names (PIGEON_PARK_BASE off the Carrall x Hastings
  // crossing), so the stall keeps the precise
  // spot the witness geometry was dealt around. The stall
  // is a PLACE, not a shadow of the spawn list: it used to
  // derive from the last spawn point, and the sidewalk-
  // spawn move (2026-11-23) dragged it ~144px and out of
  // the security guard's sight, silently unwitnessing
  // every serve (wave3 C4 / closure §4b caught it).
  // systems/economy.js reads this, never the spawn points.
  stallAnchor: { x: carrall.centerX + PIGEON_PARK_BASE.dx, y: hastings.centerY + PIGEON_PARK_BASE.dy },
  camera,
  zoomBy,
  getZoom: () => zoomLevel,
  labelAlpha,
  LABEL_DIALS,
  isSolid,
  getZone,
  getPlaceAt,
  rideBus,
  busRoutes: BUS_ROUTES,
  busState: busView,
  buses: busView.buses,
  transit: transitClient,
  transitLabel: () => statusLine(transitClient),
  transitVehicles: () => transitVehicles,
  skyTrainStations: skyTrainSystem.stations,
  skyTrainState: skyTrainSystem,
  update(dt, target, hour = BUS_DEFAULT_HOUR) {
    updateCamera(dt, target);
    busTravelCooldown = Math.max(0, busTravelCooldown - dt);
    // The transit step's events ride back to the caller —
    // the 'hit' event among them. (The host used to infer
    // a bus kill from health + proximity because this call
    // discarded them; the event is the fact, so it travels.)
    const events = stepTransit(dt, target, hour);
    updateSkyTrain(skyTrainSystem, dt, target);
    return events;
  },
  updateBuses(dt, hour = BUS_DEFAULT_HOUR, target = null, onHit = null) {
    const events = stepTransit(dt, target, hour);
    if (typeof onHit === 'function') {
      for (const event of events) if (event.type === 'hit') onHit(event, target);
    }
    return events;
  },
  resetBuses() {
    cancelRide(transitClient.boarding);
    busView.buses.length = 0;
    transitVehicles = [];
    hitCooldown = 0;
  },
  resetSkyTrain() {
    resetSkyTrainSystem(skyTrainSystem);
  },
  trySkyTrain(target) {
    return trySkyTrain(skyTrainSystem, target);
  },
  draw(ctx, view = camera) {
    draw(ctx, view);
    ctx.save();
    ctx.translate(-view.x, -view.y);
    drawBusSimulation(ctx, busView, view); // arg order fixed U-007: callee is (ctx, state, view)
    drawSkyTrain(ctx, skyTrainSystem, view);
    ctx.restore();
    drawDepthCaps(ctx, view);
  },
  // The split passes (spec §2): the host draws the ground,
  // then the bodies, then the depth caps over them. draw()
  // above remains the back-compat composition for tests and
  // headless hosts.
  drawGround(ctx, view = camera) {
    draw(ctx, view);
    ctx.save();
    ctx.translate(-view.x, -view.y);
    drawBusSimulation(ctx, busView, view);
    drawSkyTrain(ctx, skyTrainSystem, view);
    ctx.restore();
  },
  drawDepthCaps(ctx, view = camera) {
    drawDepthCaps(ctx, view);
  },
  addDepthCap,
  depthCapPolygon,
  buildingSilhouette,
  // Shared texture seam for the prop lanes (furniture/stalls/
  // dumpsters): cached CanvasPatterns, null headless or unknown.
  textures: { pattern: texturePattern, names: Object.keys(TEXTURE_SPECS) },
};

export { Map };
