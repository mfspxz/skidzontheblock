// percyphon-wire.js — the LIVE street wiring of the Percyphon
// persona engine (charactergen.js, reused verbatim) into the
// zone-spawner cast (npc.js).
//
// CHANCE-DOCTRINE: chance is INPUT, never OUTPUT. Every pick
// here is dealt from a finite bag keyed by the day seed — the
// voice bag is a permutation of the 79 shipped WAVs, the line
// bag a permutation of the filtered dialogue pool, the scene
// bag a permutation of the 5 authored encounters. No Math.random
// anywhere; every dealt body carries because[] naming the seed,
// the bag and the index that dealt it.
//
// RFC-004 addendum: identity informs PRESENTATION ONLY — outfit,
// voice pack, dialogue lines. Nothing in this module reads a
// persona into hostility, criminality, faction or worth; the
// cast's faction/type stay exactly as npc.js dealt them.
// Harassment is dealt to scenes (encounters), never to persons.
//
// Sheets: composeSheet (spritegen.js, verbatim) is host-agnostic
// (injected loadImage). In the browser we preload the layer PNGs
// to RGBA once, then compose each unique look ONCE and cache the
// canvas by citizenKey — 144 live NPCs never recompose per frame.
// Headless (node) the atlas is a no-op and sheets stay null; the
// deal itself is fully headless-testable.

import { Sprites } from '../assets.js';
import { generateResident, LAYER_TABLE, LAYER_DOWN_ONLY } from './charactergen.js';
import { dealCitizen, citizenKey, composeSheet, composeGeneratedSheet, SPRITE_LAYER_TABLE, CELL, SHEET_DIRS } from './spritegen.js';
import STREET_DIALOGUE from '../../data/dialogue-street.json' with { type: 'json' };
import WAVES_DATA from '../../data/encounters-waves.json' with { type: 'json' };
// Dec 5 generated art (Drive PART1 + PART2): the scanned catalog.
// The outfit sets below are PRESENTATION alternatives only — the
// 43 shipped layer PNGs remain the fallback compose path.
import GENERATED_ART from '../../assets/drive/generated-art.json' with { type: 'json' };

export const PERCY_WIRE_DIALS = Object.freeze({
  seedPhrase: 'skidz',
  env: 'dtes',
  voicePitchMin: 0.7,   // audio.js playVoice's own clamp
  voicePitchMax: 1.35,
  linesMin: 1,
  linesMax: 3,
  layerBasePath: 'assets/layers/',
});

