// Sprite generator — WO-11 completed: axes, all nine articles,
// and proper sprite sheets on the Percyphon character generator.
//
// charactergen.js (Wave B) is the engine port + five article
// categories. WO-11's text asks for more, and this module is the
// rest of the order, built ON that module — nothing here forks
// the engine, the seed discipline, or the layer tables:
//
//   1. THE AXES. WO-11 deals "gender x size x ethnicity, then
//      articles". Dealt here from identity-trunk slots 6-8:
//        presentation — gender.js's own PRESENTATIONS vocabulary
//          (woman / man / nonbinary), imported, never re-listed.
//        build — the size axis: slight / average / heavy, with a
//          draw-width factor the host applies at render time.
//        skinTone — the drawable component of the ethnicity axis:
//          a four-step palette. Composition swaps the shipped
//          base's skin ramp for the dealt tone (below). It is a
//          palette, not a label about a person: no ethnicity name
//          is dealt, because the art carries tones, not peoples.
//      These axes are PRESENTATION. Per the RFC-004 addendum
//      they inform self-presentation only; no function in this
//      module reads them into behaviour, difficulty, or worth —
//      the module contains no behaviour functions at all. (The
//      WO-19 dial, where it ever couples, couples to the city's
//      paperwork — systems/dial.js — not to anything here.)
//
//   2. THE MISSING ARTICLES. WO-11 names shoes, tops, bottoms,
//      glasses, accessories, hair, gloves, backpacks, hats. The
//      shipped tables had no glasses and no gloves; both are
//      dealt here (trunk slots 9-10) from layer files drawn by
//      tools/draw_wo11_layers.mjs in the shipped palette. Hair
//      and hats are the head table's variants; backpacks are the
//      acc table's — the mapping is asserted in the test, not
//      asserted here. The same tool also drew top_tee_logo (the
//      shipped white tee + a chest mark that reads) and the
//      detailed East Van cap.
//
//   3. SPRITE SHEETS. composeSheet() lays a citizen's full layer
//      stack into a proper sheet: one row per direction
//      (down/up/left/right), one 64x96 cell per row, layers
//      alpha-composited in a fixed order over the base. The
//      DETAILED sheet is the "player scale goes UP" deliverable:
//      128x192 cells (RFC-004's detailed size), every layer at
//      2x nearest-neighbour — except the East Van cap, which has
//      true detailed art (head_cap_ev_detail_*.png) whose EV
//      mark is drawn as letterforms. WO-11's legibility bar is
//      proven on the detailed sheet, pixel by pixel, in
//      tools/spritegen_test.mjs; the native cap's mark is 19
//      pixels and the receipt says so plainly.
//
// Disk truth, same discipline as charactergen: layer art exists
// for down/up only; the left/right sheet rows carry the base
// alone, because that is what is on disk. Skin-tone swap targets
// exactly the base art's skin ramp (198,136,99 / 169,111,78 /
// 103,43,30) wherever it appears in a layer (face, neck, the
// bare forearms every top leaves showing) and nothing else.
//
// NOT wired into main.js — integration's job, as with every
// Wave B/C module.

import {
  generatePersona, generateResident, residentKey, sha256Bytes,
  LAYER_TABLE,
} from './charactergen.js';
import { PRESENTATIONS } from './gender.js';

// ---------------------------------------------------------------- axes
export const BUILDS = Object.freeze([
  Object.freeze({ id: 'slight', drawWidth: 0.94 }),
  Object.freeze({ id: 'average', drawWidth: 1.0 }),
  Object.freeze({ id: 'heavy', drawWidth: 1.08 }),
]);

// Skin tones: authored palette ramps. Index 0 IS the shipped
// art's ramp (identity — the swap is a no-op), so a tone-0
// citizen composes byte-identically to the unextended stack.
const SKIN_RAMP_SOURCE = Object.freeze([
  Object.freeze([198, 136, 99]),   // skin
  Object.freeze([169, 111, 78]),   // skin shade
  Object.freeze([103, 43, 30]),    // skin outline
]);
export const SKIN_TONES = Object.freeze([
  Object.freeze({ id: 'tone_0', ramp: SKIN_RAMP_SOURCE }),
  Object.freeze({
    id: 'tone_1',
    ramp: Object.freeze([[214, 164, 120], [183, 134, 94], [122, 72, 50]].map(Object.freeze)),
  }),
  Object.freeze({
    id: 'tone_2',
    ramp: Object.freeze([[150, 100, 66], [128, 84, 54], [84, 52, 34]].map(Object.freeze)),
  }),
  Object.freeze({
    id: 'tone_3',
    ramp: Object.freeze([[96, 64, 42], [80, 52, 34], [52, 32, 20]].map(Object.freeze)),
  }),
]);

