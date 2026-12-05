// WO-11 layer art — the articles the first art lane never drew.
//
// WO-11 names nine article kinds; the shipped 43 layers cover
// seven. This generator draws the missing two — GLASSES and
// GLOVES — plus the two pieces WO-11's scale clause demands:
// a white tee whose chest logo actually reads, and the East Van
// cap redrawn at the RFC-004 detailed size (128x192) with the
// EV mark drawn as letterforms, not a 19-pixel smudge.
//
// Everything is drawn in the shipped layers' own palette
// (sampled from base_down.png / head_cap_ev_down.png /
// top_tee_white_down.png) at the shipped geometry: the base
// figure's eyes sit at y19 (x29-30, x36-37), its bare forearms
// end at x16-20 / x44-48, y64. Deterministic: no randomness,
// no clock — re-running reproduces the files byte for byte.
//
// Run: node tools/draw_wo11_layers.mjs
// Outputs (client/assets/layers/):
//   glasses_shades_{down,up}.png  glasses_specs_{down,up}.png
//   gloves_mitts_{down,up}.png    gloves_work_{down,up}.png
//   top_tee_logo_{down,up}.png    (the shipped tee + chest mark)
//   head_cap_ev_detail_{down,up}.png  (128x192 detailed redraw)

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { decodePNG, encodePNG, blankImage, setPx, fillRect } from './png_codec.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const layersDir = join(here, '..', 'client', 'assets', 'layers');
const out = (name, img) => {
  writeFileSync(join(layersDir, name), encodePNG(img));
  console.log(`  drew ${name} (${img.width}x${img.height})`);
};

// Palette — the shipped art's own colours.
const INK = [25, 20, 16, 255];          // frame / outline dark
const LENS = [12, 8, 6, 255];           // shade lens fill
const GLINT = [232, 228, 218, 255];     // logo light / glint
const RUST = [140, 59, 46, 255];        // hoodie rust — the tee mark
const RUST_DARK = [110, 45, 35, 255];
const CAP_BODY = [32, 48, 60, 255];
const CAP_PANEL = [13, 19, 29, 255];
const CAP_SHADE = [20, 31, 39, 255];
const CAP_LINE = [8, 12, 19, 255];

// ------------------------------------------------------------ glyphs
const GLYPH_E_7x9 = [
  '1111111', '1100000', '1100000', '1111110', '1100000',
  '1100000', '1100000', '1100000', '1111111',
];
const GLYPH_V_7x9 = [
  '1100011', '1100011', '1100011', '1100011', '1100011',
  '0110110', '0110110', '0011100', '0001000',
];
const GLYPH_E_10x13 = [
  '1111111111', '1111111111', '1110000000', '1110000000', '1110000000',
  '1111111110', '1111111110', '1110000000', '1110000000', '1110000000',
  '1110000000', '1111111111', '1111111111',
];
const GLYPH_V_10x13 = [
  '1100000011', '1100000011', '1100000011', '1100000011', '1100000011',
  '0110000110', '0110000110', '0011001100', '0011001100', '0001111000',
  '0001111000', '0000110000', '0000110000',
];
const GLYPH_E_5x7 = ['11111', '11000', '11000', '11110', '11000', '11000', '11111'];
const GLYPH_V_5x7 = ['10001', '10001', '10001', '10001', '10001', '01010', '00100'];

function stampGlyph(img, glyph, x0, y0, colour) {
  glyph.forEach((row, dy) => {
    [...row].forEach((c, dx) => { if (c === '1') setPx(img, x0 + dx, y0 + dy, colour); });
  });
}

// ------------------------------------------------------------ glasses
// Face geometry from base_down.png: face x24-41, eyes y19.
function drawGlasses(kind, dir) {
  const img = blankImage(64, 96);
  if (dir === 'up') {
    // From behind only the temple arms show, at the head's sides.
    fillRect(img, 22, 17, 3, 2, INK);
    fillRect(img, 39, 17, 3, 2, INK);
    return img;
  }
  const lens = (x0) => {
    // frame border
    for (let x = x0; x < x0 + 8; x++) { setPx(img, x, 16, INK); setPx(img, x, 22, INK); }
    for (let y = 16; y <= 22; y++) { setPx(img, x0, y, INK); setPx(img, x0 + 7, y, INK); }
    if (kind === 'shades') {
      fillRect(img, x0 + 1, 17, 6, 5, LENS);
      setPx(img, x0 + 2, 17, GLINT); // one glint per lens
    }
  };
  lens(25); lens(34);
  fillRect(img, 32, 18, 3, 2, INK); // bridge (overlaps both frames' inner edges)
  fillRect(img, 22, 17, 3, 2, INK); // temples to the head's edge
  fillRect(img, 42, 17, 3, 2, INK);
  return img;
}

