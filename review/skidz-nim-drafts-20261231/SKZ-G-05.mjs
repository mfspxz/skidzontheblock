// SKZ-G-05 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: 32px/m traffic paint retaining physics
// Kind: reset and save tests
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-G-05.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

// Constants
const PX_PER_M = 32;
const CELL_M = 1; // 1 metre per cell
const WORLD_W_M = 200;
const WORLD_H_M = 200;
const BUS_HEIGHT_M = 2;
const PLAYER_HALF = 0.5;

// Convert world to pixel
const worldToPixel = (w) => w * PX_PER_M;

// Convert pixel to world
const pixelToWorld = (p) => p / PX_PER_M;

// Simple AABB overlap with half‑extents
const rectsOverlap = (cx, cy, ch, cw, bx, by, bw, bh) => {
  return Math.abs(cx - bx) <= ch + bw && Math.abs(cy - by) <= ch + bh;
};

// Hazard check: returns true if player collides with any bus
function hazardCheck(playerPos, busRects, paintEnabled) {
  const px = playerPos[0];
  const py = playerPos[1];
  const ph = PLAYER_HALF;
  for (const b of busRects) {
    const bhx = b.length / 2;
    const bhy = b.height / 2;
    if (rectsOverlap(px, py, ph, ph, b.x, b.y, bhx, bhy)) {
      return true;
    }
  }
  return false;
}

// Paint handling (visual only)
let paintEnabled = true;
function setPaintEnabled(flag) {
  paintEnabled = flag;
}

// Test
function runTests() {
  const player = [50, 50];
  const bus = [{ x: 50, y: 50, length: 10, height: BUS_HEIGHT_M }]; // centre at 50,50
  const resultOn = hazardCheck(player, bus, true);
  setPaintEnabled(false);
  const resultOff = hazardCheck(player, bus, false);
  setPaintEnabled(true);
  if (resultOn !== resultOff) {
    throw new Error('Collision result differs with paint on/off');
  }
  console.log('PASS');
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  runTests();
}