// ---------------------------------------------------------------- articles
// The two categories the first art lane never shipped. Variants
// are the files tools/draw_wo11_layers.mjs draws; 'none' deals
// bare faces / bare hands, as 'none' does in the acc table.
export const SPRITE_LAYER_TABLE = Object.freeze({
  ...LAYER_TABLE,
  top: Object.freeze([...LAYER_TABLE.top, 'tee_logo']),
  glasses: Object.freeze(['none', 'shades', 'specs']),
  gloves: Object.freeze(['none', 'mitts', 'work']),
});
const EXTRA_CATEGORIES = Object.freeze(['glasses', 'gloves']);

// WO-11's nine articles, mapped onto the tables — exported so
// the acceptance test asserts the order's own list, not a
// paraphrase of it.
export const WO11_ARTICLES = Object.freeze({
  shoes: Object.freeze({ category: 'feet' }),
  tops: Object.freeze({ category: 'top' }),
  bottoms: Object.freeze({ category: 'bottom' }),
  glasses: Object.freeze({ category: 'glasses' }),
  accessories: Object.freeze({ category: 'acc' }),
  hair: Object.freeze({ category: 'head', variants: Object.freeze(['hair_bun_grey', 'hair_long']) }),
  gloves: Object.freeze({ category: 'gloves' }),
  backpacks: Object.freeze({ category: 'acc', variants: Object.freeze(['backpack_grey', 'backpack_red']) }),
  hats: Object.freeze({ category: 'head', variants: Object.freeze(['cap_ev', 'toque_red', 'hood_grey']) }),
});

// Trunk-slot assignment: charactergen deals its five categories
// from slots 1-5. The axes and the two new categories continue
// the same trunk, same engine pick style (be32 % table), read
// off the slot's coord — the engine's own derived bytes.
const SLOT = Object.freeze({
  presentation: 6, build: 7, skinTone: 8, glasses: 9, gloves: 10,
});
function pickFromSlot(persona, slotIdx, table) {
  const coord = persona.slots[slotIdx].coord;
  const n = parseInt(coord.slice(0, 8), 16) >>> 0;
  return table[n % table.length];
}

const extraFile = (category, variant, dir) =>
  (variant === 'none' ? null : `${category}_${variant}_${dir}.png`);

/// One deterministic WO-11 citizen: the charactergen resident,
/// extended with the three axes and the full nine-article look.
/// Same (seedPhrase, env, index) in, the identical citizen out.
export function dealCitizen(seedPhrase, env, index) {
  const resident = generateResident(seedPhrase, env, index);
  const persona = generatePersona(seedPhrase, env, index);
  const presentation = pickFromSlot(persona, SLOT.presentation, PRESENTATIONS.map((p) => p.id));
  const build = pickFromSlot(persona, SLOT.build, BUILDS.map((b) => b.id));
  const skinTone = pickFromSlot(persona, SLOT.skinTone, SKIN_TONES.map((t) => t.id));
  const appearance = { ...resident.appearance };
  const files = {
    down: [...resident.files.down], up: [...resident.files.up],
    left: [...resident.files.left], right: [...resident.files.right],
  };
  for (const category of EXTRA_CATEGORIES) {
    const variant = pickFromSlot(persona, SLOT[category], SPRITE_LAYER_TABLE[category]);
    appearance[category] = variant;
    for (const dir of ['down', 'up']) {
      const f = extraFile(category, variant, dir);
      if (f) files[dir].push(f);
    }
  }
  // The top table grew by one variant (tee_logo) in this module;
  // charactergen's slot-2 pick still deals the original five.
  // Slot 11 re-deals the top across the extended table so the
  // logo tee actually walks the block.
  const top = pickFromSlot(persona, 11, SPRITE_LAYER_TABLE.top);
  if (top !== appearance.top) {
    appearance.top = top;
    for (const dir of ['down', 'up']) {
      files[dir] = files[dir].map((f) => (f === `top_${resident.appearance.top}_${dir}.png`
        ? `top_${top}_${dir}.png` : f));
    }
  }
  return {
    ...resident,
    appearance,
    files,
    axes: { presentation, build, skinTone },
  };
}

