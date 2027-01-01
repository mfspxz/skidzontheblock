// Loads optional artwork with a five-second cap and null fallbacks.
import { PARKS, BLOOD_ALLEY } from './parks.js';
import { BUILDING_ART, STOREFRONT_CARDS } from './building-art.js';

const LOAD_TIMEOUT_MS = 5000;
const DIRECTIONS = ['down', 'up', 'left', 'right'];
const WALKING_CHARACTERS = ['player'];
const DIRECTIONAL_CHARACTERS = ['grandma', 'cop', 'rock', 'down', 'side'];
const AMBIENT_NPC = Array.from({ length: 14 }, (_, i) => `npc_${String(i).padStart(2, '0')}`);
const STATIC_SPRITES = ['cps_van', 'bus_R5', 'bus_16', 'bus_20', 'bag', 'phone', 'acid', 'weed', 'spray_paint'];
const TILES = ['asphalt', 'sidewalk', 'pigeon_grass', 'shop_hotel', 'shop_bar', 'shop_pharmacy', 'shop_bodega', 'alley'];
// Seamless ground tiles derived from the paid art (mirror-tiled) plus the
// authentic GTA 2 ground set extracted from the operator's own game copy.
const GROUND_TILES = [
  'gta_grass_608', 'gta_grass_609', 'gta_grass_610', 'gta_grass_611',
  'gta_asphalt_4', 'gta_asphalt_15', 'gta_asphalt_24', 'gta_asphalt_25',
  'gta_road_33', 'gta_road_39', 'gta_road_42', 'gta_road_43',
  'gta_sidewalk_38', 'gta_sidewalk_93', 'gta_sidewalk_177', 'gta_sidewalk_190',
];
const SKIDZ_TILES = Array.from({ length: 12 }, (_, i) => `skidz_tile_${String(i).padStart(2, '0')}`);
// Authentic GTA2 facade/roof tiles, used to texture procedural rooftops.
const ROOF_TILES = Array.from({ length: 12 }, (_, i) => `gta_fac_${String(i).padStart(2, '0')}`);
const BENCHMARKS = ['player', 'npc-grandma', 'street-corner', 'junkyard', 'bus', 'street-props', 'ui-screen', 'vfx-sheet'];

