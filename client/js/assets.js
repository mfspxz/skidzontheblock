// Loads optional artwork with a five-second cap and null fallbacks.
import { PARKS, BLOOD_ALLEY } from './parks.js';
import { BUILDING_ART, STOREFRONT_CARDS } from './building-art.js';
// Dec 5 generated art (Drive PART1 + PART2): the catalog is disk
// truth scanned at integration time — every PNG under
// assets/drive/extracted/SKIDZ-GENERATED-ART-DEC5{,-PART2}, with
// its measured size and kind. Missing files degrade to null
// (loadOne's onerror), never throw; consumers fall back to their
// procedural draw.
import GENERATED_ART from '../assets/drive/generated-art.json' with { type: 'json' };

const LOAD_TIMEOUT_MS = 5000;
const DIRECTIONS = ['down', 'up', 'left', 'right'];
const WALKING_CHARACTERS = ['player'];
const DIRECTIONAL_CHARACTERS = ['grandma', 'cop', 'rock', 'down', 'side'];
const STATIC_SPRITES = ['cps_van', 'bus_R5', 'bus_16', 'bus_20', 'bag', 'phone', 'acid', 'weed', 'spray_paint'];
const TILES = ['asphalt', 'sidewalk', 'pigeon_grass', 'shop_hotel', 'shop_bar', 'shop_pharmacy', 'shop_bodega', 'alley'];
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
  for (const name of TILES) files.push({ key: name, url: `assets/tiles/${name}.png` });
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
  // WO-3: the Millennium Gate (geometry: landmarks.js).
  files.push({ key: 'landmark:millennium-gate', url: 'assets/landmarks/millennium-gate.png' });
  // WO-START (v13 integration): Machine 001's cabinet sprite
  // for the in-world draw at the arcade's ground (map.js).
  files.push({ key: 'machine-001:sprite', url: 'assets/machine-001/sprite.jpg' });
  for (const name of BENCHMARKS) files.push({ key: `benchmark:${name}`, url: `assets/benchmark/${name}.png` });
  // Dec 5 generated art: every sliced PNG loads under `gen:<name>`;
  // outfit sets, rides and vehicles also get pipeline-shaped alias
  // keys so consumers (spritegen compose, the ride/vehicle draws)
  // can look them up without knowing the Drive layout. Sheets are
  // catalogued but not loaded — they are compose REFERENCES, not
  // draw inputs (the sliced PNGs are the pixel truth).
  for (const e of GENERATED_ART.entries) {
    if (e.kind === 'sheet') continue;
    files.push({ key: `gen:${e.name}`, url: e.src });
    if (e.kind === 'outfit' && e.set && e.dir) {
      files.push({ key: `outfit:${e.set}:${e.scale === 'player' ? 'player:' : ''}${e.dir}:${e.frame}`, url: e.src });
    }
    if (e.kind === 'ride') {
      const m = e.name.match(/^ride_(.+?)(?:_(north|south|west|mounted))?$/);
      if (m) {
        const id = RIDE_FILE_IDS[m[1]] || m[1].replace(/_/g, '-');
        files.push({ key: m[2] ? `ride:${id}:${m[2]}` : `ride:${id}`, url: e.src });
      }
    }
    if (e.kind === 'vehicle') files.push({ key: `vehicle:${e.name.slice('vehicle_'.length)}`, url: e.src });
  }
  return files;
}

// ride file stems → the U-046 roster ids (v1-rides.js RIDE_ROSTER).
const RIDE_FILE_IDS = Object.freeze({
  bicycle_city: 'bicycle',
  mobility_scooter: 'mobility-scooter',
  vendor_bike: 'vendor-bike',
});
// World facings → the generated art's compass facings. No east
// art exists on disk; 'right' falls back to the base (south-less)
// ride key, and a missing variant degrades to null at get() time.
const RIDE_FACING_FILES = Object.freeze({ down: 'south', up: 'north', left: 'west', right: 'west' });

// The generated-art registry surface: consumers ask for pipeline
// keys, never Drive paths. Every lookup rides the same cached
// Image map as the shipped sprites — no per-frame image creation.
export const GeneratedArt = {
  catalog: GENERATED_ART,
  key: (name) => `gen:${name}`,
  outfitKey: (set, dir, frame = 0, scale = 'std') => `outfit:${set}:${scale === 'player' ? 'player:' : ''}${dir}:${frame}`,
  rideKey(id, facing) {
    if (facing === 'mounted') return `ride:${id}:mounted`;
    const variant = RIDE_FACING_FILES[facing];
    return variant ? `ride:${id}:${variant}` : `ride:${id}`;
  },
  vehicleKey: (name) => `vehicle:${name}`,
};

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
