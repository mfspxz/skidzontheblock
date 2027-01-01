// SKZ-G-01 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: 32px/m traffic paint retaining physics
// Kind: interface sketch
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-G-01.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

/** @typedef {Object} PixelRect
 *  @property {number} x1 Pixel X coordinate (metres → pixels)
 *  @property {number} y1 Pixel Y coordinate (metres → pixels)
 *  @property {number} x2 Pixel X coordinate (metres → pixels)
 *  @property {number} y2 Pixel Y coordinate (metres → pixels)
 */

/**
 * Convert metres to pixels using the world scale of 32 px/m.
 * @param {number} meters
 * @returns {number}
 */
export function metersToPixels(meters) {
  return meters * 32;
}

/**
 * Convert a length expressed in metres to pixel length.
 * @param {number} lengthMeters
 * @returns {number}
 */
export function paintLengthInMeters(lengthMeters) {
  return lengthMeters * 32;
}

/**
 * Draw a list of pixel rectangles – stub, not implemented.
 * @param {PixelRect[]} pixelRects
 * @returns {unknown}
 */
export function drawPaint(pixelRects) {
  throw new Error('drawPaint not implemented');
}

/**
 * Run the test suite. Throws on failure, prints PASS on success.
 */
export function runTests() {
  // metres → pixels
  if (metersToPixels(0) !== 0) throw new Error('metersToPixels(0) should be 0');
  if (metersToPixels(5) !== 160) throw new Error('metersToPixels(5) should be 160');

  // paint length
  if (paintLengthInMeters(10) !== 320) throw new Error('paintLengthInMeters(10) should be 320');

  console.log('PASS');
}

// Execute tests when run directly
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  runTests();
}
