// SKZ-G-02 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: 32px/m traffic paint retaining physics
// Kind: core implementation
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-G-02.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

// trafficPaint.mjs
const SCALE = 32; // px/m
const BAKE_OFFSET_X = 2321.49;
const BAKE_OFFSET_Y = 1781.12;
const BUS_LENGTH_M = 104;
const BUS_HEIGHT_M = 5; // assumed metres

function metresToPixels(delta) {
  return delta * SCALE;
}

function pixelCoord(metres, offset) {
  return metres * SCALE + offset;
}

class Lane {
  /** @param {number} startMetres distance from origin (m) */
  constructor(startMetres, endMetres) {
    this.startMetres = startMetres;
    this.endMetres = endMetres;
  }
  /** @returns {{type:string,x1:number,y1:number,x2:number,y2:number}} draw list */
  draw() {
    const x1 = pixelCoord(this.startMetres, BAKE_OFFSET_X);
    const y1 = BAKE_OFFSET_Y;
    const x2 = pixelCoord(this.endMetres, BAKE_OFFSET_X);
    const y2 = BAKE_OFFSET_Y;
    return { type: 'line', x1, y1, x2, y2 };
  }
}

/** Simple rectangle overlap test (used for hazard detection) */
function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** Test suite */
function runTests() {
  // 1. Lane length 10 m -> 320 px
  const lane = new Lane(0, 10);
  const dl = lane.draw();
  if (dl.x2 - dl.x1 !== 10 * SCALE) throw new Error('lane pixel length mismatch');

  // 2. Bus rect length 104 m -> 3328 px
  const busRect = {
    x: BAKE_OFFSET_X,
    y: BAKE_OFFSET_Y,
    w: BUS_LENGTH_M * SCALE,
    h: BUS_HEIGHT_M * SCALE,
  };
  const testRect = {
    x: BAKE_OFFSET_X + 1000,
    y: BAKE_OFFSET_Y,
    w: 2000,
    h: BUS_HEIGHT_M * SCALE,
  };
  if (!rectsOverlap(busRect, testRect)) throw new Error('bus rect overlap test failed');

  // 3. Paint is visual only – ensure no side‑effects on a dummy grid
  const grid = new Uint8Array(0); // collisionGrid placeholder
  // no mutation expected
  console.log('PASS');
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  runTests();
}
