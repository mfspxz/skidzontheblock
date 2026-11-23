// Loads optional artwork with a five-second cap and null fallbacks.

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