/// Canonical byte form of a citizen (residentKey + the WO-11
/// extension, fixed key order).
export function citizenKey(citizen) {
  return JSON.stringify({
    resident: JSON.parse(residentKey(citizen)),
    axes: {
      presentation: citizen.axes.presentation,
      build: citizen.axes.build,
      skinTone: citizen.axes.skinTone,
    },
    glasses: citizen.appearance.glasses,
    gloves: citizen.appearance.gloves,
    top: citizen.appearance.top,
  });
}

// ---------------------------------------------------------------- sheets
export const SHEET_DIRS = Object.freeze(['down', 'up', 'left', 'right']);
export const CELL = Object.freeze({ w: 64, h: 96 });
export const DETAIL_CELL = Object.freeze({ w: 128, h: 192 });

// Composition order, bottom to top. The head draws last so the
// cap's brim sits over the forehead exactly as the native
// layer stack implies; glasses sit under the head layer (a
// toque over the temples is the block's truth).
export const COMPOSE_ORDER = Object.freeze([
  'base', 'bottom', 'feet', 'top', 'acc', 'gloves', 'glasses', 'head',
]);

// The dial-sheet registry (the tree scan's contract in
// tools/dial_sheet_test.mjs: an exported *DIALS const). The
// module's parameters are its composition tables — the
// axes, the layer table, the article map, the cell geometry
// and the composition order — held here by reference to the
// very exports the dealer and the composer read. Nothing is
// copied, so nothing here can drift from them.
export const SPRITEGEN_DIALS = Object.freeze({
  builds: BUILDS,
  skinTones: SKIN_TONES,
  layerTable: SPRITE_LAYER_TABLE,
  articles: WO11_ARTICLES,
  cell: CELL,
  detailCell: DETAIL_CELL,
  sheetDirs: SHEET_DIRS,
  composeOrder: COMPOSE_ORDER,
});

const DETAIL_FILES = Object.freeze({
  'head_cap_ev_down.png': 'head_cap_ev_detail_down.png',
  'head_cap_ev_up.png': 'head_cap_ev_detail_up.png',
});

function swapSkin(img, tone) {
  const ramp = SKIN_TONES.find((t) => t.id === tone).ramp;
  if (ramp === SKIN_RAMP_SOURCE) return img;
  const map = new Map();
  SKIN_RAMP_SOURCE.forEach((src, i) => map.set(src.join(','), ramp[i]));
  const out = { width: img.width, height: img.height, data: new Uint8Array(img.data) };
  for (let i = 0; i < out.data.length; i += 4) {
    if (out.data[i + 3] === 0) continue;
    const hit = map.get(`${out.data[i]},${out.data[i + 1]},${out.data[i + 2]}`);
    if (hit) { out.data[i] = hit[0]; out.data[i + 1] = hit[1]; out.data[i + 2] = hit[2]; }
  }
  return out;
}

function upscale2(img) {
  const out = { width: img.width * 2, height: img.height * 2, data: new Uint8Array(img.width * img.height * 16) };
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const s = (y * img.width + x) * 4;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const d = ((y * 2 + dy) * out.width + x * 2 + dx) * 4;
        out.data[d] = img.data[s]; out.data[d + 1] = img.data[s + 1];
        out.data[d + 2] = img.data[s + 2]; out.data[d + 3] = img.data[s + 3];
      }
    }
  }
  return out;
}

// The citizen's layer files grouped by category for one
// direction, in composition order. charactergen's files lists
// are already ordered base-first then LAYER_CATEGORIES order;
// regroup explicitly so the order is this module's contract,
// not an accident of the other module's push order.
function stackFor(citizen, dir) {
  const byCat = { base: [], bottom: [], feet: [], top: [], acc: [], gloves: [], glasses: [], head: [] };
  for (const f of citizen.files[dir]) {
    if (f.startsWith('base_')) byCat.base.push(f);
    else {
      const cat = f.slice(0, f.indexOf('_'));
      if (byCat[cat]) byCat[cat].push(f);
    }
  }
  return COMPOSE_ORDER.flatMap((cat) => byCat[cat].map((file) => ({ category: cat, file })));
}