// ------------------------------------------------------------ gloves
// The base's bare forearms end x16-20 / x44-48 at y64. A glove
// covers the last of the forearm and the hand: x15-21 / x43-49,
// y59-68, drawn identically down/up (the up base's arms sit at
// the same coordinates).
function drawGloves(fill, shade, cuff) {
  const img = blankImage(64, 96);
  const glove = (x0, thumbSide) => {
    fillRect(img, x0, 59, 7, 2, cuff);            // cuff
    fillRect(img, x0, 61, 7, 7, fill);            // body
    fillRect(img, x0 + 1, 68, 5, 1, fill);        // rounded bottom
    fillRect(img, x0 + (thumbSide === 'inner-right' ? 6 : 0), 63, 1, 3, shade); // thumb seam
    setPx(img, x0, 61, shade); setPx(img, x0 + 6, 61, shade);
  };
  glove(15, 'inner-right');
  glove(43, 'inner-left');
  return img;
}

// ------------------------------------------------------------ tee logo
// The shipped white tee carries no chest mark at all — WO-11's
// "a shirt logo reads" was impossible against it. The logo
// variant is the shipped tee, byte for byte, plus the EV mark
// stamped on the chest (down) and the back (up) in hoodie rust.
function drawTeeLogo(dir) {
  const src = decodePNG(readFileSync(join(layersDir, `top_tee_white_${dir}.png`)));
  const img = { width: src.width, height: src.height, data: new Uint8Array(src.data) };
  stampGlyph(img, GLYPH_E_7x9, 23, 43, RUST);
  stampGlyph(img, GLYPH_V_7x9, 33, 43, RUST);
  fillRect(img, 23, 53, 17, 2, RUST_DARK); // underline bar
  return img;
}

// ------------------------------------------------------------ cap, detailed
// The native cap's EV mark is 19 light pixels (~7x5) — present,
// not legible. The detailed redraw keeps the native palette and
// silhouette proportions at 128x192 and draws the mark as real
// letterforms (10x13 each) on the front panel.
function drawCapDetail(dir) {
  const img = blankImage(128, 192);
  if (dir === 'up') {
    fillRect(img, 46, 10, 42, 18, CAP_BODY);       // crown back
    fillRect(img, 46, 26, 42, 3, CAP_SHADE);
    for (let x = 46; x < 88; x++) setPx(img, x, 10, CAP_LINE);
    fillRect(img, 58, 17, 22, 9, GLINT);           // back patch
    stampGlyph(img, GLYPH_E_5x7, 60, 18, CAP_PANEL);
    stampGlyph(img, GLYPH_V_5x7, 67, 18, CAP_PANEL);
    fillRect(img, 40, 29, 54, 3, CAP_SHADE);       // strap line
    return img;
  }
  // crown
  fillRect(img, 46, 8, 42, 20, CAP_BODY);
  for (let x = 46; x < 88; x++) { setPx(img, x, 8, CAP_LINE); setPx(img, x, 27, CAP_LINE); }
  for (let y = 8; y < 28; y++) { setPx(img, 46, y, CAP_LINE); setPx(img, 87, y, CAP_LINE); }
  fillRect(img, 64, 5, 6, 4, CAP_SHADE);           // top button
  // front panel + seams
  fillRect(img, 50, 9, 34, 18, CAP_PANEL);
  for (let y = 9; y < 27; y++) { setPx(img, 49, y, CAP_SHADE); setPx(img, 84, y, CAP_SHADE); }
  // the mark, as letterforms
  stampGlyph(img, GLYPH_E_10x13, 54, 11, GLINT);
  stampGlyph(img, GLYPH_V_10x13, 68, 11, GLINT);
  // brim
  fillRect(img, 38, 28, 58, 5, CAP_SHADE);
  for (let x = 38; x < 96; x++) setPx(img, x, 32, CAP_LINE);
  for (let y = 28; y < 33; y++) { setPx(img, 38, y, CAP_LINE); setPx(img, 95, y, CAP_LINE); }
  return img;
}

// ------------------------------------------------------------ run
for (const dir of ['down', 'up']) {
  out(`glasses_shades_${dir}.png`, drawGlasses('shades', dir));
  out(`glasses_specs_${dir}.png`, drawGlasses('specs', dir));
  out(`gloves_mitts_${dir}.png`, drawGloves(RUST, RUST_DARK, GLINT));
  out(`gloves_work_${dir}.png`, drawGloves([150, 120, 80, 255], [110, 88, 58, 255], [64, 39, 28, 255]));
  out(`top_tee_logo_${dir}.png`, drawTeeLogo(dir));
  out(`head_cap_ev_detail_${dir}.png`, drawCapDetail(dir));
}
console.log('WO-11 layer art drawn.');
