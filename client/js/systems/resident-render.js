// resident-render.js — bakes a live Percyphon/CKDOG1 resident into a
// drawable sprite cell, for the ambient street body draw.
//
// Kept OUT of the collision-zone renderer (v1-entities.js): that file
// only calls residentCell(body) and falls back to the flat npc_XX
// sprite when this returns null. So headless tests and any frame before
// the layer art has decoded draw the EXACT same ops as before — this
// module never changes the renderer's output when it can't produce a
// real doll.
//
// Baking is once-per-ordinal and cached. Only the 64x96 DOWN row is
// surfaced (the ambient flat sprites have no facing today, and the
// left/right sheet rows are base-only on disk), so a doll always shows
// its full layer stack.

import { liveCitizen } from './percyphon-live.js';
import { composeSheet } from './spritegen.js';

const cellCache = new Map();   // ordinal -> { canvas, drawWidth, sha256 }
const imgCache = new Map();    // layer file -> HTMLImageElement
const MAX_ORDINAL = 4999;      // spread bodies over the 5001.. soulless band
let enabled = true;
let bakes = 0;
let fallbacks = 0;

export function setResidentDolls(on) { enabled = Boolean(on); }
export function residentStats() { return { enabled, bakes, fallbacks, cached: cellCache.size }; }

/// Stable soulless-band ordinal for a body, mirroring v1-entities's own
/// npcSpriteKey hash so the same body always deals the same resident.
export function ordinalForBody(body) {
  const seed = String(body.id || body.name || '') + '|' + (body.type || '') + '|' + (body.role || '');
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return 5001 + (h % MAX_ORDINAL);
}

function readyImage(file) {
  if (typeof document === 'undefined') return null;
  let im = imgCache.get(file);
  if (im === undefined) {
    im = new Image();
    im.decoding = 'sync';
    im.src = `assets/layers/${file}`;
    imgCache.set(file, im);
  }
  return im.complete && im.naturalWidth ? im : null;
}

function loadRGBA(file) {
  const im = readyImage(file);
  if (!im) return null;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 96;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0, 64, 96);
  return g.getImageData(0, 0, 64, 96);
}

/// The composited DOWN-row cell for a body, or null to fall back.
export function residentCell(body) {
  if (!enabled || typeof document === 'undefined') return null;
  const ordinal = ordinalForBody(body);
  const hit = cellCache.get(ordinal);
  if (hit) return hit;
  const citizen = liveCitizen(ordinal);
  for (const f of citizen.files.down) {
    if (!readyImage(f)) { fallbacks += 1; return null; } // art not decoded yet — defer
  }
  let sheet;
  try {
    sheet = composeSheet(citizen, loadRGBA, { detail: false });
  } catch (e) {
    fallbacks += 1;
    return null;
  }
  const cw = sheet.manifest.cell.w, ch = sheet.manifest.cell.h;
  const cv = document.createElement('canvas');
  cv.width = cw; cv.height = ch;
  const g = cv.getContext('2d');
  const data = new Uint8ClampedArray(sheet.data.slice(0, cw * ch * 4)); // row 0 = down
  g.putImageData(new ImageData(data, cw, ch), 0, 0);
  const rec = { canvas: cv, drawWidth: sheet.manifest.drawWidth, sha256: sheet.manifest.sha256 };
  cellCache.set(ordinal, rec);
  bakes += 1;
  return rec;
}