// FNV-1a — the block's dealt-hash (same shape npc.js's streetHash
// uses): a day seed that is data, never a roll.
export function fnv1a(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// A finite bag: deterministic Fisher-Yates permutation of
// [0..n) keyed by (daySeed, bagName). Same inputs → same order.
function dealtOrder(daySeed, bagName, n) {
  let state = fnv1a(`${daySeed}|bag|${bagName}`) || 1;
  const next = () => {
    // xorshift32 — the permutation's input, dealt from the seed.
    state ^= state << 13; state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5; state >>>= 0;
    return state;
  };
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i -= 1) {
    const j = next() % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// ------------------------------------------------------------- voice
// Disk truth: the 79 WAVs in client/assets/audio/voice — 15
// showcase voices, 40 last-train lines, 24 twenty-dollar lines.
const SHOWCASE = ['announcer', 'darren', 'dave', 'devon', 'eileen', 'gloria', 'harv', 'jo', 'len', 'marty', 'mira', 'nina', 'rita', 'roland', 'sledge'];
export const VOICE_FILES = Object.freeze([
  ...SHOWCASE.map((n) => `showcase_${n}.wav`),
  ...Array.from({ length: 40 }, (_, i) => `the_last_train_to_thursday_${String(i).padStart(3, '0')}.wav`),
  ...Array.from({ length: 24 }, (_, i) => `the_twenty_dollar_emergency_${String(i).padStart(3, '0')}.wav`),
]);

const voiceBagCache = new Map();
export function dealVoiceBag(daySeed) {
  if (voiceBagCache.has(daySeed)) return voiceBagCache.get(daySeed);
  const order = dealtOrder(daySeed, 'voice', VOICE_FILES.length);
  const bag = {
    files: order.map((i) => VOICE_FILES[i]),
    because: [`voice bag: finite permutation of the ${VOICE_FILES.length} shipped WAVs, dealt by daySeed '${daySeed}' (FNV-1a + xorshift32 Fisher-Yates) — no rolls at pick time`],
  };
  voiceBagCache.set(daySeed, bag);
  return bag;
}

// ---------------------------------------------------------- dialogue
// Cast type → the street sheet's own roles. The sheet is the
// authorship; the persona only picks WHICH of the role's authored
// lines a body carries (register/tier styling stays the dialogue
// engine's job at talk time — createStyleEngine, T0-T4).
const ROLE_LINES = Object.freeze({
  vendor: ['blanket_vendor', 'vendor'],
  dealer: ['dealer'],
  outreach: ['outreach', 'staff', 'vandu-member'],
  security: ['security'],
  law: ['law', 'cop'],
  student: ['student'],
  grandmother: ['grandmother'],
  regular: ['regular', 'pedestrian', 'client', 'corner'],
});

function linePool(role, zoneId, hour) {
  const all = STREET_DIALOGUE.lines || [];
  const timeOk = (l) => l.time === 'any' || l.time === undefined
    || (l.time === 'day' ? hour >= 6 && hour < 18 : l.time === 'night' ? (hour < 6 || hour >= 18) : true);
  const roles = ROLE_LINES[role] || [role];
  let pool = all.filter((l) => roles.includes(l.role) && timeOk(l));
  let filter = `role ${role} → sheet roles [${roles.join(', ')}]`;
  if (!pool.length && zoneId) {
    pool = all.filter((l) => l.zone === zoneId && timeOk(l));
    filter = `no lines for role ${role} — zone ${zoneId} pool`;
  }
  if (!pool.length) {
    pool = all.filter(timeOk);
    filter = `no role/zone lines — the full street sheet, time-filtered (hour ${hour})`;
  }
  return { pool, filter };
}

export function dealStreetLines(role, zoneId, hour, daySeed, slotKey) {
  const { pool, filter } = linePool(role, zoneId, hour);
  if (!pool.length) return { lines: [], because: ['dialogue bag: the street sheet deals no line for this slot'] };
  const count = PERCY_WIRE_DIALS.linesMin
    + (fnv1a(`${daySeed}|linecount|${slotKey}`) % (PERCY_WIRE_DIALS.linesMax - PERCY_WIRE_DIALS.linesMin + 1));
  const order = dealtOrder(daySeed, `lines|${slotKey}`, pool.length);
  const lines = order.slice(0, Math.min(count, pool.length)).map((i) => pool[i]);
  return {
    lines,
    because: [`dialogue bag: ${filter}; ${lines.length} of ${pool.length} lines dealt by daySeed '${daySeed}' bag 'lines|${slotKey}' at indices [${order.slice(0, lines.length).join(', ')}]`],
  };
}

// ---------------------------------------------------- generated art
// PART2's outfit sets: 21 sets x 4 directions of sliced 64x96 PNGs
// (std scale, frame 0 — the sheet geometry's own cell). A set only
// enters the bag when ALL FOUR directions exist on disk; anything
// less degrades to the 43-layer compose, silently.
const GEN_OUTFIT_SETS = (() => {
  const bySet = new Map();
  for (const e of GENERATED_ART.entries || []) {
    if (e.kind !== 'outfit' || e.scale !== 'std' || e.frame !== 0 || !e.dir) continue;
    if (!bySet.has(e.set)) bySet.set(e.set, { set: e.set, files: {} });
    bySet.get(e.set).files[e.dir] = e.src;
  }
  const sets = [...bySet.values()].filter((s) => SHEET_DIRS.every((d) => s.files[d]));
  sets.sort((a, b) => (a.set < b.set ? -1 : 1));
  return Object.freeze(sets.map(Object.freeze));
})();
export const GENERATED_OUTFIT_SETS = GEN_OUTFIT_SETS;

// The billboard pool: people + pig PNGs (front frame) that stand
// near zones as generated-art scenery. Same finite-bag discipline.
const GEN_BILLBOARDS = Object.freeze((GENERATED_ART.entries || [])
  .filter((e) => (e.kind === 'person' || e.kind === 'pig') && e.dir === 'down' && e.frame === 0)
  .sort((a, b) => (a.src < b.src ? -1 : 1)));

const outfitArtBagCache = new Map();
export function dealOutfitArtBag(daySeed) {
  if (outfitArtBagCache.has(daySeed)) return outfitArtBagCache.get(daySeed);
  if (!GEN_OUTFIT_SETS.length) {
    const empty = { sets: [], because: ['outfit-art bag: no complete generated set on disk — the 43-layer compose stands as the only outfit path'] };
    outfitArtBagCache.set(daySeed, empty);
    return empty;
  }
  const order = dealtOrder(daySeed, 'outfitart', GEN_OUTFIT_SETS.length);
  const bag = {
    sets: order.map((i) => GEN_OUTFIT_SETS[i]),
    because: [`outfit-art bag: finite permutation of the ${GEN_OUTFIT_SETS.length} complete generated outfit sets (Drive PART2, 64x96 std frame 0), dealt by daySeed '${daySeed}' (FNV-1a + xorshift32 Fisher-Yates) — no rolls at pick time`],
  };
  outfitArtBagCache.set(daySeed, bag);
  return bag;
}

// Zone billboards: up to 3 generated people/pigs dealt to stand
// near a zone centroid. Deterministic offsets from the day seed —
// data, never a roll. The draw host (v1-entities' owner) reads
// these through npc.js's re-export and paints Sprites.get(key);
// a null image degrades to nothing drawn, never a throw.
const billboardCache = new Map();
export function dealZoneBillboards(zone, daySeed) {
  const zoneId = zone && zone.id ? zone.id : String(zone);
  const cacheKey = `${daySeed}|${zoneId}`;
  if (billboardCache.has(cacheKey)) return billboardCache.get(cacheKey);
  if (!GEN_BILLBOARDS.length || !zone || !zone.centroid) {
    const empty = { billboards: [], because: ['billboard bag: no generated people/pig art or no zone centroid — the street stands procedural'] };
    billboardCache.set(cacheKey, empty);
    return empty;
  }
  const order = dealtOrder(daySeed, `billboards|${zoneId}`, GEN_BILLBOARDS.length);
  const count = Math.min(3, GEN_BILLBOARDS.length);
  const billboards = order.slice(0, count).map((artIdx, slot) => {
    const e = GEN_BILLBOARDS[artIdx];
    const h = fnv1a(`${daySeed}|billboardpos|${zoneId}|${slot}`);
    const angle = (h % 360) * Math.PI / 180;
    const radius = 48 + (h >>> 9) % 72;
    return {
      key: `gen:${e.name}`,
      url: e.src,
      name: e.name,
      x: Math.round(zone.centroid.x + Math.cos(angle) * radius),
      y: Math.round(zone.centroid.y + Math.sin(angle) * radius),
      w: e.w, h: e.h,
      because: [`billboard bag: '${e.name}' (${e.kind}) dealt slot ${slot} at art index ${artIdx} of ${GEN_BILLBOARDS.length} by daySeed '${daySeed}' bag 'billboards|${zoneId}'; offset angle ${h % 360}deg radius ${radius}px from zone centroid — finite bag, chance is input`],
    };
  });
  const deal = {
    billboards,
    because: [`billboard bag: ${count} of ${GEN_BILLBOARDS.length} generated people/pig PNGs dealt near zone '${zoneId}' by daySeed '${daySeed}' — presentation scenery only (RFC-004)`],
  };
  if (billboardCache.size > 2048) billboardCache.clear();
  billboardCache.set(cacheKey, deal);
  return deal;
}

// ------------------------------------------------------------ scenes
// Encounters are dealt to SCENES, not persons (RFC-004): the day
// seed permutes the 5 authored encounters into scene slots; the
// existing wave consumer (main.js game.waves / dealWaves) can
// read the same deal through sceneEventsFor(). No new mechanics
// are invented — lines resolve against the street sheet and the
// authored mechanics ride along untouched.
const sceneCache = new Map();
export function dealSceneEvents(daySeed) {
  if (sceneCache.has(daySeed)) return sceneCache.get(daySeed);
  const encounters = WAVES_DATA.encounters || [];
  const byId = new Map((STREET_DIALOGUE.lines || []).map((l) => [l.id, l]));
  const order = dealtOrder(daySeed, 'scenes', encounters.length);
  const events = order.map((encIdx, slot) => {
    const enc = encounters[encIdx];
    const lines = (enc.lines || []).map((id) => byId.get(id)).filter(Boolean);
    return {
      id: enc.id,
      kind: enc.kind,
      name: enc.name,
      roles: enc.roles || [],
      slot,
      lines,
      bark: lines.length ? lines[0].line : null,
      mechanics: enc.mechanics,
      because: [
        `scene bag: encounter '${enc.id}' (${enc.kind}) dealt slot ${slot} of ${encounters.length} by daySeed '${daySeed}' — finite bag, chance is input`,
        `harassment and pressure are dealt to this SCENE, never to a person (RFC-004 addendum)`,
        ...(lines.length ? [`bark: sheet line ${lines[0].id} — the scene's first authored line, spoken as street bark, no new mechanic`] : []),
      ],
    };
  });
  sceneCache.set(daySeed, events);
  return events;
}

// The world/state surface: the last dealt scene bag, readable by
// any consumer (the wave system, a probe, the UI) without a re-deal.
let worldSceneEvents = { daySeed: null, events: [], because: ['no day dealt yet — the scene bag stands empty'] };
export function sceneEventsFor(daySeed) {
  const events = dealSceneEvents(daySeed);
  worldSceneEvents = {
    daySeed,
    events,
    because: [`world scene state: daySeed '${daySeed}' dealt ${events.length} encounters into scene slots (see each event's because)`],
  };
  return worldSceneEvents;
}
export function worldScenes() { return worldSceneEvents; }

// -------------------------------------------------------- residents
// One resident per stable slot. dealCitizen calls generateResident
// verbatim (seed 'skidz', env 'dtes') and extends it with the
// presentation axes — the engine is never rewritten. Cached by
// index so a re-sync never re-hashes 128 slots for a standing body.
const residentCache = new Map();
export function residentForSlot(slotKey) {
  const index = fnv1a(`${PERCY_WIRE_DIALS.seedPhrase}|slot|${slotKey}`);
  if (residentCache.has(index)) return residentCache.get(index);
  const resident = generateResident(PERCY_WIRE_DIALS.seedPhrase, PERCY_WIRE_DIALS.env, index);
  const citizen = dealCitizen(PERCY_WIRE_DIALS.seedPhrase, PERCY_WIRE_DIALS.env, index);
  const entry = { resident, citizen, index, sheetKey: citizenKey(citizen) };
  if (residentCache.size > 4096) residentCache.clear(); // bounded, deterministic re-deal
  residentCache.set(index, entry);
  return entry;
}

// The full presentation deal for one body. Pure + cached per
// (daySeed, body.id): updatePopulation re-deals corner bodies
// every frame, so the per-frame cost is one Map hit, never a
// re-hash or a recompose.
const presentationCache = new Map();
export function dealBodyPresentation(body, { daySeed = 'day-1', hour = 12, zoneId = null } = {}) {
  const cacheKey = `${daySeed}|${body.id}`;
  if (presentationCache.has(cacheKey)) return presentationCache.get(cacheKey);
  const { resident, citizen, index, sheetKey } = residentForSlot(String(body.id));
  const voiceBag = dealVoiceBag(daySeed);
  const voiceIdx = fnv1a(`${daySeed}|voicepick|${body.id}`) % voiceBag.files.length;
  const voiceFile = voiceBag.files[voiceIdx];
  const pitchRaw = PERCY_WIRE_DIALS.voicePitchMin
    + (fnv1a(`${daySeed}|pitch|${body.id}`) % 66) / 100;
  const pitch = Math.round(Math.min(PERCY_WIRE_DIALS.voicePitchMax, Math.max(PERCY_WIRE_DIALS.voicePitchMin, pitchRaw)) * 100) / 100;
  const dlg = dealStreetLines(body.role || body.type, zoneId, hour, daySeed, String(body.id));
  // Generated-art outfit: a finite-bag pick from PART2's complete
  // sets. PRESENTATION ONLY (RFC-004) — an alternative look for the
  // same dealt identity; the layer files below remain the fallback.
  const artBag = dealOutfitArtBag(daySeed);
  let genOutfit = null;
  let genIdx = -1;
  if (artBag.sets.length) {
    genIdx = fnv1a(`${daySeed}|outfitartpick|${body.id}`) % artBag.sets.length;
    genOutfit = artBag.sets[genIdx];
  }
  const presentation = {
    // RFC-004: presentation only. faction/type/behaviour untouched.
    persona: {
      vuuid: resident.persona.vuuid,
      anchor: resident.persona.anchor,
      trunkRole: resident.persona.trunkRole,
      traits: resident.persona.traits,
      temperament: resident.persona.temperament,
      valenceSum: resident.persona.valenceSum,
    },
    residentName: resident.name,
    outfit: {
      appearance: citizen.appearance,
      axes: citizen.axes,
      files: citizen.files,
      sheetKey,
      // The generated-art alternative (or null when the bag is
      // empty): { set, files: {down/up/left/right → src} }. The
      // draw hook getGeneratedOutfitCanvas composes it once; the
      // layer compose above stays the fallback.
      generated: genOutfit,
    },
    // voicePack, not `voice`: cast dealers already carry a spoken
    // `voice` quote (v1-entities' ask notify) — never clobber it.
    voicePack: { voice: `voice/${voiceFile}`, pitch },
    streetLines: dlg.lines,
    because: [
      `percyphon: generateResident('${PERCY_WIRE_DIALS.seedPhrase}', '${PERCY_WIRE_DIALS.env}', ${index}) — index dealt from stable slot '${body.id}' (FNV-1a); resident ${resident.persona.vuuid}, anchor '${resident.anchor}'`,
      `outfit: layer files dealt by the identity trunk (slots 1-5) + axes/glasses/gloves (slots 6-10); sheet cached by appearance key — composed once, never per frame`,
      ...(genOutfit
        ? [`outfit art: generated set '${genOutfit.set}' dealt at bag index ${genIdx} of ${artBag.sets.length} by daySeed '${daySeed}' (finite permutation of PART2's ${GEN_OUTFIT_SETS.length} complete 64x96 sets) — presentation alternative only; the 43-layer compose remains the fallback (RFC-004)`]
        : artBag.because),
      `voice pack: daySeed '${daySeed}' voice bag index ${voiceIdx} of ${voiceBag.files.length} → ${voiceFile}; pitch ${pitch} dealt in [${PERCY_WIRE_DIALS.voicePitchMin}, ${PERCY_WIRE_DIALS.voicePitchMax}] (playVoice's clamp)`,
      ...dlg.because,
      `RFC-004: this identity informs outfit/voice/lines ONLY — hostility, criminality and worth are never read from it`,
    ],
  };
  if (presentationCache.size > 8192) presentationCache.clear();
  presentationCache.set(cacheKey, presentation);
  return presentation;
}

// Attach in place: the body keeps every field npc.js dealt it;
// presentation fields are added and provenance appended.
export function presentBody(body, ctx) {
  const p = dealBodyPresentation(body, ctx);
  body.persona = p.persona;
  body.residentName = p.residentName;
  body.outfit = p.outfit;
  body.voicePack = p.voicePack;
  body.streetLines = p.streetLines;
  body.because = [...(body.because || []), ...p.because];
  return body;
}

// ------------------------------------------------------------- sheets
// Browser atlas: preload every layer PNG to RGBA once; compose
// each unique citizenKey once into a 64x384 canvas (4 dir rows).
// Headless: init is a no-op, getOutfitCanvas returns null.
const layerRGBA = new Map();
const sheetCanvasCache = new Map();
const citizenByKey = new Map();
let baking = false;
function keepSheet(key, canvas) {
  if (sheetCanvasCache.size >= 256) {
    const oldest = sheetCanvasCache.keys().next().value;
    sheetCanvasCache.delete(oldest);
    citizenByKey.delete(oldest);
  }
  sheetCanvasCache.set(key, canvas);
}
let atlasPromise = null;

async function loadLayerRGBA(url) {
  const img = await Sprites.acquire(url);
  if (!img) throw new Error('Missing outfit layer');
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  return { width: c.width, height: c.height, data: d.data };
}

export function initOutfitAtlas(basePath = PERCY_WIRE_DIALS.layerBasePath) {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return Promise.resolve(null);
  if (atlasPromise) return atlasPromise;
  const files = new Set(['base_down.png', 'base_up.png', 'base_left.png', 'base_right.png']);
  for (const table of [LAYER_TABLE, SPRITE_LAYER_TABLE]) {
    for (const cat of Object.keys(table)) {
      for (const variant of table[cat]) {
        if (variant === 'none') continue;
        for (const dir of ['down', 'up']) {
          if (dir === 'up' && LAYER_DOWN_ONLY.has(`${cat}:${variant}`)) continue;
          files.add(`${cat}_${variant}_${dir}.png`);
        }
      }
    }
  }
  files.add('head_cap_ev_detail_down.png');
  files.add('head_cap_ev_detail_up.png');
  const layerLoads = [...files].map((f) => loadLayerRGBA(basePath + f)
    .then((rgba) => { layerRGBA.set(f, rgba); })
    .catch(() => { /* disk truth: a missing frame (acc_bag_shoulder_up) stays absent */ }));
  // Generated-art outfit PNGs (PART2): keyed by their catalog src
  // so they never collide with the layer basenames. A missing file
  // stays absent — getGeneratedOutfitCanvas then returns null and
  // the layer compose / procedural draw stands. Silent, never throw.
  const genLoads = GEN_OUTFIT_SETS.flatMap((s) => SHEET_DIRS.map((d) => s.files[d]))
    .map((src) => loadLayerRGBA(src)
      .then((rgba) => { layerRGBA.set(src, rgba); })
      .catch(() => { /* missing generated art degrades to the layer fallback */ }));
  atlasPromise = Promise.all([...layerLoads, ...genLoads]).then(() => layerRGBA);
  return atlasPromise;
}

// The draw hook: a cached canvas for a body's dealt outfit, or
// null until the atlas is ready (the glyph draw stands meanwhile).
// Composition happens ONCE per appearance key — never per frame.
export function getOutfitCanvas(bodyOrKey) {
  if (!atlasPromise) initOutfitAtlas();
  const key = typeof bodyOrKey === 'string' ? bodyOrKey : bodyOrKey?.outfit?.sheetKey;
  if (!key || typeof document === 'undefined') return null;
  if (sheetCanvasCache.has(key)) return sheetCanvasCache.get(key);
  if (baking) return null;
  let citizen = citizenByKey.get(key);
  if (!citizen) {
    // find the citizen from the resident cache (the deal already ran)
    for (const entry of residentCache.values()) {
      if (entry.sheetKey === key) { citizen = entry.citizen; break; }
    }
    if (!citizen) return null;
    citizenByKey.set(key, citizen);
  }
  const needed = new Set(SHEET_DIRS.flatMap((dir) => citizen.files[dir]));
  for (const f of needed) if (!layerRGBA.has(f)) return null; // atlas not ready
  // Spread cold sheet work across frames. A cache hit never waits.
  if (typeof requestAnimationFrame === 'function') {
    baking = true;
    requestAnimationFrame(() => { baking = false; });
  }
  let sheet;
  try {
    sheet = composeSheet(citizen, (f) => layerRGBA.get(f));
  } catch { return null; }
  const c = document.createElement('canvas');
  c.width = sheet.width; c.height = sheet.height;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(sheet.width, sheet.height);
  img.data.set(sheet.data);
  g.putImageData(img, 0, 0);
  keepSheet(key, c);
  return c;
}

// The generated-art draw hook (v1-entities' owner calls this via
// npc.js's re-export): a cached 64x384 canvas for the body's dealt
// PART2 outfit set, or null — null means "draw the fallback"
// (getOutfitCanvas's layer sheet, else the procedural body).
// Composition happens ONCE per set; the per-frame cost is one Map
// hit. Never throws: a shape mismatch or missing PNG is a null.
export function getGeneratedOutfitCanvas(body) {
  if (!atlasPromise) initOutfitAtlas();
  const gen = body && body.outfit && body.outfit.generated;
  if (!gen || typeof document === 'undefined') return null;
  const key = `genart:${gen.set}`;
  if (sheetCanvasCache.has(key)) return sheetCanvasCache.get(key);
  const images = {};
  for (const dir of SHEET_DIRS) {
    const rgba = layerRGBA.get(gen.files[dir]);
    if (!rgba) return null; // atlas not ready or file absent → fallback
    images[dir] = rgba;
  }
  let sheet;
  try {
    sheet = composeGeneratedSheet(images, gen.set);
  } catch { return null; }
  const c = document.createElement('canvas');
  c.width = sheet.width; c.height = sheet.height;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(sheet.width, sheet.height);
  img.data.set(sheet.data);
  g.putImageData(img, 0, 0);
  keepSheet(key, c);
  return c;
}

export const SHEET_GEOMETRY = Object.freeze({ cell: CELL, dirs: SHEET_DIRS });

// Start the atlas on first actual sheet request, after boot.