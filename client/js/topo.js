// TOPOGRAPHY (2026-11-23): the pseudo-3D relief pass. Renders
// the real elevation grid (client/js/elevation.js) as ground
// relief: Burrard Inlet becomes water, slopes get a NW-lit
// hillshade, high ground takes a cool tint. One offscreen canvas
// at grid resolution, one drawImage per frame — the relief is
// data, not per-frame math.
//
// FIRST PASS, by Zack's word ("don't care too much if it looks
// lanky to begin with"): the relief is a shading overlay on the
// flat ground plane, not true offset planes. Buildings and park
// dioramas keep their own shading underneath a light relief
// tint; the inlet, the bench and the park bluff — the shapes
// that were simply absent before — now read on the ground.

import {
  ELEVATION_WATER_M,
  elevationMeta,
  elevationReady,
  heightAt,
  slopeAt,
} from './elevation.js';

const SHADE_EXAGGERATION = 3.0; // shade-only; physics uses the true grade

let reliefCanvas = null;

function buildRelief() {
  const meta = elevationMeta();
  const { cols, rows, cellM, pixelsPerMeter } = meta;
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d');
  // Harness guard (v13 integration): headless canvas stubs may
  // lack createImageData (or return undefined from it) — the
  // relief pass then stays unbuilt and drawRelief no-ops, the
  // same honest shape as the grid never loading. A real canvas
  // always provides it.
  if (!ctx || typeof ctx.createImageData !== 'function') return;
  const img = ctx.createImageData(cols, rows);
  if (!img || !img.data) return;
  const cellPx = cellM * pixelsPerMeter;
  // Sun from the north-west, up: shade 0.56 on flat ground.
  const L = [-0.55, -0.62, 0.56];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const i = (r * cols + c) * 4;
      const x = (c + 0.5) * cellPx;
      const y = (r + 0.5) * cellPx;
      const h = heightAt(x, y);
      if (h <= ELEVATION_WATER_M) {
        // The inlet (and the harbour shore): water, near-opaque
        // so the grey land fill underneath never shows through.
        img.data[i] = 14;
        img.data[i + 1] = 40;
        img.data[i + 2] = 68;
        img.data[i + 3] = 238;
        continue;
      }
      const { gx, gy } = slopeAt(x, y);
      const nx = -gx * SHADE_EXAGGERATION;
      const ny = -gy * SHADE_EXAGGERATION;
      const inv = 1 / Math.hypot(nx, ny, 1);
      const shade = Math.max(0, (nx * L[0] + ny * L[1] + L[2]) * inv);
      let red; let green; let blue; let alpha;
      if (shade >= 0.56) {
        red = 255; green = 246; blue = 224;
        alpha = (shade - 0.56) * 160;
      } else {
        red = 6; green = 8; blue = 20;
        alpha = (0.56 - shade) * 190;
      }
      if (h > 30) {
        // High ground (the park bluff, the north shoulder)
        // takes a cool tint even where its shade is neutral.
        const tint = Math.min((h - 30) / 60, 1) * 34;
        if (tint > alpha) {
          red = 190; green = 205; blue = 235;
          alpha = tint;
        }
      }
      img.data[i] = red;
      img.data[i + 1] = green;
      img.data[i + 2] = blue;
      img.data[i + 3] = Math.round(Math.min(alpha, 200));
    }
  }
  ctx.putImageData(img, 0, 0);
  reliefCanvas = canvas;
}

export function reliefReady() {
  return reliefCanvas !== null;
}

// Draw the relief for `view` (a world-px rect). Called by map.js
// inside its world transform, so destination coordinates are
// world coordinates. No-op until the grid has loaded.
export function drawRelief(ctx, view) {
  if (!elevationReady()) return;
  if (!reliefCanvas) {
    if (typeof document === 'undefined') return;
    buildRelief();
    if (!reliefCanvas) return; // the build declined (harness stub) — no-op
  }
  const meta = elevationMeta();
  const cellPx = meta.cellM * meta.pixelsPerMeter;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    reliefCanvas,
    view.x / cellPx, view.y / cellPx, view.width / cellPx, view.height / cellPx,
    view.x, view.y, view.width, view.height,
  );
  ctx.restore();
}

export const Topo = { drawRelief, reliefReady };
