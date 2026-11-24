// Headless acceptance test — WO-11 CHARACTER GENERATOR + SPRITE
// SHEETS (client/js/systems/spritegen.js, on charactergen.js).
//
// Proves, against the REAL modules and the REAL layer art:
//   1. THE AXES: 100 dealt citizens cover gender presentation
//      (gender.js's own vocabulary), build, and skin tone in
//      full; dealing is deterministic and byte-stable.
//   2. NO TWO IDENTICAL: 100 citizens, 100 unique canonical
//      forms; the distinct-look count is reported, not rounded.
//   3. ALL NINE ARTICLES: WO-11's list — shoes, tops, bottoms,
//      glasses, accessories, hair, gloves, backpacks, hats —
//      maps onto real tables, and every file a citizen names
//      exists on disk (including the WO-11 lane's new art).
//   4. THE NEW ART IS REAL: glasses sit on the eye line, gloves
//      on the forearm ends, the logo tee differs from the plain
//      tee ONLY inside the chest-mark rect.
//   5. SPRITE SHEETS: composition is dimension-true, hash-stable,
//      layer-ordered (head over base), and the skin-tone swap
//      touches exactly the skin ramp and nothing else.
//   6. THE SCALE CLAUSE: the native cap's EV mark is measured
//      (19 px — present, not legible); the DETAILED cap's mark
//      is drawn letterforms (>=100 px, >=24x13) and survives
//      composition into the detailed sheet; the tee's chest
//      mark survives into the native sheet.
//   7. PRESENTATION-ONLY: the module's source carries no
//      behaviour vocabulary — the axes never become mechanics.
// Run: node tools/spritegen_test.mjs

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  dealCitizen, citizenKey, composeSheet,
  SPRITE_LAYER_TABLE, WO11_ARTICLES, BUILDS, SKIN_TONES,
  CELL, DETAIL_CELL, SHEET_DIRS, COMPOSE_ORDER, SPRITEGEN_DIALS,
} from '../client/js/systems/spritegen.js';
import { PRESENTATIONS } from '../client/js/systems/gender.js';
import { decodePNG, encodePNG } from './png_codec.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const layersDir = join(here, '..', 'client', 'assets', 'layers');
let pass = 0, fail = 0;
const check = (name, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ok ${name}`); }
  else { fail++; console.log(`  FAIL ${name} ${detail}`); }
};

const imgCache = new Map();
const loadImage = (file) => {
  if (!imgCache.has(file)) imgCache.set(file, decodePNG(readFileSync(join(layersDir, file))));
  return imgCache.get(file);
};
const px = (img, x, y) => {
  const i = (y * img.width + x) * 4;
  return [img.data[i], img.data[i + 1], img.data[i + 2], img.data[i + 3]];
};
const samePx = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];

// ---- 0. codec round-trip (the test's own eyes)
console.log('png codec:');
{
  const img = loadImage('base_down.png');
  check('decodes a shipped layer at 64x96', img.width === 64 && img.height === 96);
  const rt = decodePNG(encodePNG(img));
  check('encode->decode round-trips byte-identically',
    rt.width === img.width && rt.height === img.height
    && rt.data.every((v, i) => v === img.data[i]));
}

// ---- 1. axes
console.log('axes (WO-11: gender x size x ethnicity, then articles):');
const citizens = Array.from({ length: 100 }, (_, i) => dealCitizen('skidz', 'dtes', i));
check('presentation covers gender.js PRESENTATIONS in full',
  PRESENTATIONS.every((p) => citizens.some((c) => c.axes.presentation === p.id)),
  `dealt: ${[...new Set(citizens.map((c) => c.axes.presentation))].join(',')}`);
check('build covers all three sizes',
  BUILDS.every((b) => citizens.some((c) => c.axes.build === b.id)));
check('skin tone covers all four tones',
  SKIN_TONES.every((t) => citizens.some((c) => c.axes.skinTone === t.id)));
check('dealing is deterministic (citizenKey byte-identical on re-deal)',
  citizens.every((c, i) => citizenKey(dealCitizen('skidz', 'dtes', i)) === citizenKey(c)));

// ---- 2. no two identical
console.log('variety:');
const keys = new Set(citizens.map(citizenKey));
check('100 citizens, 100 unique canonical forms', keys.size === 100, `got ${keys.size}`);
const looks = new Set(citizens.map((c) => JSON.stringify({ a: c.appearance, x: c.axes })));
console.log(`  distinct looks (appearance + axes) among 100 citizens: ${looks.size}`);
check('distinct looks >= 90 of 100', looks.size >= 90, `got ${looks.size}`);

// ---- 3. all nine articles
console.log('articles (WO-11\'s nine):');
check('WO-11 names exactly nine articles', Object.keys(WO11_ARTICLES).length === 9);
for (const [article, spec] of Object.entries(WO11_ARTICLES)) {
  const table = SPRITE_LAYER_TABLE[spec.category];
  check(`${article}: category '${spec.category}' table exists`, Array.isArray(table) && table.length >= 2);
  if (spec.variants) {
    check(`${article}: variants on the table (${spec.variants.join(', ')})`,
      spec.variants.every((v) => table.includes(v)));
  }
}
{
  let missing = 0, named = 0;
  for (const c of citizens) {
    for (const dir of SHEET_DIRS) {
      for (const f of c.files[dir]) { named++; if (!existsSync(join(layersDir, f))) missing++; }
    }
  }
  check(`every file 100 citizens name exists on disk (${named} names)`, missing === 0, `${missing} missing`);
}

// ---- 4. the new art is real
console.log('new layer art (tools/draw_wo11_layers.mjs):');
{
  const shades = loadImage('glasses_shades_down.png');
  check('shades are 64x96', shades.width === 64 && shades.height === 96);
  check('shade lens sits on the eye line (28,19) in lens black',
    samePx(px(shades, 28, 19), [12, 8, 6, 255]), `got ${px(shades, 28, 19)}`);
  check('shade frame top at (28,16) in ink', samePx(px(shades, 28, 16), [25, 20, 16, 255]));
  const specs = loadImage('glasses_specs_down.png');
  check('specs lenses are clear (transparent inside the frame)',
    px(specs, 28, 19)[3] === 0 && samePx(px(specs, 28, 16), [25, 20, 16, 255]));
  const mitts = loadImage('gloves_mitts_down.png');
  check('mitt covers the left forearm end (18,64) in rust',
    samePx(px(mitts, 18, 64), [140, 59, 46, 255]), `got ${px(mitts, 18, 64)}`);
  check('mitt covers the right forearm end (46,64) in rust',
    samePx(px(mitts, 46, 64), [140, 59, 46, 255]));
  const logo = loadImage('top_tee_logo_down.png');
  const plain = loadImage('top_tee_white_down.png');
  let outsideDiff = 0, insideDiff = 0;
  for (let y = 0; y < 96; y++) for (let x = 0; x < 64; x++) {
    if (samePx(px(logo, x, y), px(plain, x, y))) continue;
    if (x >= 20 && x <= 43 && y >= 40 && y <= 56) insideDiff++; else outsideDiff++;
  }
  check('logo tee == plain tee outside the chest-mark rect', outsideDiff === 0, `${outsideDiff} stray px`);
  check(`chest mark is real ink (${insideDiff} px inside the rect)`, insideDiff >= 40, `got ${insideDiff}`);
}

// ---- 5. sprite sheets
console.log('sprite sheets:');
const sheetOf = (c, detail = false) => composeSheet(c, loadImage, { detail });
{
  const c = citizens[0];
  const sheet = sheetOf(c);
  check('native sheet is 64 x 384 (4 direction rows of 64x96)',
    sheet.width === CELL.w && sheet.height === CELL.h * 4);
  check('sheet hash is stable across recomposition', sheetOf(c).manifest.sha256 === sheet.manifest.sha256);
  check('two citizens compose different sheets',
    sheetOf(citizens[1]).manifest.sha256 !== sheet.manifest.sha256);
  check('manifest carries the build draw-width for the host',
    sheet.manifest.drawWidth === BUILDS.find((b) => b.id === c.axes.build).drawWidth);

  // layer order: a pixel where the head layer is opaque over a
  // transparent base must carry the head's colour in the sheet.
  const head = loadImage(c.files.down.find((f) => f.startsWith('head_')));
  const base = loadImage('base_down.png');
  let probe = null;
  outer: for (let y = 0; y < 96; y++) for (let x = 0; x < 64; x++) {
    if (px(head, x, y)[3] === 255 && px(base, x, y)[3] === 0) { probe = [x, y]; break outer; }
  }
  check('found a head-over-transparent probe pixel', !!probe);
  if (probe) {
    check('sheet carries the head layer at the probe (head draws over base)',
      samePx(px(sheet, probe[0], probe[1]), px(head, probe[0], probe[1])));
  }

  // skin-tone swap touches exactly the skin ramp: compose one
  // citizen at tone_0 and at tone_3 and diff the sheets.
  const asTone = (tone) => ({ ...c, axes: { ...c.axes, skinTone: tone } });
  const s0 = sheetOf(asTone('tone_0')), s3 = sheetOf(asTone('tone_3'));
  const rampKeys = new Set(['198,136,99', '169,111,78', '103,43,30']);
  let diffs = 0, offRamp = 0;
  for (let i = 0; i < s0.data.length; i += 4) {
    const a = [s0.data[i], s0.data[i + 1], s0.data[i + 2], s0.data[i + 3]];
    const b = [s3.data[i], s3.data[i + 1], s3.data[i + 2], s3.data[i + 3]];
    if (samePx(a, b)) continue;
    diffs++;
    if (!rampKeys.has(`${a[0]},${a[1]},${a[2]}`)) offRamp++;
  }
  check(`tone swap changes real skin (${diffs} px differ)`, diffs > 100, `got ${diffs}`);
  check('tone swap touches ONLY skin-ramp colours', offRamp === 0, `${offRamp} off-ramp px`);
}

// ---- 6. the scale clause
console.log('scale clause (cap logo + shirt logo legibility):');
{
  const GLINT = [232, 228, 218, 255];
  const countIn = (img, x0, y0, x1, y1, colour) => {
    let n = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (samePx(px(img, x, y), colour)) { n++; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    }
    return { n, w: maxX - minX + 1, h: maxY - minY + 1 };
  };
  const nativeCap = loadImage('head_cap_ev_down.png');
  const nativeMark = countIn(nativeCap, 0, 0, 63, 20, GLINT);
  console.log(`  native cap EV mark: ${nativeMark.n} px, ${nativeMark.w}x${nativeMark.h}`);
  check('native cap mark is present but small (the measured problem)', nativeMark.n >= 15 && nativeMark.n <= 30);

  const detailCap = loadImage('head_cap_ev_detail_down.png');
  check('detailed cap is RFC-004 detailed size 128x192',
    detailCap.width === DETAIL_CELL.w && detailCap.height === DETAIL_CELL.h);
  const detailMark = countIn(detailCap, 50, 9, 84, 25, GLINT);
  console.log(`  detailed cap EV mark: ${detailMark.n} px, ${detailMark.w}x${detailMark.h}`);
  check('detailed mark is letterform-scale (>=100 px)', detailMark.n >= 100, `got ${detailMark.n}`);
  check('detailed mark spans >=24 wide x >=13 tall', detailMark.w >= 24 && detailMark.h >= 13,
    `got ${detailMark.w}x${detailMark.h}`);
  check('detailed mark has >4x the native mark\'s pixels', detailMark.n > nativeMark.n * 4);

  // a cap+shades citizen, composed at both scales
  let star = citizens.find((c) => c.appearance.head === 'cap_ev' && c.appearance.glasses === 'shades');
  if (!star) {
    for (let i = 100; i < 2000 && !star; i++) {
      const c = dealCitizen('skidz', 'dtes', i);
      if (c.appearance.head === 'cap_ev' && c.appearance.glasses === 'shades') star = c;
    }
  }
  check('a cap+shades citizen is dealt', !!star);
  if (star) {
    const detailSheet = sheetOf(star, true);
    check('detailed sheet is 128 x 768', detailSheet.width === 128 && detailSheet.height === 768);
    const sheetMark = countIn(detailSheet, 50, 9, 84, 25, GLINT);
    check('the EV mark survives detailed composition whole', sheetMark.n === detailMark.n,
      `sheet ${sheetMark.n} vs layer ${detailMark.n}`);
    const nativeSheet = sheetOf(star);
    check('shade lens reads in the native sheet at the eye line',
      samePx(px(nativeSheet, 28, 19), [12, 8, 6, 255]), `got ${px(nativeSheet, 28, 19)}`);
  }
  // the logo tee reads in a native sheet
  let teeCitizen = citizens.find((c) => c.appearance.top === 'tee_logo');
  if (!teeCitizen) {
    for (let i = 100; i < 2000 && !teeCitizen; i++) {
      const c = dealCitizen('skidz', 'dtes', i);
      if (c.appearance.top === 'tee_logo') teeCitizen = c;
    }
  }
  check('a logo-tee citizen is dealt', !!teeCitizen);
  if (teeCitizen) {
    const s = sheetOf(teeCitizen);
    let rust = 0;
    for (let y = 40; y <= 56; y++) for (let x = 20; x <= 43; x++) {
      if (samePx(px(s, x, y), [140, 59, 46, 255])) rust++;
    }
    check(`chest mark survives composition into the native sheet (${rust} rust px)`, rust >= 40, `got ${rust}`);
  }
}

// ---- 7. presentation-only invariant
console.log('presentation-only invariant:');
{
  const src = readFileSync(join(here, '..', 'client', 'js', 'systems', 'spritegen.js'), 'utf8');
  const banned = ['harass', 'arrest', 'damage', 'hostile', 'weapon', 'crime', 'wanted'];
  const hits = banned.filter((w) => src.toLowerCase().includes(w));
  check('spritegen source carries no behaviour vocabulary', hits.length === 0, `found: ${hits.join(', ')}`);
}

// ---- 8. the registry: the sheet holds the module's own tables
console.log('the registry (SPRITEGEN_DIALS):');
check('SPRITEGEN_DIALS holds the composition tables by reference, not copies',
  SPRITEGEN_DIALS.builds === BUILDS &&
  SPRITEGEN_DIALS.skinTones === SKIN_TONES &&
  SPRITEGEN_DIALS.layerTable === SPRITE_LAYER_TABLE &&
  SPRITEGEN_DIALS.articles === WO11_ARTICLES &&
  SPRITEGEN_DIALS.cell === CELL &&
  SPRITEGEN_DIALS.detailCell === DETAIL_CELL &&
  SPRITEGEN_DIALS.sheetDirs === SHEET_DIRS &&
  SPRITEGEN_DIALS.composeOrder === COMPOSE_ORDER);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