function expectedFiles() {
  const files = [];
  for (const name of WALKING_CHARACTERS) {
    for (const direction of DIRECTIONS) {
      for (let frame = 0; frame < 2; frame += 1) {
        files.push({ key: `${name}_${direction}_${frame}`, url: `assets/sprites/${name}_${direction}_${frame}.png` });
      }
    }
  }
  for (const name of DIRECTIONAL_CHARACTERS) {
    for (const direction of DIRECTIONS) {
      files.push({ key: `${name}_${direction}_0`, url: `assets/sprites/${name}_${direction}_0.png` });
    }
  }
  for (const name of STATIC_SPRITES) files.push({ key: name, url: `assets/sprites/${name}.png` });
  for (const name of AMBIENT_NPC) files.push({ key: name, url: `assets/sprites/${name}.png` });
  for (const name of TILES) files.push({ key: name, url: `assets/tiles/${name}.png` });
  for (const name of [...GROUND_TILES, ...SKIDZ_TILES, ...ROOF_TILES]) files.push({ key: `tile:${name}`, url: `assets/tiles/${name}.png` });
  // WO-8: the illustrative park renders (Cute City proper style).
  for (const park of PARKS) files.push({ key: `park:${park.id}`, url: `assets/parks/${park.id}.png` });
  files.push({ key: `park:${BLOOD_ALLEY.id}`, url: `assets/parks/${BLOOD_ALLEY.id}.png` });
  // WO-8 (Zack's official art): the named alleys' ground textures.
  files.push({ key: 'alley:piss-alley', url: 'assets/parks/official/piss-alley.png' });
  files.push({ key: 'alley:ashtrey-alley', url: 'assets/parks/official/ashtray-alley.png' });
  // WO-4: the bespoke building portraits + storefront cards
  // (registry: building-art.js).
  for (const key of BUILDING_ART.values()) files.push({ key: `building:${key}`, url: `assets/buildings/${key}.png` });
  for (const card of STOREFRONT_CARDS) files.push({ key: `building:${card.key}`, url: `assets/buildings/${card.key}.png` });
  // Paid pixel-art storefront facades — replace the photoreal portraits
  // so buildings share the character art's style.
  for (let i = 0; i < 6; i += 1) files.push({ key: `building:bsf_${i}`, url: `assets/buildings/bsf_${i}.png` });
  // GARISH CLASH: the Missingno glitch pack (broken-sprite debris) scattered
  // as signage/decal jank; the unused street furniture props; the Millennium
  // Gate detail sprites (rooftop lantern/medallion/panel/roof-strip); and the
  // leftover Carnegie/rickshaw art. All null-guarded at draw time, so a
  // missing file is simply not painted.
  for (let i = 0; i < 40; i += 1) files.push({ key: `glitch:${String(i).padStart(3, '0')}`, url: `assets/glitch/individual/glitch_${String(i).padStart(3, '0')}.png` });
  for (const name of ['barricade', 'newsbox', 'vending']) files.push({ key: `prop:${name}`, url: `assets/furniture/${name}.png` });
  for (const name of ['gate-lantern', 'gate-medallion', 'gate-panel', 'gate-roof-strip']) files.push({ key: `gate:${name}`, url: `assets/landmarks/${name}.png` });
  files.push({ key: 'building:carnegie-portico', url: 'assets/buildings/carnegie-portico.v13-lanczos.png' });
  files.push({ key: 'building:carnegie-wide', url: 'assets/buildings/carnegie-wide.v13-lanczos.png' });
  files.push({ key: 'prop:rickshaw', url: 'assets/buildings/rickshaw.v13-lanczos.png' });
  files.push({ key: 'enemy:hobo-warmage', url: 'assets/enemies/official/hobo-warmage-concept.png' });
  // PERCYPHON paper-doll: the charactergen/spritegen layer stack. These
  // are consumed by spritegen.composeSheet via its injected loader, but
  // registering them here preloads them so resident sheets compose
  // without a first-frame hitch. Names are the on-disk truth.
  for (const dir of ['down', 'up', 'left', 'right']) files.push({ key: `layer:base_${dir}`, url: `assets/layers/base_${dir}.png` });
  for (const f of [
    'acc_backpack_grey_down','acc_backpack_grey_up','acc_backpack_red_down','acc_backpack_red_up','acc_bag_shoulder_down',
    'bottom_jeans_down','bottom_jeans_up','bottom_pants_black_down','bottom_pants_black_up','bottom_shorts_khaki_down','bottom_shorts_khaki_up','bottom_track_grey_down','bottom_track_grey_up',
    'feet_boots_brown_down','feet_boots_brown_up','feet_runners_white_down','feet_runners_white_up','feet_shoes_black_down','feet_shoes_black_up',
    'glasses_shades_down','glasses_shades_up','glasses_specs_down','glasses_specs_up','gloves_mitts_down','gloves_mitts_up','gloves_work_down','gloves_work_up',
    'head_cap_ev_detail_down','head_cap_ev_detail_up','head_cap_ev_down','head_cap_ev_up','head_hair_bun_grey_down','head_hair_bun_grey_up','head_hair_long_down','head_hair_long_up','head_hood_grey_down','head_hood_grey_up','head_toque_red_down','head_toque_red_up',
    'top_hoodie_rust_down','top_hoodie_rust_up','top_jacket_black_down','top_jacket_black_up','top_parka_green_down','top_parka_green_up','top_slicker_yellow_down','top_slicker_yellow_up','top_tee_logo_down','top_tee_logo_up','top_tee_white_down','top_tee_white_up',
  ]) files.push({ key: `layer:${f}`, url: `assets/layers/${f}.png` });
  // WO-3: the Millennium Gate (geometry: landmarks.js).
  files.push({ key: 'landmark:millennium-gate', url: 'assets/landmarks/millennium-gate.png' });
  // WO-START (v13 integration): Machine 001's cabinet sprite
  // for the in-world draw at the arcade's ground (map.js).
  files.push({ key: 'machine-001:sprite', url: 'assets/machine-001/sprite.jpg' });
  for (const name of BENCHMARKS) files.push({ key: `benchmark:${name}`, url: `assets/benchmark/${name}.png` });
  return files;
}

const cache = new Map();
let loadPromise = null;

function loadOne(file) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      cache.set(file.key, image);
      resolve(image);
    };
    image.onerror = () => resolve(null);
    image.src = file.url;
  });
}

function load(timeoutMs = LOAD_TIMEOUT_MS) {
  if (loadPromise) return loadPromise;
  const timeout = Number.isFinite(timeoutMs) ? Math.max(0, timeoutMs) : LOAD_TIMEOUT_MS;
  loadPromise = new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve(Sprites);
    };
    const timer = setTimeout(finish, timeout);
    Promise.all(expectedFiles().map(loadOne)).then(() => {
      clearTimeout(timer);
      finish();
    });
  });
  return loadPromise;
}

function get(name, dir, frame) {
  if (typeof name !== 'string') return null;
  if (dir === undefined && frame === undefined) {
    return cache.get(name) || cache.get(`benchmark:${name}`) || null;
  }
  const normalizedFrame = frame === undefined ? 0 : frame;
  return cache.get(`${name}_${dir}_${normalizedFrame}`) || null;
}

function status() {
  return { loaded: cache.size, expected: expectedFiles().length, loading: Boolean(loadPromise) };
}

export const Sprites = { load, get, status };

// WO-8 fix: nothing in the estate ever called Sprites.load() — the
// whole art system (tiles, building art, the gate, these parks) sat
// dark in-game while every consumer drew its null fallback. The
// loader is idempotent (one cached promise), so it starts itself
// on import; every host that imports this module gets the art.
load();
