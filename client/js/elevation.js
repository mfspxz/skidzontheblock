// TOPOGRAPHY (2026-11-23, Zack's order): real elevation for the
// world frame. The grid in client/data/elevation.json is baked
// by tools/build_elevation.py from the NRCan HRDEM Mosaic DTM
// (LiDAR-derived) with AWS Terrain Tiles filling nodata — see
// receipts/TOPOGRAPHY.md for sources and validation. Nothing in
// here invents a height: before the grid loads (and outside the
// frame) the ground reads as sea level, which the coast makes
// the honest default.
//
// Coordinates: world pixels, the frame of docs/WORLD-SCALE.md
// (origin lat 49.320 / lon -123.170 at px 0,0; 32 px/m). The
// grid's own meta is the authority for its alignment; this
// module never imports map.js, so anything may import it.

// Pin the baked world frame. A re-bake must update both metadata and payload pins.
const GRID = Object.freeze({
  dataset: 'NRCan HRDEM Mosaic DTM (LiDAR-derived, CGVD2013) via WCS GetCoverage at 20 m posts; AWS Terrain Tiles (terrarium z15, SRTM/CDED class) filling HRDEM nodata',
  retrieved: '2026-11-23',
  originLat: 49.32, originLon: -123.17, cellM: 20,
  cols: 345, rows: 284, pixelsPerMeter: 32,
  encoding: 'int16-decimetres-le-base64', units: 'metres above sea level, stored x10',
});
const BYTE_COUNT = GRID.cols * GRID.rows * 2;
const GRID_SHA256 = 'fc31c5093555c94e0060cdad97d4d7482662c910850a7051fcbbf99746185a88';
const GRID_CRC32 = 942606878;
let heights = null;
let meta = null;
let phase = 'idle';
let error = null;
let verification = null;
let revision = 0;

export const ELEVATION_WATER_M = 0.5;

export function elevationReady() { return heights !== null; }
export function elevationMeta() { return meta; }
export function elevationHealth() {
  return Object.freeze({
    phase, ready: elevationReady(), error, verification, meta,
    expectedPayloadSha256: GRID_SHA256,
    verifiedPayloadSha256: verification === 'sha256' ? GRID_SHA256 : null,
  });
}

function rejectGrid(reason) {
  error = reason;
  phase = heights ? 'retained' : 'fallback';
  return false;
}

// The synchronous API and insecure/offline contexts have no Web Crypto
// digest. CRC detects accidental corruption only. Expose that distinction.
function crc32(bytes) {
  let crc = -1;
  for (const b of bytes) {
    crc ^= b;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ -1) >>> 0;
}

function decodeGrid(doc) {
  if (!doc || !doc.meta || typeof doc.data !== 'string') return { error: 'document' };
  for (const key of Object.keys(GRID)) {
    if (doc.meta[key] !== GRID[key]) return { error: 'metadata.' + key };
  }
  if (doc.data.length !== 4 * Math.ceil(BYTE_COUNT / 3)) return { error: 'length' };
  let raw;
  try { raw = atob(doc.data); } catch (_) { return { error: 'base64' }; }
  if (raw.length !== BYTE_COUNT) return { error: 'length' };
  const bytes = new Uint8Array(BYTE_COUNT);
  for (let i = 0; i < BYTE_COUNT; i += 1) bytes[i] = raw.charCodeAt(i);
  return { bytes };
}

function publishGrid(bytes, check) {
  const view = new DataView(bytes.buffer);
  const next = new Int16Array(BYTE_COUNT / 2);
  for (let i = 0; i < next.length; i += 1) next[i] = view.getInt16(2 * i, true);
  heights = next;
  meta = GRID;
  verification = check;
  phase = 'ready';
  error = null;
  revision += 1;
  return true;
}

function installChecked(candidate) {
  if (candidate.error) return rejectGrid(candidate.error);
  if (crc32(candidate.bytes) !== GRID_CRC32) return rejectGrid('checksum');
  return publishGrid(candidate.bytes, 'crc32');
}

export function installElevationGrid(doc) {
  return installChecked(decodeGrid(doc));
}

