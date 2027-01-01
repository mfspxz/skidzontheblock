// SKZ-G-07 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: 32px/m traffic paint retaining physics
// Kind: performance case
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-G-07.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

const WORLD_SCALE = 32; // px per metre
const REF_LON = -123.171001;
const REF_LAT = 49.32;
const COS_REF = Math.cos(REF_LAT * Math.PI / 180);
const OFFSET_X = 2321.49;
const OFFSET_Y = 1781.12;
const BUS_LENGTH_M = 104;
const BUS_HEIGHT_M = 4;
const PIXELS_PER_METER = 32; // same as WORLD_SCALE
const CELL_SIZE_PX = PIXELS_PER_METER;
const WORLD_METRES_X = 500;
const WORLD_METRES_Y = 500;
const WORLD_CELLS_X = Math.ceil(WORLD_METRES_X / CELL_SIZE_PX);
const WORLD_CELLS_Y = Math.ceil(WORLD_METRES_Y / CELL_SIZE_PX);
const COLLISION_SIZE = WORLD_CELLS_X * WORLD_CELLS_Y;
const collisionGrid = new Uint8Array(COLLISION_SIZE);
