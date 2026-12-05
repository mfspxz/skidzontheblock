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

let heights = null; // Int16Array of decimetres, row-major N->S
let meta = null;

export const ELEVATION_WATER_M = 0.5; // at or below: the inlet reads as water

export function installElevationGrid(doc) {
  if (!doc || !doc.meta || typeof doc.data !== 'string') return false;
  const bin = atob(doc.data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  heights = new Int16Array(bytes.buffer);
  meta = doc.meta;
  return heights.length === meta.cols * meta.rows;
}

export function elevationReady() {
  return heights !== null;
}

export function elevationMeta() {
  return meta;
}

// Fire-and-forget load in the browser. In node (tests) the fetch
// of a relative URL simply fails and the test installs the grid
// from disk instead — heightAt stays at the sea-level default
// until a grid exists, never an exception.
if (typeof fetch === 'function') {
  fetch('data/elevation.json')
    .then((res) => (res.ok ? res.json() : null))
    .then((doc) => { if (doc) installElevationGrid(doc); })
    .catch(() => {});
}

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