async function loadGrid() {
  if (typeof fetch !== 'function') return rejectGrid('fetch-unavailable');
  phase = 'loading';
  const start = revision;
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller && setTimeout(() => controller.abort(), 15000);
  let stage = 'fetch';
  try {
    const response = await fetch('data/elevation.json', controller ? { signal: controller.signal } : {});
    if (revision !== start) return;
    if (!response.ok) return rejectGrid('http.' + response.status);
    stage = 'json';
    const doc = await response.json();
    if (revision !== start) return;
    const candidate = decodeGrid(doc);
    if (candidate.error) return rejectGrid(candidate.error);
    if (typeof crypto === 'undefined' || !crypto || !crypto.subtle) return installChecked(candidate);
    stage = 'digest';
    const digest = await crypto.subtle.digest('SHA-256', candidate.bytes);
    if (revision !== start) return;
    const hex = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
    if (hex !== GRID_SHA256) return rejectGrid('checksum');
    return publishGrid(candidate.bytes, 'sha256');
  } catch (_) {
    if (revision === start) rejectGrid(controller && controller.signal.aborted ? 'timeout' : stage);
  } finally {
    clearTimeout(timer);
  }
}

// Node consumers install a document directly. Browser failures leave
// height, slope and speed on their existing flat-world defaults.
if (typeof window !== 'undefined') loadGrid();

function cellFloat(x, y) {
  // World px -> fractional grid indices (cell centres sit at
  // (i + 0.5) * cellM metres from the frame's NW corner).
  const cellPx = meta.cellM * meta.pixelsPerMeter;
  return [x / cellPx - 0.5, y / cellPx - 0.5];
}

export function heightAt(x, y) {
  if (!heights) return 0;
  const [fx, fy] = cellFloat(x, y);
  const ix = Math.min(Math.max(Math.floor(fx), 0), meta.cols - 2);
  const iy = Math.min(Math.max(Math.floor(fy), 0), meta.rows - 2);
  const ax = Math.min(Math.max(fx - ix, 0), 1);
  const ay = Math.min(Math.max(fy - iy, 0), 1);
  const i00 = iy * meta.cols + ix;
  const h00 = heights[i00] / 10;
  const h10 = heights[i00 + 1] / 10;
  const h01 = heights[i00 + meta.cols] / 10;
  const h11 = heights[i00 + meta.cols + 1] / 10;
  return h00 * (1 - ax) * (1 - ay) + h10 * ax * (1 - ay)
    + h01 * (1 - ax) * ay + h11 * ax * ay;
}

export function heightAtLatLon(lat, lon) {
  if (!meta) return 0;
  const metersPerDegree = 111320;
  const lonScale = metersPerDegree * Math.cos((meta.originLat * Math.PI) / 180);
  const x = (lon - meta.originLon) * lonScale * meta.pixelsPerMeter;
  const y = (meta.originLat - lat) * metersPerDegree * meta.pixelsPerMeter;
  return heightAt(x, y);
}

// Gradient at a point, by central differences over one grid
// cell. gx: metres of rise per metre travelled EAST. gy: per
// metre travelled SOUTH (world +y). grade: the slope magnitude.
export function slopeAt(x, y) {
  if (!heights) return { gx: 0, gy: 0, grade: 0 };
  const d = meta.cellM * meta.pixelsPerMeter; // one cell, in px
  const gx = (heightAt(x + d, y) - heightAt(x - d, y)) / (2 * meta.cellM);
  const gy = (heightAt(x, y + d) - heightAt(x, y - d)) / (2 * meta.cellM);
  return { gx, gy, grade: Math.hypot(gx, gy) };
}

// Sight-line bonus, in metres of extra reveal distance: a
// viewer standing `viewerH - targetH` metres above the target
// sees it from further away. Downhill only — looking uphill
// earns nothing. Capped so the tuned label radii stay tuned.
export function sightBonusM(viewerH, targetH) {
  if (!heights) return 0;
  const advantage = viewerH - targetH;
  if (advantage <= 0) return 0;
  return Math.min(advantage * 1.2, 30);
}

// Slope physics (TOPOGRAPHY): the speed multiplier for a body
// at (x, y) moving along the unit-ish direction (dirX, dirY) in
// world px. Uphill costs, downhill gains, both bounded — the
// flat baseline is whatever speed the caller already had
// (CONFIG.PLAYER.speed, 180 px/s at the shipped frame).
export const SLOPE_PHYSICS = { gain: 2.2, min: 0.5, max: 1.35 };

export function slopeSpeedFactor(x, y, dirX, dirY) {
  if (!heights) return 1;
  const len = Math.hypot(dirX, dirY);
  if (len === 0) return 1;
  const { gx, gy } = slopeAt(x, y);
  const gradeAlong = (gx * dirX + gy * dirY) / len;
  const factor = 1 - SLOPE_PHYSICS.gain * gradeAlong;
  return Math.min(SLOPE_PHYSICS.max, Math.max(SLOPE_PHYSICS.min, factor));
}