/// Compose a citizen's sprite sheet.
///   loadImage(file) -> { width, height, data(RGBA) } — injected
///     so the module stays host-agnostic (browser Image/canvas
///     in the client, the tools PNG codec in tests).
///   detail: false -> 64x96 cells (the sheet is 64x384);
///           true  -> 128x192 cells (128x768), cap_ev layers
///           use their true detailed art, the rest upscale 2x.
/// Returns { width, height, data, manifest } — the manifest
/// carries the sheet's sha256 (the estate's stable-id rule)
/// and the build axis's draw-width factor for the host.
export function composeSheet(citizen, loadImage, { detail = false } = {}) {
  const cell = detail ? DETAIL_CELL : CELL;
  const width = cell.w, height = cell.h * SHEET_DIRS.length;
  const data = new Uint8Array(width * height * 4);
  SHEET_DIRS.forEach((dir, row) => {
    for (const { file } of stackFor(citizen, dir)) {
      let img = loadImage(detail && DETAIL_FILES[file] ? DETAIL_FILES[file] : file);
      if (!img) throw new Error(`composeSheet: loader returned nothing for ${file}`);
      if (detail && !DETAIL_FILES[file]) img = upscale2(img);
      if (img.width !== cell.w || img.height !== cell.h) {
        throw new Error(`composeSheet: ${file} is ${img.width}x${img.height}, cell is ${cell.w}x${cell.h}`);
      }
      img = swapSkin(img, citizen.axes.skinTone);
      for (let y = 0; y < cell.h; y++) {
        for (let x = 0; x < cell.w; x++) {
          const s = (y * cell.w + x) * 4;
          if (img.data[s + 3] === 0) continue;
          const d = ((row * cell.h + y) * width + x) * 4;
          data[d] = img.data[s]; data[d + 1] = img.data[s + 1];
          data[d + 2] = img.data[s + 2]; data[d + 3] = img.data[s + 3];
        }
      }
    }
  });
  const hashBytes = sha256Bytes(data);
  const sha256 = [...hashBytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  const build = BUILDS.find((b) => b.id === citizen.axes.build);
  return {
    width, height, data,
    manifest: {
      citizen: citizen.id,
      seed: citizen.seed, env: citizen.env, index: citizen.index,
      detail, cell: { w: cell.w, h: cell.h }, dirs: [...SHEET_DIRS],
      axes: { ...citizen.axes },
      drawWidth: build.drawWidth,
      sha256,
    },
  };
}

// ------------------------------------------------- generated-art sheets
// The Dec 5 Drive art (PART2) ships full outfit sets as sliced
// 64x96 PNGs — one per direction — which is EXACTLY this module's
// cell. composeGeneratedSheet lays four such RGBA images into the
// same 64x384 sheet geometry composeSheet produces, so a dealt
// generated outfit and a composed layer outfit are interchangeable
// at the draw hook. Shape mismatch throws (the caller catches and
// falls back to the 43-layer compose / procedural draw — never a
// torn sheet). No skin swap: the generated art is already canon
// palette (verification.json PASS), and it carries its own tones.
export function composeGeneratedSheet(imagesByDir, set) {
  const width = CELL.w, height = CELL.h * SHEET_DIRS.length;
  const data = new Uint8Array(width * height * 4);
  SHEET_DIRS.forEach((dir, row) => {
    const img = imagesByDir[dir];
    if (!img) throw new Error(`composeGeneratedSheet: no image for ${dir}`);
    if (img.width !== CELL.w || img.height !== CELL.h) {
      throw new Error(`composeGeneratedSheet: ${set} ${dir} is ${img.width}x${img.height}, cell is ${CELL.w}x${CELL.h}`);
    }
    for (let y = 0; y < CELL.h; y++) {
      for (let x = 0; x < CELL.w; x++) {
        const s = (y * CELL.w + x) * 4;
        if (img.data[s + 3] === 0) continue;
        const d = ((row * CELL.h + y) * width + x) * 4;
        data[d] = img.data[s]; data[d + 1] = img.data[s + 1];
        data[d + 2] = img.data[s + 2]; data[d + 3] = img.data[s + 3];
      }
    }
  });
  const hashBytes = sha256Bytes(data);
  const sha256 = [...hashBytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return {
    width, height, data,
    manifest: {
      generated: true, set,
      cell: { w: CELL.w, h: CELL.h }, dirs: [...SHEET_DIRS],
      drawWidth: 1.0,
      sha256,
    },
  };
}
